export default {
  expo: {
    name: 'TransportModeTracker',
    slug: 'transport-mode-tracker',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/images/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff'
    },
    assetBundlePatterns: [
      '**/*'
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.yourname.transportmodetracker',
      config: {
        usesNonExemptEncryption: false
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#FFFFFF'
      },
      package: 'com.yourname.transportmodetracker',
      permissions: [
        'ACCESS_COARSE_LOCATION',
        'ACCESS_FINE_LOCATION',
        'FOREGROUND_SERVICE_LOCATION'
      ]
    },
    plugins: [
      "expo-font",
      "expo-secure-store",
      "expo-location"
    ],
    extra: {
      eas: {
        projectId: "your-project-id"
      }
    }
  }
};