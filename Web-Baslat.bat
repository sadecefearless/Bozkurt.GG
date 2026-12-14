@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\nodejs"
title WINGMAN.GG - Web Modu
echo ======================================================
echo    WINGMAN.GG (Web / Tarayici Modu Baslatiliyor...)
echo ======================================================
echo.
echo Tarayici otomatik acilacaktir: http://127.0.0.1:5173
echo Kapatmak icin bu pencereyi kapatabilirsiniz.
echo.
call npm run dev -- --open
if errorlevel 1 (
  echo.
  echo [HATA] Baslatma sirasinda bir sorun olustu.
  pause
)
