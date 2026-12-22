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
 * MPLab language module for Java (OpenJDK), conforming to API_SPEC.md v1.1.
 *
 * <p>Pipeline for each request:
 * <ol>
 *   <li>validate the request (language, size limits);</li>
 *   <li>analyse the source to choose the file name and main class;</li>
 *   <li>write {@code Name.java} into a fresh temporary directory;</li>
 *   <li>compile with {@code javac} (10 s limit — failures/timeouts return {@code compile_error}
 *       with {@code exit_code: null} and {@code execution_time_ms: null});</li>
 *   <li>run with {@code java} under memory/time limits (5 s limit, 256 MB memory);</li>
 *   <li>classify the outcome using only the 6 spec statuses and delete the temp directory.</li>
 * </ol>
 */
public final class JavaExecutor implements LanguageExecutor {

    private final ExecutorConfig config;
    private final Sandbox sandbox;
    private final Semaphore slots;
    private volatile String cachedVersion;

    public JavaExecutor(ExecutorConfig config) {
        this(config, Sandbox.fromConfig(config));
    }

    JavaExecutor(ExecutorConfig config, Sandbox sandbox) {
        this.config = config;
        this.sandbox = sandbox;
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
            return invalid.version(cachedVersion);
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
            return compileAndRun(req, dir).version(cachedVersion);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, "Execution interrupted")
                    .stderr("Execution interrupted\n").exitCode(null).executionTimeMs(null).version(cachedVersion);
        } catch (IOException e) {
            String msg = "Could not start the Java toolchain: " + e.getMessage();
            return ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, msg)
                    .stderr(msg + "\n").exitCode(null).executionTimeMs(null).version(cachedVersion);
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
     * the compile error). {@code results} has one normal execution result per input.
     */
    public Map<String, Object> executeBatch(ExecutionRequest req, List<String> inputs) {
        Map<String, Object> answer = new LinkedHashMap<>();
        List<Object> results = new ArrayList<>();
        ExecutionResult invalid = validate(req);
        if (invalid == null && (inputs == null || inputs.isEmpty())) {
            invalid = ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, "inputs must be a non-empty list");
        } else if (invalid == null && inputs.size() > MAX_BATCH_INPUTS) {
            invalid = ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, "At most " + MAX_BATCH_INPUTS + " inputs per request");
        } else if (invalid == null) {
            for (String in : inputs) {
                if (in != null && in.getBytes(StandardCharsets.UTF_8).length > config.maxStdinBytes) {
                    invalid = ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, "An input exceeds " + config.maxStdinBytes + " bytes");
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
            return ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, "Missing request")
                    .stderr("Missing request\n").exitCode(null).executionTimeMs(null);
        }
        if (req.language() == null || !"java".equalsIgnoreCase(req.language().trim())) {
            String msg = "The Java module only accepts language \"java\"";
            return ExecutionResult.of(ExecutionStatus.UNSUPPORTED_LANGUAGE, msg)
                    .stderr(msg + "\n").exitCode(null).executionTimeMs(null);
        }
        if (req.sourceCode() == null || req.sourceCode().isBlank()) {
            String msg = "source_code must not be empty";
            return ExecutionResult.of(ExecutionStatus.COMPILE_ERROR, msg)
                    .stage("compile").stderr(msg + "\n").exitCode(null).executionTimeMs(null);
        }
        if (req.sourceCode().getBytes(StandardCharsets.UTF_8).length > config.maxSourceBytes) {
            String msg = "source_code exceeds " + config.maxSourceBytes + " bytes";
            return ExecutionResult.of(ExecutionStatus.COMPILE_ERROR, msg)
                    .stage("compile").stderr(msg + "\n").exitCode(null).executionTimeMs(null);
        }
        if (req.stdin().getBytes(StandardCharsets.UTF_8).length > config.maxStdinBytes) {
            String msg = "stdin exceeds " + config.maxStdinBytes + " bytes";
            return ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, msg)
                    .stderr(msg + "\n").exitCode(null).executionTimeMs(null);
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

    // ---- Stage 1: compile (API_SPEC §4: 10 s limit, timeout -> compile_error) -----------------------------------------------------------------------
    private Compiled compile(String source, Path dir) throws IOException, InterruptedException {
        SourceAnalyzer.Analysis a = SourceAnalyzer.analyze(source);
        String fileName = a.fileBaseName + ".java";
        Files.writeString(dir.resolve(fileName), source, StandardCharsets.UTF_8);

        int heapMb = heapMb();
        String compileContainer = Sandbox.newContainerName();
        List<String> javacArgs = List.of(
                "-J-Xmx" + heapMb + "m", "-J-Duser.language=en", "-J-Duser.country=US",
                "-encoding", "UTF-8", "-Xmaxerrs", "50", "-d", ".", fileName);
        ProcessRunner.Outcome c = ProcessRunner.run(
                sandbox.command("javac", javacArgs, dir, true, config.compileTimeLimitMs, compileContainer),
                dir, "", config.compileTimeLimitMs + hostGraceMs(), config.maxOutputBytes);
        if (c.timedOut) {
            sandbox.cleanupContainer(compileContainer);
        }

        Compiled result = new Compiled();
        result.mainClass = a.mainClass;
        result.compileMs = c.elapsedMs;
        if (c.timedOut || isSandboxTimeout(c)) {
            String msg = "Compilation exceeded the time limit of " + config.compileTimeLimitMs + " ms";
            String err = c.stderr.isBlank() ? msg + "\n" : c.stderr + "\n" + msg + "\n";
            result.error = ExecutionResult.of(ExecutionStatus.COMPILE_ERROR, msg)
                    .stage("compile").stderr(err).exitCode(null).executionTimeMs(null)
                    .compileTimeMs(c.elapsedMs).truncated(c.truncated);
        } else if (isSandboxError(c)) {
            String err = (c.stderr + c.stdout).trim();
            String msg = "Docker sandbox error during compilation (exit " + c.exitCode + ")";
            result.error = ExecutionResult.of(ExecutionStatus.INTERNAL_ERROR, msg)
                    .stage("compile")
                    .stderr(err.isEmpty() ? msg + "\n" : err + "\n")
                    .exitCode(null).executionTimeMs(null)
                    .compileTimeMs(c.elapsedMs).truncated(c.truncated);
        } else if (c.exitCode == null || c.exitCode != 0) {
            String diagnostics = (c.stderr + c.stdout).trim();
            result.error = ExecutionResult.of(ExecutionStatus.COMPILE_ERROR, summariseCompileErrors(diagnostics))
                    .stage("compile").stderr(diagnostics.isEmpty() ? "Compilation failed\n" : diagnostics + "\n")
                    .exitCode(null).executionTimeMs(null)
                    .compileTimeMs(c.elapsedMs).truncated(c.truncated);
        }
        return result;
    }

    /** Inside a 256 MB Docker container, leave ~64 MB headroom for JVM metaspace/native overhead. */
    private int heapMb() {
        return "docker".equals(sandbox.name()) ? Math.max(32, config.memoryMb - 64) : config.memoryMb;
    }

    // ---- Stage 2: run (API_SPEC §4: 5 s limit, 256 MB memory). Batch calls this once per input. ---
    private ExecutionResult runOnce(Path dir, Compiled compiled, String stdin) throws IOException, InterruptedException {
        int heapMb = heapMb();
        String runContainer = Sandbox.newContainerName();
        List<String> javaArgs = List.of(
                "-Xmx" + heapMb + "m", "-Xss8m",
                "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-XX:-UsePerfData",
                "-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8",
                "-Duser.language=en", "-Duser.country=US",
                "-cp", ".", compiled.mainClass);
        ProcessRunner.Outcome r = ProcessRunner.run(
                sandbox.command("java", javaArgs, dir, false, config.runTimeLimitMs, runContainer),
                dir, stdin, config.runTimeLimitMs + hostGraceMs(), config.maxOutputBytes);
        if (r.timedOut) {
            sandbox.cleanupContainer(runContainer);
        }

        ExecutionResult res = new ExecutionResult()
                .stage("run").stdout(r.stdout).stderr(r.stderr).exitCode(r.exitCode)
                .compileTimeMs(compiled.compileMs).executionTimeMs(r.elapsedMs).truncated(r.truncated);

        if (r.timedOut || isSandboxTimeout(r)) {
            // API_SPEC §3: timeout -> exit_code: null, execution_time_ms: the time limit
            return res.status(ExecutionStatus.TIMEOUT)
                    .exitCode(null)
                    .executionTimeMs(config.runTimeLimitMs)
                    .message("Program exceeded the time limit of " + config.runTimeLimitMs + " ms");
        }
        if (isSandboxError(r)) {
            String msg = "Docker sandbox error during execution (exit " + r.exitCode + ")";
            return res.status(ExecutionStatus.INTERNAL_ERROR)
                    .stdout("")
                    .stderr(r.stderr.isBlank() ? msg + "\n" : r.stderr)
                    .exitCode(null)
                    .executionTimeMs(null)
                    .message(msg);
        }
        if (r.stderr.contains("java.lang.OutOfMemoryError")
                || (sandbox.memoryKilledExitCode() != null && sandbox.memoryKilledExitCode().equals(r.exitCode))) {
            // API_SPEC §3 & §4: exceeding memory limit -> runtime_error with real exit code
            String err = r.stderr.isBlank()
                    ? "Memory limit exceeded (" + config.memoryMb + " MB)\n"
                    : r.stderr;
            int code = r.exitCode != null ? r.exitCode : 137;
            return res.status(ExecutionStatus.RUNTIME_ERROR)
                    .stderr(err)
                    .exitCode(code)
                    .message("Program exceeded the memory limit of " + config.memoryMb + " MB");
        }
        if (r.exitCode != null && r.exitCode == 0) {
            return res.status(ExecutionStatus.SUCCESS)
                    .exitCode(0)
                    .message(r.truncated ? "Program finished (output truncated)" : "Program finished successfully");
        }
        return res.status(ExecutionStatus.RUNTIME_ERROR)
                .exitCode(r.exitCode != null ? r.exitCode : 1)
                .message(summariseRuntimeError(r));
    }

    /** Extra host-side wait when the sandbox enforces its own limit (container start-up time). */
    private long hostGraceMs() {
        return sandbox.timeoutExitCode() != null ? 3000 : 0;
    }

    private boolean isSandboxTimeout(ProcessRunner.Outcome o) {
        return sandbox.timeoutExitCode() != null && sandbox.timeoutExitCode().equals(o.exitCode);
    }

    private boolean isSandboxError(ProcessRunner.Outcome o) {
        if (!"docker".equals(sandbox.name()) || o.exitCode == null) {
            return false;
        }
        return o.exitCode == 125 || o.exitCode == 126 || o.exitCode == 127;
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
        String container = Sandbox.newContainerName();
        try {
            dir = Files.createTempDirectory("mplab-java-ver-");
            ProcessRunner.Outcome o = ProcessRunner.run(
                    sandbox.command("javac", List.of("-version"), dir, false, 60_000, container),
                    dir, "", 60_000, 4096);
            if (o.timedOut) {
                sandbox.cleanupContainer(container);
            }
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
