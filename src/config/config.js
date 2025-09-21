// API Configuration
export const API_CONFIG = {
  // Base URL for API requests
  BASE_URL: 'http://192.168.2.206:8000/api/v1', // Django server IP
  
  // Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/token/',
      REGISTER: '/auth/register/',
      REFRESH: '/auth/token/refresh/',
      VERIFY: '/auth/token/verify/',
      PROFILE: '/users/me/',
    },
    TRIPS: {
      BASE: '/trips/',
      PREDICT: '/predict/travel-mode/',
      HISTORY: '/trips/history/',
      STATS: '/trips/stats/',
    },
  },
  
  // Request timeout in milliseconds
  TIMEOUT: 15000,
  
  // Maximum number of retries for failed requests
  MAX_RETRIES: 3,
  
  // Delay between retries in milliseconds
  RETRY_DELAY: 1000,
};

// Transport Modes Configuration
export const TRANSPORT_MODES = {
  still: { 
    label: 'Still', 
    icon: 'accessibility', 
    color: '#9E9E9E',
    minSpeed: 0,
    maxSpeed: 1, // km/h
  },
  walk: { 
    label: 'Walking', 
    icon: 'directions-walk', 
    color: '#4CAF50',
    minSpeed: 1,
    maxSpeed: 7, // km/h
  },
  run: { 
    label: 'Running', 
    icon: 'directions-run', 
    color: '#2196F3',
    minSpeed: 7,
    maxSpeed: 15, // km/h
  },
  bike: { 
    label: 'Cycling', 
    icon: 'directions-bike', 
    color: '#FF9800',
    minSpeed: 10,
    maxSpeed: 30, // km/h
  },
  car: { 
    label: 'Driving', 
    icon: 'directions-car', 
    color: '#F44336',
    minSpeed: 20,
    maxSpeed: 120, // km/h
  },
  bus: { 
    label: 'Bus', 
    icon: 'directions-bus', 
    color: '#673AB7',
    minSpeed: 10,
    maxSpeed: 80, // km/h
  },
  train: { 
    label: 'Train', 
    icon: 'train', 
    color: '#3F51B5',
    minSpeed: 30,
    maxSpeed: 300, // km/h
  },
  unknown: { 
    label: 'Unknown', 
    icon: 'help-outline', 
    color: '#607D8B',
    minSpeed: 0,
    maxSpeed: 0,
  },
};

// Import ExpoLocation for location services
import * as ExpoLocation from 'expo-location';

// Location Tracking Configuration
export const LOCATION_CONFIG = {
  // Location accuracy
  ACCURACY: {
    HIGH: ExpoLocation.Accuracy.High,
    BALANCED: ExpoLocation.Accuracy.Balanced,
    LOW: ExpoLocation.Accuracy.Low,
  },
  
  // Distance filter in meters
  DISTANCE_FILTER: 10,
  
  // Time interval in milliseconds
  TIME_INTERVAL: 5000,
  
  // Maximum age of a location in milliseconds
  MAX_AGE: 10000,
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH: {
    ACCESS_TOKEN: 'access_token',
    REFRESH_TOKEN: 'refresh_token',
    USER_DATA: 'user_data',
  },
  SETTINGS: {
    THEME: 'theme_preference',
    UNIT_SYSTEM: 'unit_system',
    MAP_TYPE: 'map_type',
  },
  APP_DATA: {
    LAST_LOCATION: 'last_known_location',
    TRIP_HISTORY: 'trip_history',
    APP_STATE: 'app_state',
  },
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK: {
    NO_INTERNET: 'No internet connection. Please check your network settings.',
    TIMEOUT: 'Request timed out. Please try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
  },
  AUTH: {
    INVALID_CREDENTIALS: 'Invalid email or password.',
    UNAUTHORIZED: 'Your session has expired. Please log in again.',
    FORBIDDEN: 'You do not have permission to access this resource.',
  },
  LOCATION: {
    PERMISSION_DENIED: 'Location permission is required for this feature.',
    UNAVAILABLE: 'Location services are not enabled.',
    TIMEOUT: 'Unable to get your location. Please try again.',
  },
  VALIDATION: {
    REQUIRED: 'This field is required.',
    INVALID_EMAIL: 'Please enter a valid email address.',
    PASSWORD_TOO_SHORT: 'Password must be at least 6 characters long.',
    PASSWORD_MISMATCH: 'Passwords do not match.',
  },
};

// Theme Configuration
export const THEME = {
  COLORS: {
    PRIMARY: '#4a90e2',
    SECONDARY: '#f5a623',
    SUCCESS: '#4CAF50',
    ERROR: '#F44336',
    WARNING: '#FFC107',
    INFO: '#2196F3',
    TEXT: {
      PRIMARY: '#212121',
      SECONDARY: '#757575',
      LIGHT: '#ffffff',
      DARK: '#000000',
    },
    BACKGROUND: {
      LIGHT: '#ffffff',
      DARK: '#f5f5f5',
      SURFACE: '#ffffff',
    },
    BORDER: '#e0e0e0',
  },
  SPACING: {
    XS: 4,
    SM: 8,
    MD: 16,
    LG: 24,
    XL: 32,
  },
  BORDER_RADIUS: {
    SM: 4,
    MD: 8,
    LG: 12,
    XL: 16,
    ROUND: 999,
  },
  SHADOW: {
    SM: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    MD: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    LG: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 6,
    },
  },
};

export default {
  API_CONFIG,
  TRANSPORT_MODES,
  LOCATION_CONFIG,
  STORAGE_KEYS,
  ERROR_MESSAGES,
  THEME,
};
