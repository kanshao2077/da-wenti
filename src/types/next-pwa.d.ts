declare module 'next-pwa' {
  import { NextConfig } from 'next';
  
  interface PWAOptions {
    dest?: string;
    register?: boolean;
    skipWaiting?: boolean;
    disable?: boolean;
    runtimeCaching?: unknown[];
  }
  
  function withPWAInit(options?: PWAOptions): (config: NextConfig) => NextConfig;
  
  export default withPWAInit;
}
