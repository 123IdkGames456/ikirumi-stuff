#!/usr/bin/env bash
set -Eeuo pipefail

echo "== Ikirumi TRELLIS.2 setup inside WSL Ubuntu =="

if ! command -v nvidia-smi >/dev/null 2>&1; then
  echo "ERROR: NVIDIA GPU access is not visible inside WSL."
  echo "Install/update the NVIDIA Windows driver with WSL support, then try again."
  exit 1
fi

echo "Checking NVIDIA GPU..."
nvidia-smi

sudo apt-get update
sudo apt-get install -y git build-essential

if [ ! -d "$HOME/TRELLIS.2/.git" ]; then
  git clone -b main https://github.com/microsoft/TRELLIS.2.git --recursive "$HOME/TRELLIS.2"
else
  echo "TRELLIS.2 source already exists; reusing it."
fi

cd "$HOME/TRELLIS.2"

if ! command -v conda >/dev/null 2>&1; then
  echo "ERROR: The upstream setup requires Conda, but it was not found."
  echo "This installer expects the TRELLIS.2 setup script to bootstrap its environment."
  echo "See the official project instructions: https://github.com/microsoft/TRELLIS.2"
  exit 1
fi

. ./setup.sh --new-env --basic --flash-attn --nvdiffrast --nvdiffrec --cumesh --o-voxel --flexgemm

echo
echo "Launching TRELLIS.2. Keep this terminal open while using it."
echo "When the app reports its local URL, open that URL in your Windows browser."
conda run --no-capture-output -n trellis2 python app.py
