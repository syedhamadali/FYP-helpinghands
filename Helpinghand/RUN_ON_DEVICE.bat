@echo off
title HelpingHand - Running on Physical Device
echo 🚀 Starting HelpingHand on your device...
echo 💡 Make sure your physical device is connected via USB and USB Debugging is ON.
echo.
cd /d "%~dp0"
npx react-native run-android
pause
