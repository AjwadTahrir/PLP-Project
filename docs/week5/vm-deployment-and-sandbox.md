# Week 5: Getting the Java module onto the faculty VM, with the Docker sandbox

**Group 3 · M3 (Java API server & testing)** · Gantt tasks: *OpenJDK install (VM)*, *Docker / approved sandbox on the VM* (W5)

## Where we are

| Step | Status |
|---|---|
| Installation commands for the VM | Ready since Week 2 (`docs/week2/02-installation-guide.md`) |
| One script that sets up everything on the VM | Written this week: `languages/java/deploy/install-on-vm.sh` |
| systemd service so the module starts with the VM | Written: `languages/java/deploy/mplab-java.service` |
| Test script that runs all tests inside Docker | Written: `scripts/test-docker.ps1` / `test-docker.sh` |
| Running it on the VM | Waiting, we still don't have VM access (FSKTM approval through the class representatives) |
| Testing the Docker sandbox | Not done yet, Docker isn't running on our laptops and the VM isn't available |

To be honest about those last two rows: the Docker mode (`Sandbox.Docker`) has been in the code since Week 3, but it has never actually been run. Everything below is so we're ready the day we get access.

## 1. What the install script does

On Ubuntu 22.04/24.04 you run `sudo bash languages/java/deploy/install-on-vm.sh`. It:

1. installs `openjdk-21-jdk-headless` and prints `javac -version`
2. checks that Docker is installed and pulls `eclipse-temurin:21-jdk` (if Docker is missing it stops with a message, because installing Docker is up to Group 10 / Faculty IT)
3. creates a system user `mplab` and adds it to the `docker` group
4. copies `languages/` and `frontend/` to `/opt/mplab` and builds the module
5. installs the `mplab-java` service and calls `GET /api/health`

**Security note for Faculty IT:** being in the `docker` group is basically root on that machine. If IT would rather use rootless Docker or a different sandbox (nsjail, isolate), only `Sandbox.java` needs a new implementation. The rest of the module stays the same.

## 2. The service

`mplab-java.service` runs the module as the `mplab` user with:

- `MPLAB_SANDBOX=docker`, so every compile and every run happens in a fresh container: no network, 512 MB of memory, 1 CPU, 128 processes, read-only filesystem, no Linux capabilities, running as `nobody`
- `--host 127.0.0.1 --port 8083`, so only the controller on the same VM can reach it
- automatic restart if it crashes, and `MemoryMax=512M` for the server process itself

`PrivateTmp` is turned off on purpose. The module puts each submission in a folder under `/tmp` and mounts that into the container, so Docker needs to be able to see it.

## 3. How we'll check the sandbox (first on a laptop with Docker Desktop, then on the VM)

```powershell
cd languages\java
.\scripts\test-docker.ps1
```

This runs the same 33 tests, but with `MPLAB_SANDBOX=docker`. The ones that matter most for the sandbox are:

| Test | What it proves in Docker mode |
|---|---|
| timeout: infinite loop is killed | the `timeout` inside the container exits with 124, and we report that as `timeout` |
| memory: huge allocation | the heap limit still works inside the container |
| output limit | output still gets cut off at the limit |
| compile error / runtime error | paths and messages look the same as in local mode |

Right now, with Docker not running, the script stops with *"Docker isn't running. Start Docker Desktop and try again."*, which is what it's supposed to do.

## 4. Next steps

1. Get VM access, run `install-on-vm.sh`, and copy the real `javac -version` output and health check result into the installation guide.
2. Run `test-docker.sh` on the VM and write down the results.
3. Give Group 2 the module address, and once their controller and Group 10's nginx are up, run `node tools/integration-test.mjs --api http://<vm>/api`.
