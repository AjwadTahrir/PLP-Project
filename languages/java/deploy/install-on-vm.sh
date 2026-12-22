#!/usr/bin/env bash
# Sets up the MPLab Java module on the faculty VM (Ubuntu 22.04 / 24.04).
#
# Not tested on the VM yet, we're still waiting for access from FSKTM IT.
# Read through it first, and only run it with the permissions IT has given us:
#
#   sudo bash languages/java/deploy/install-on-vm.sh
#
# What it does:
#   1. installs OpenJDK 21 (headless)
#   2. checks Docker is there and pulls the sandbox image
#   3. creates a system user "mplab" that runs the module
#   4. copies the module to /opt/mplab and builds it
#   5. installs and starts the mplab-java service on 127.0.0.1:8083
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "Please run with sudo." >&2
  exit 1
fi

REPO_DIR="$(cd "$(dirname "$0")/../../.." && pwd)"
TARGET=/opt/mplab
IMAGE=eclipse-temurin:21-jdk

echo "== 1. OpenJDK 21"
apt-get update -q
apt-get install -y -q openjdk-21-jdk-headless curl
javac -version

echo "== 2. Docker + sandbox image"
if ! command -v docker >/dev/null 2>&1; then
  echo "Docker isn't installed. Ask Group 10 / Faculty IT to install Docker Engine first." >&2
  exit 1
fi
docker pull "$IMAGE"

echo "== 3. Service user"
if ! id mplab >/dev/null 2>&1; then
  useradd --system --create-home --shell /usr/sbin/nologin mplab
fi
# The module starts containers, so its user needs Docker access. Careful: being in the docker
# group is basically root. Faculty IT might want rootless Docker or some other approved sandbox.
usermod -aG docker mplab

echo "== 4. Copy and build"
mkdir -p "$TARGET"
cp -r "$REPO_DIR/languages" "$REPO_DIR/frontend" "$TARGET/"
chown -R mplab:mplab "$TARGET"
sudo -u mplab sh "$TARGET/languages/java/scripts/build.sh"

echo "== 5. Service"
cp "$TARGET/languages/java/deploy/mplab-java.service" /etc/systemd/system/mplab-java.service
systemctl daemon-reload
systemctl enable --now mplab-java
sleep 3
systemctl --no-pager --lines=5 status mplab-java || true

echo
echo "Health check:"
curl -fsS http://127.0.0.1:8083/api/languages && echo
echo
echo "Done. Next: give Group 2 the address http://127.0.0.1:8083 for language \"java\","
echo "and run  node tools/integration-test.mjs --api http://<vm>/api  once nginx and the controller are up."
