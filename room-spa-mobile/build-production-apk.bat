@echo off
echo ===== Room Spa Mobile Production Build Script =====
echo.
echo This script will build a production APK for the Room Spa mobile app.
echo.

echo Step 1: Installing dependencies...
call npm install
if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to install dependencies!
    exit /b 1
)
echo Dependencies installed successfully!
echo.

echo Step 2: Building the app for production...
echo.
echo Building APK with EAS Build...
echo Ensure environment variables are set correctly...
echo Checking environment variables in EAS...
call npx eas env:list --environment production
echo.
echo Building APK with explicit production environment...
call npx eas build --platform android --profile production --non-interactive --environment production
if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to build the app!
    exit /b 1
)

echo.
echo ===== Production Build Process Started =====
echo.
echo The build is now running on EAS Build servers.
echo You will receive a link to download the APK when it's complete.
echo.
echo To check the build status, visit the Expo dashboard:
echo https://expo.dev
echo.
