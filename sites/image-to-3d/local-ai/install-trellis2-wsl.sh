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
sudo apt-get install -y git build-essential curl

# Install Miniforge (Conda) automatically if it is not already available.
if ! command -v conda >/dev/null 2>&1; then
  echo "Installing Miniforge (Conda)..."
  curl -L https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-Linux-x86_64.sh -o /tmp/miniforge.sh
  bash /tmp/miniforge.sh -b -p "$HOME/miniforge3"
  rm -f /tmp/miniforge.sh
  source "$HOME/miniforge3/etc/profile.d/conda.sh"
else
  eval "$(conda shell.bash hook)"
fi

if ! command -v nvcc >/dev/null 2>&1; then
  echo "ERROR: CUDA Toolkit (nvcc) is missing inside Ubuntu."
  echo "Install CUDA Toolkit 12.4 for WSL using NVIDIA's guide:"
  echo "https://docs.nvidia.com/cuda/wsl-user-guide/"
  echo "Do NOT install a Linux NVIDIA display driver inside WSL."
  exit 1
fi

if [ ! -d "$HOME/TRELLIS.2/.git" ]; then
  git clone -b main https://github.com/microsoft/TRELLIS.2.git --recursive "$HOME/TRELLIS.2"
else
  echo "TRELLIS.2 source already exists; reusing it."
fi

cd "$HOME/TRELLIS.2"

. ./setup.sh --new-env --basic --flash-attn --nvdiffrast --nvdiffrec --cumesh --o-voxel --flexgemm

echo
echo "Launching TRELLIS.2. Keep this terminal open while using it."
echo "When the app reports its local URL, open that URL in your Windows browser."
conda run --no-capture-output -n trellis2 python app.py
