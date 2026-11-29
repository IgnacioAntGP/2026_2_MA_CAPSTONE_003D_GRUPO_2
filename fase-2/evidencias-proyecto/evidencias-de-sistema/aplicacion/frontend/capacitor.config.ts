
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.entrepares.app',
  appName: 'EntrePares',
  webDir: 'www',

  android: {
    allowMixedContent: true
  },

  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      style: 'LIGHT'
    }
  }
};

export default config;
