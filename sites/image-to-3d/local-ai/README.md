# Ikirumi Image-to-3D — Local AI setup

This adds a **local** AI generator to the Ikirumi Image-to-3D page using Microsoft's open-source [TRELLIS.2](https://github.com/microsoft/TRELLIS.2). The model runs on your computer; it is not an API or hosted web demo.

## Check compatibility first

The official TRELLIS.2 instructions currently say:
- Linux is the tested operating system.
- NVIDIA GPU with **at least 24 GB of GPU memory (VRAM)**.
- CUDA Toolkit 12.4 is recommended.
- Conda and Python 3.8+ are required.

A normal browser or a computer without a compatible NVIDIA GPU cannot run this model locally. The model is large, and the first setup downloads substantial dependencies and model weights. See the [official TRELLIS.2 README](https://github.com/microsoft/TRELLIS.2) for current requirements and changes.

## Install and launch (Linux)

1. Install Git, the NVIDIA driver, CUDA Toolkit 12.4, and Miniconda/Conda.
2. Open a terminal in a folder where you have space for the source, dependencies, and model weights.
3. Run these commands:

```bash
git clone -b main https://github.com/microsoft/TRELLIS.2.git --recursive
cd TRELLIS.2
. ./setup.sh --new-env --basic --flash-attn --nvdiffrast --nvdiffrec --cumesh --o-voxel --flexgemm
conda activate trellis2
python app.py
```

4. Open the local address printed by the app in your browser (the app commonly uses `http://127.0.0.1:7860`).

The first launch may download pretrained model weights. Once the weights are present, generation runs locally. Keep the terminal open while using the app.

## Privacy

With the local application running, image inference is performed by the model on your computer. The initial installation downloads code, dependencies, and model weights from their respective project hosts. Do not put private images into any third-party hosted demo.

## Notes

- This is the upstream TRELLIS.2 app, launched locally; it is not embedded inside the static Ikirumi website.
- The static Ikirumi page cannot itself host a 4-billion-parameter model. It links to these local setup instructions.
- If your computer is Windows or macOS, or your NVIDIA GPU has less than 24 GB VRAM, the official TRELLIS.2 setup is not documented as supported. Do not assume it will work; check the upstream project's current guidance before installing.
- The original browser-only low-poly generator remains available even if your computer cannot run TRELLIS.2.

## Project

- [TRELLIS.2 source and official instructions](https://github.com/microsoft/TRELLIS.2)
- License: see the upstream repository and each dependency's license.
