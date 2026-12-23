# Ikirumi Image-to-3D — Local AI setup

This uses Microsoft's open-source [TRELLIS.2](https://github.com/microsoft/TRELLIS.2). The model runs on your computer; it is not a hosted web demo.

## Windows quick installer (best-effort)

1. Check that your PC has an **NVIDIA GPU with at least 24 GB of VRAM**. TRELLIS.2 is a very large model.
2. Install/update the NVIDIA Windows driver. WSL GPU support is described in [NVIDIA's CUDA on WSL guide](https://docs.nvidia.com/cuda/wsl-user-guide/).
3. Download and run [install-windows.bat](./install-windows.bat).
4. If Windows asks to install WSL or restart, follow the Windows prompts, then run the downloaded installer again.
5. The installer sets up Ubuntu/WSL, installs Conda, clones TRELLIS.2, installs its Python dependencies, and starts the local app when prerequisites are present.
6. Open the local URL printed in the terminal (usually `http://127.0.0.1:7860`).

**Important:** Microsoft's official TRELLIS.2 project says it is currently tested only on Linux, not Windows. This Windows installer uses Linux through WSL2 and is a best-effort community convenience, not an officially supported Windows installation. It still requires the CUDA Toolkit inside WSL (12.4 recommended). If the installer reports that `nvcc` is missing, follow NVIDIA's WSL CUDA Toolkit guide. Do not install a Linux display driver inside WSL.

## Official requirements

- Linux is the tested operating system.
- NVIDIA GPU with **at least 24 GB of GPU memory (VRAM)**.
- CUDA Toolkit (12.4 recommended).
- Conda and Python 3.8+ (the setup script creates its own Python environment).
- Plenty of free disk space and a reliable internet connection; setup downloads large dependencies and model weights.

The first setup can take a long time. Keep the installer terminal open while it runs. See the [official TRELLIS.2 README](https://github.com/microsoft/TRELLIS.2) for current requirements and troubleshooting.

## Privacy

Inference runs locally on your computer after setup. Initial installation downloads source code, dependencies, and pretrained model weights from their project hosts. The static Ikirumi website does not receive your uploaded images when you use the local application.

## Other computers

The official project currently documents Linux as its tested platform. For Linux setup, see the commands in the [official TRELLIS.2 README](https://github.com/microsoft/TRELLIS.2). macOS and unsupported GPUs are not covered by this installer.

The original browser-only low-poly generator on the Ikirumi page remains available without AI or a model download.
