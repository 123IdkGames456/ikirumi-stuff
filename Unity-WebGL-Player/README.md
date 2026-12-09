# Ikirumi Unity WebGL Player

A PC-only Unity WebGL folder player for Ikirumi Stuff.

## Use

1. Open the Unity WebGL Player from Ikirumi Stuff using desktop Chrome or Microsoft Edge.
2. Choose the folder containing the exported Unity WebGL `index.html`, `Build`, and `TemplateData` folders.
3. The player detects the Unity loader and its matching data, framework, and WASM files in `Build`.
4. Press Fullscreen to play.

The selected build is read locally through the browser's File System Access API and a same-origin service worker. The game files are not uploaded to GitHub or another server.

## Requirements

- Desktop Chromium browser (Google Chrome or Microsoft Edge).
- A Unity WebGL build with a `Build` folder containing a `.loader.js`, matching `.data`, `.framework.js`, and `.wasm` file.
- The site must be opened over HTTPS (GitHub Pages is supported).

## Notes

- This is a browser player, not a WebGL-to-HTML converter.
- Some Unity builds may require browser features or settings not available in every browser.
- If the browser asks for folder access again, select the build folder again.
- Compressed builds using Brotli or gzip depend on the browser and Unity loader's compression settings. For the most reliable compatibility, export with decompression fallback enabled or use an uncompressed WebGL build.
