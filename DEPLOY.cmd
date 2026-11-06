@echo off
setlocal
cd /d "%~dp0"
title After Coffee - Netlify deployment
echo This uploads the website AND shared guestbook to aftercoffeeph.netlify.app.
echo Sign in with the Netlify account that owns aftercoffeeph when prompted.
where node >nul 2>nul
if errorlevel 1 goto missing_node
call npm ci --omit=dev
if errorlevel 1 goto failed
call npx --yes netlify-cli login
if errorlevel 1 goto failed
call npx --yes netlify-cli deploy --prod --no-build --dir dist --functions netlify/functions --site aftercoffeeph
if errorlevel 1 goto failed
node scripts/verify-deployment.mjs
if errorlevel 1 goto failed
echo Deployment and guestbook endpoint checks passed.
echo Open https://aftercoffeeph.netlify.app and try one real guest note from two devices.
pause
exit /b 0
:missing_node
echo Install Node.js 22.12 or newer, then run this file again.
pause
exit /b 1
:failed
echo Deployment or verification did not finish successfully. Keep this window open to read the error above.
pause
exit /b 1
