import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.axial.loadcalc',
  appName: 'Осевые нагрузки',
  webDir: 'www',
  android: {
    allowMixedContent: false,
  },
  ios: {
    contentInset: 'always',
    limitsNavigationsToAppBoundDomains: true,
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#1e293b',
      overlaysWebView: false,
    },
    SplashScreen: {
      launchShowDuration: 600,
      backgroundColor: '#1e293b',
      showSpinner: false,
    },
  },
};

export default config;
