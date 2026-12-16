package mplab.javarunner;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.FileSystems;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Semaphore;
import java.util.stream.Stream;

/**
 * MPLab language module for Java (OpenJDK).
 *
 * <p>Pipeline for each request:
 * <ol>
 *   <li>validate the request (language, size limits);</li>
 *   <li>analyse the source to choose the file name and main class;</li>
 *   <li>write {@code Name.java} into a fresh temporary directory;</li>
 *   <li>compile with {@code javac} (stage "compile") — non-zero exit = {@code compile_error};</li>
 *   <li>run with {@code java} under heap/stack/time limits (stage "run");</li>
 *   <li>classify the outcome and delete the directory.</li>
 * </ol>
 */
public final class JavaExecutor implements LanguageExecutor {

    private final ExecutorConfig config;
    private final Sandbox sandbox;
    private final Semaphore slots;
    private volatile String cachedVersion;

    public JavaExecutor(ExecutorConfig config) {
        this.config = config;
        this.sandbox = Sandbox.fromConfig(config);
        this.slots = new Semaphore(Math.max(1, config.maxConcurrent));
    }

    @Override
    public String language() {
        return "java";
    }

    @Override
    public String version() {
        String v = cachedVersion;
        if (v == null) {
            v = detectVersion();
            cachedVersion = v;
        }
        return v;
    }

    public String sandboxName() {
        return sandbox.name();
    }

