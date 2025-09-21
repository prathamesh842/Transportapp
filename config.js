import Constants from 'expo-constants';

/**
 * Environment Configuration
 * This file handles environment-specific configuration for the app.
 * It loads different settings based on the current environment (dev, staging, prod).
 */

// Environment configurations
const ENV = {
  dev: {
    // API Configuration
    API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:8000/api',
    API_TIMEOUT: parseInt(process.env.API_TIMEOUT || '10000', 10),
    
    // Authentication
    AUTH_TOKEN_KEY: process.env.AUTH_TOKEN_KEY || 'auth_token',
    USER_DATA_KEY: process.env.USER_DATA_KEY || 'user_data',
    
    // App Configuration
    APP_ENV: process.env.APP_ENV || 'development',
    DEBUG: process.env.DEBUG === 'true',
    
    // Third-party Services
    SENTRY_DSN: process.env.SENTRY_DSN || '',
    ANALYTICS_KEY: process.env.ANALYTICS_KEY || '',
    
    // Feature Flags
    ENABLE_ANALYTICS: false,
  },
  staging: {
    API_BASE_URL: process.env.API_BASE_URL || 'https://staging-api.yourdomain.com/api',
    API_TIMEOUT: parseInt(process.env.API_TIMEOUT || '15000', 10),
    AUTH_TOKEN_KEY: 'staging_auth_token',
    USER_DATA_KEY: 'staging_user_data',
    APP_ENV: 'staging',
    DEBUG: true,
    SENTRY_DSN: process.env.SENTRY_DSN || '',
    ANALYTICS_KEY: process.env.ANALYTICS_KEY || '',
    ENABLE_ANALYTICS: true,
  },
  prod: {
    API_BASE_URL: process.env.API_BASE_URL || 'https://api.yourdomain.com/api',
    API_TIMEOUT: parseInt(process.env.API_TIMEOUT || '20000', 10),
    AUTH_TOKEN_KEY: 'prod_auth_token',
    USER_DATA_KEY: 'prod_user_data',
    APP_ENV: 'production',
    DEBUG: false,
    SENTRY_DSN: process.env.SENTRY_DSN || '',
    ANALYTICS_KEY: process.env.ANALYTICS_KEY || '',
    ENABLE_ANALYTICS: true,
  },
};

/**
 * Get environment-specific configuration
 * @param {string} env - The current environment (defaults to release channel)
 * @returns {Object} The environment configuration object
 */
const getEnvVars = (env = Constants.expoConfig?.releaseChannel) => {
  // In development mode, always use dev config
  if (__DEV__) {
    return ENV.dev;
  }
  
  // For production builds, use the appropriate config based on release channel
  if (env === 'staging') {
    return { ...ENV.staging, ...ENV.dev }; // Merge with dev for any missing properties
  } else if (env === 'prod') {
    return { ...ENV.prod, ...ENV.dev }; // Merge with dev for any missing properties
  }
  
  // Default to dev config if environment is not recognized
  console.warn(`Unknown environment: ${env}. Defaulting to development config.`);
  return ENV.dev;
};

export default getEnvVars;
