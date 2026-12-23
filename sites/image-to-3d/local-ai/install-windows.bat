@echo off
setlocal
title Ikirumi Image-to-3D AI Installer

echo.
echo  Ikirumi - Local Image-to-3D AI for Windows
echo  This uses Ubuntu in WSL2 to run Microsoft's TRELLIS.2.
echo.
echo  REQUIREMENTS:
echo   - NVIDIA GPU with at least 24 GB VRAM
echo   - Current NVIDIA Windows driver with WSL CUDA support
echo   - Internet connection and plenty of free disk space
echo.
echo  TRELLIS.2 officially tests Linux. Windows/WSL is a best-effort route,
echo  not an officially supported Windows installer.
echo.
pause

wsl --status >nul 2>&1
if errorlevel 1 (
  echo Installing Windows Subsystem for Linux and Ubuntu...
  wsl --install -d Ubuntu
  echo.
  echo If Windows asks you to restart, restart your PC.
  echo Then open this installer again to continue.
  pause
  exit /b 0
)

wsl -d Ubuntu --exec bash -lc "echo WSL Ubuntu is ready" >nul 2>&1
if errorlevel 1 (
  echo Ubuntu is not installed yet. Installing it now...
  wsl --install -d Ubuntu
  echo.
  echo Complete the Ubuntu first-run setup, restart if requested,
  echo then open this installer again.
  pause
  exit /b 0
)

echo Starting the Linux installer inside Ubuntu...
echo The first install can take a long time and downloads large files.
echo Keep this window open.
echo.
wsl -d Ubuntu --exec bash -lc "bash -s" < "%~dp0install-trellis2-wsl.sh"
if errorlevel 1 (
  echo.
  echo Installation did not complete. Read the error above and check
  echo the Windows setup guide on the Ikirumi site.
) else (
  echo.
  echo If the app started successfully, open the local address printed above,
  echo usually http://127.0.0.1:7860
)
pause
