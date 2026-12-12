@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\nodejs"
title BOZKURT.GG - Masaustu Uygulamasi
echo ======================================================
echo    BOZKURT.GG (Masaustu Uygulamasi Baslatiliyor...)
echo ======================================================
echo.

if exist "%~dp0release\BOZKURT.GG 1.0.0.exe" (
  echo Hazir BOZKURT.GG masaustu uygulamasi aciliyor...
  start "" "%~dp0release\BOZKURT.GG 1.0.0.exe"
  exit /b 0
)

echo Gelistirici masaustu modu baslatiliyor...
call npm run electron:dev
if errorlevel 1 (
  echo.
  echo [HATA] Masaustu uygulamasi baslatilamadi.
  pause
)