    @Override
    public ExecutionResult execute(ExecutionRequest req) {
        ExecutionResult invalid = validate(req);
        if (invalid != null) {
            return invalid.version(version());
        }
        boolean acquired = false;
        Path dir = null;
        try {
            slots.acquire();
            acquired = true;
            dir = Files.createTempDirectory("mplab-java-");
            if ("docker".equals(sandbox.name())) {
                makeWorldWritable(dir); // container runs as 'nobody'
            }
            return compileAndRun(req, dir).version(version());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, "Execution interrupted").version(version());
        } catch (IOException e) {
            return ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR,
                    "Could not start the Java toolchain: " + e.getMessage()).version(version());
        } finally {
            if (acquired) {
                slots.release();
            }
            deleteQuietly(dir);
        }
    }

    /** Max number of inputs in one batch request (roughly one per test case). */
    public static final int MAX_BATCH_INPUTS = 50;

    /**
     * Compiles once, then runs the program once for each input. Meant for test cases (Group 5),
     * since recompiling for every single test costs about 0.3 s each time.
     *
     * <p>{@code status} in the answer is about the compile step ("success" if it compiled, otherwise
     * the compile error or timeout). {@code results} has one normal execution result per input.
     */
    public Map<String, Object> executeBatch(ExecutionRequest req, List<String> inputs) {
        Map<String, Object> answer = new LinkedHashMap<>();
        List<Object> results = new ArrayList<>();
        ExecutionResult invalid = validate(req);
        if (invalid == null && (inputs == null || inputs.isEmpty())) {
            invalid = ExecutionResult.of(ExecutionStatus.INVALID_REQUEST, "inputs must be a non-empty list");
        } else if (invalid == null && inputs.size() > MAX_BATCH_INPUTS) {
            invalid = ExecutionResult.of(ExecutionStatus.INVALID_REQUEST, "At most " + MAX_BATCH_INPUTS + " inputs per request");
        } else if (invalid == null) {
            for (String in : inputs) {
                if (in != null && in.getBytes(StandardCharsets.UTF_8).length > config.maxStdinBytes) {
                    invalid = ExecutionResult.of(ExecutionStatus.INVALID_REQUEST, "An input exceeds " + config.maxStdinBytes + " bytes");
                    break;
                }
            }
        }
        if (invalid != null) {
            answer.putAll(invalid.version(version()).toMap());
            answer.put("results", results);
            return answer;
        }

        boolean acquired = false;
        Path dir = null;
        try {
            slots.acquire();
            acquired = true;
            dir = Files.createTempDirectory("mplab-java-");
            if ("docker".equals(sandbox.name())) {
                makeWorldWritable(dir);
            }
            Compiled compiled = compile(req.sourceCode(), dir);
            if (compiled.error != null) {
                answer.putAll(compiled.error.version(version()).toMap());
            } else {
                for (String in : inputs) {
                    results.add(runOnce(dir, compiled, in == null ? "" : in).version(version()).toMap());
                }
                answer.putAll(ExecutionResult.of(ExecutionStatus.SUCCESS,
                                "Compiled once, ran " + inputs.size() + " input" + (inputs.size() == 1 ? "" : "s"))
                        .stage("run").compileTimeMs(compiled.compileMs).version(version()).toMap());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            answer.putAll(ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, "Execution interrupted").version(version()).toMap());
        } catch (IOException e) {
            answer.putAll(ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR,
                    "Could not start the Java toolchain: " + e.getMessage()).version(version()).toMap());
        } finally {
            if (acquired) {
                slots.release();
            }
            deleteQuietly(dir);
        }
        answer.put("results", results);
        return answer;
    }

    private ExecutionResult validate(ExecutionRequest req) {
        if (req == null) {
            return ExecutionResult.of(ExecutionStatus.INVALID_REQUEST, "Missing request");
        }
        if (req.language() == null || !"java".equalsIgnoreCase(req.language().trim())) {
            return ExecutionResult.of(ExecutionStatus.UNSUPPORTED_LANGUAGE,
                    "The Java module only accepts language \"java\"");
        }
        if (req.sourceCode() == null || req.sourceCode().isBlank()) {
            return ExecutionResult.of(ExecutionStatus.INVALID_REQUEST, "source_code must not be empty");
        }
        if (req.sourceCode().getBytes(StandardCharsets.UTF_8).length > config.maxSourceBytes) {
            return ExecutionResult.of(ExecutionStatus.INVALID_REQUEST,
                    "source_code exceeds " + config.maxSourceBytes + " bytes");
        }
        if (req.stdin().getBytes(StandardCharsets.UTF_8).length > config.maxStdinBytes) {
            return ExecutionResult.of(ExecutionStatus.INVALID_REQUEST,
                    "stdin exceeds " + config.maxStdinBytes + " bytes");
        }
        return null;
    }

    private ExecutionResult compileAndRun(ExecutionRequest req, Path dir) throws IOException, InterruptedException {
        Compiled compiled = compile(req.sourceCode(), dir);
        if (compiled.error != null) {
            return compiled.error;
        }
        return runOnce(dir, compiled, req.stdin());
    }

    /** What compile() gives back: the main class to run, or the error to return. */
    private static final class Compiled {
        String mainClass;
        long compileMs;
        ExecutionResult error;
    }

    // ---- Stage 1: compile -----------------------------------------------------------------------
    private Compiled compile(String source, Path dir) throws IOException, InterruptedException {
        SourceAnalyzer.Analysis a = SourceAnalyzer.analyze(source);
        String fileName = a.fileBaseName + ".java";
        Files.writeString(dir.resolve(fileName), source, StandardCharsets.UTF_8);

        List<String> javacArgs = List.of(
                "-J-Xmx256m", "-J-Duser.language=en", "-J-Duser.country=US",
                "-encoding", "UTF-8", "-Xmaxerrs", "50", "-d", ".", fileName);
        ProcessRunner.Outcome c = ProcessRunner.run(
                sandbox.command("javac", javacArgs, dir, true, config.compileTimeLimitMs),
                dir, "", config.compileTimeLimitMs + hostGraceMs(), config.maxOutputBytes);

        Compiled result = new Compiled();
        result.mainClass = a.mainClass;
        result.compileMs = c.elapsedMs;
        if (c.timedOut || isSandboxTimeout(c)) {
            result.error = ExecutionResult.of(ExecutionStatus.TIMEOUT,
                            "Compilation exceeded " + config.compileTimeLimitMs + " ms")
                    .stage("compile").stderr(c.stderr).compileTimeMs(c.elapsedMs);
        } else if (c.exitCode == null || c.exitCode != 0) {
            String diagnostics = (c.stderr + c.stdout).trim();
            result.error = ExecutionResult.of(ExecutionStatus.COMPILE_ERROR, summariseCompileErrors(diagnostics))
                    .stage("compile").stderr(diagnostics + "\n").exitCode(c.exitCode)
                    .compileTimeMs(c.elapsedMs).truncated(c.truncated);
        }
        return result;
    }

    // ---- Stage 2: run (batch calls this once per input after a single compile) -------------------
    private ExecutionResult runOnce(Path dir, Compiled compiled, String stdin) throws IOException, InterruptedException {
        List<String> javaArgs = List.of(
                "-Xmx" + config.memoryMb + "m", "-Xss8m",
                "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-XX:-UsePerfData",
                "-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8",
                "-Duser.language=en", "-Duser.country=US",
                "-cp", ".", compiled.mainClass);
        ProcessRunner.Outcome r = ProcessRunner.run(
                sandbox.command("java", javaArgs, dir, false, config.runTimeLimitMs),
                dir, stdin, config.runTimeLimitMs + hostGraceMs(), config.maxOutputBytes);

        ExecutionResult res = new ExecutionResult()
                .stage("run").stdout(r.stdout).stderr(r.stderr).exitCode(r.exitCode)
                .compileTimeMs(compiled.compileMs).executionTimeMs(r.elapsedMs).truncated(r.truncated);

        if (r.timedOut || isSandboxTimeout(r) || r.elapsedMs > config.runTimeLimitMs + 1000) {
            return res.status(ExecutionStatus.TIMEOUT).exitCode(null)
                    .message("Program exceeded the time limit of " + config.runTimeLimitMs + " ms");
        }
        if (r.stderr.contains("java.lang.OutOfMemoryError")
                || (sandbox.memoryKilledExitCode() != null && sandbox.memoryKilledExitCode().equals(r.exitCode))) {
            return res.status(ExecutionStatus.MEMORY_LIMIT_EXCEEDED)
                    .message("Program exceeded the memory limit of " + config.memoryMb + " MB");
        }
        if (r.exitCode != null && r.exitCode == 0) {
            return res.status(ExecutionStatus.SUCCESS)
                    .message(r.truncated ? "Program finished (output truncated)" : "Program finished successfully");
        }
        return res.status(ExecutionStatus.RUNTIME_ERROR).message(summariseRuntimeError(r));
    }

    /** Extra host-side wait when the sandbox enforces its own limit (container start-up time). */
    private long hostGraceMs() {
        return sandbox.timeoutExitCode() != null ? 3000 : 0;
    }

    private boolean isSandboxTimeout(ProcessRunner.Outcome o) {
        return sandbox.timeoutExitCode() != null && sandbox.timeoutExitCode().equals(o.exitCode);
    }

    /** "2 compilation errors; first at line 3: ';' expected". */
    static String summariseCompileErrors(String diagnostics) {
        java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("^[^\\s:]+\\.java:(\\d+): error: (.+)$", java.util.regex.Pattern.MULTILINE)
                .matcher(diagnostics);
        int count = 0;
        String first = null;
        while (m.find()) {
            count++;
            if (first == null) {
                first = "line " + m.group(1) + ": " + m.group(2).trim();
            }
        }
        if (count == 0) {
            return "Compilation failed";
        }
        return count + " compilation error" + (count == 1 ? "" : "s") + "; first at " + first;
    }

    /** "Uncaught java.lang.ArithmeticException: / by zero" or "Program exited with code 3". */
    static String summariseRuntimeError(ProcessRunner.Outcome r) {
        java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("Exception in thread \"[^\"]*\" (\\S+?)(?::\\s*(.*))?$", java.util.regex.Pattern.MULTILINE)
                .matcher(r.stderr);
        if (m.find()) {
            return "Uncaught " + m.group(1) + (m.group(2) != null ? ": " + m.group(2).trim() : "");
        }
        if (r.stderr.contains("Could not find or load main class") || r.stderr.contains("main method not found")
                || r.stderr.contains("Main method not found")) {
            return "No runnable main method found - declare public static void main(String[] args)";
        }
        return "Program exited with code " + r.exitCode;
    }

    private String detectVersion() {
        Path dir = null;
        try {
            dir = Files.createTempDirectory("mplab-java-ver-");
            ProcessRunner.Outcome o = ProcessRunner.run(
                    sandbox.command("javac", List.of("-version"), dir, false, 60_000),
                    dir, "", 60_000, 4096);
            String v = (o.stdout + o.stderr).trim();
            return v.isEmpty() ? "javac (unknown version)" : v.lines().findFirst().orElse(v);
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            return "javac (not found)";
        } finally {
            deleteQuietly(dir);
        }
    }

    private static void makeWorldWritable(Path dir) {
        if (FileSystems.getDefault().supportedFileAttributeViews().contains("posix")) {
            try {
                Files.setPosixFilePermissions(dir, PosixFilePermissions.fromString("rwxrwxrwx"));
            } catch (IOException ignored) {
                // compilation will report a clear error if the container cannot write
            }
        }
    }

    private static void deleteQuietly(Path dir) {
        if (dir == null) {
            return;
        }
        try (Stream<Path> walk = Files.walk(dir)) {
            walk.sorted(Comparator.reverseOrder()).forEach(p -> {
                try {
                    Files.deleteIfExists(p);
                } catch (IOException ignored) {
                    // best effort
                }
            });
        } catch (IOException ignored) {
            // best effort
        }
    }
}
