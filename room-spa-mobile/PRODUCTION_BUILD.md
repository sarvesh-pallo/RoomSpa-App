# Room Spa Mobile App

## Building the Production APK

To build the production APK for distribution to clients, follow these steps:

### Prerequisites

1. Make sure you have the Expo CLI installed:
   ```
   npm install -g eas-cli
   ```

2. Log in to your Expo account:
   ```
   eas login
   ```

3. Ensure you have the correct environment variables set:
   
   Local `.env` file for development:
   ```
   EXPO_PUBLIC_API_BASE_URL=https://spa.manishdashsharma.site
   EXPO_PUBLIC_PROJECT_ID=c509ca7f-7b5a-41c5-b57d-66d94535e683
   ```
   
   Check that these are also configured in EAS:
   ```
   npx eas env:list --environment production
   ```

### Build Options

#### Option 1: Using the Build Script (Recommended)

1. Run the provided build script:
   ```
   build-production-apk.bat
   ```   This script will:
   - Install dependencies
   - Display environment variables from EAS for the production environment
   - Build the APK using the production profile which automatically uses production environment variables
   ```

2. The script will:
   - Install all dependencies
   - Start a production build on EAS Build servers
   - Provide a link to track the build progress

3. Once the build is complete, you'll receive a link to download the APK.

#### Option 2: Manual Build

1. Install dependencies:
   ```
   npm install
   ```

2. Build the production APK:
   ```
   npx eas build --platform android --profile production --non-interactive
   ```

3. Follow the prompts and instructions from the EAS CLI.

### Testing the Production APK

Before sending the APK to clients, make sure to test it thoroughly:

1. Install the APK on a test device
2. Verify all features work correctly:
   - User authentication (login/signup)
   - Profile creation and updating
   - Booking process
   - Therapist selection
   - Payment flow
   - Navigation between screens

3. Check that the app connects to the production API correctly

### Troubleshooting

#### API Connection Issues

If you encounter "Unable to connect to the server" errors:

1. Verify the environment variables are correctly set in EAS:
   ```
   npx eas env:list --environment production
   ```

2. Make sure your `eas.json` file has the correct environment specified:
   ```json
   "production": {
     "environment": "production",
     // ... other settings
     "env": {
       "EXPO_PUBLIC_API_BASE_URL": "https://spa.manishdashsharma.site"
       // ... other variables
     }
   }
   ```

3. Check that the API server is running and accessible:
   ```
   curl https://spa.manishdashsharma.site/health-check
   ```

4. Review logs in the app for any specific error details

If you encounter issues during the build:

1. Check the EAS Build logs for specific errors
2. Verify that all environment variables are set correctly
3. Make sure all dependencies are installed and compatible
4. Check that the app.json is properly configured

For more details on building with EAS, see the [Expo documentation](https://docs.expo.dev/build/introduction/).
