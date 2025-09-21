import * as Location from 'expo-location';

let locationSubscription = null;

// Request location permissions
const requestPermissions = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Location permission not granted');
      return false;
    }
    
    
    return true;
  } catch (error) {
    console.error('Error requesting location permissions:', error);
    return false;
  }
};

// Start location tracking
export const startLocationTracking = async (onLocationUpdate) => {
  try {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      console.warn('Location permission not granted');
      return false;
    }

    // Configure location accuracy
    await Location.enableNetworkProviderAsync();
    
    // Start location updates in foreground
    locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        distanceInterval: 10, // Minimum change (in meters) between updates
        timeInterval: 5000,   // Minimum time (in milliseconds) between updates
        mayShowUserSettingsDialog: true,
      },
      onLocationUpdate
    );
    
    console.log('Location tracking started');
    return true;
    
  } catch (error) {
    console.error('Error starting location tracking:', error);
    return false;
  }
};

// Stop location tracking
export const stopLocationTracking = async () => {
  try {
    if (locationSubscription) {
      locationSubscription.remove();
      locationSubscription = null;
    }
    console.log('Location tracking stopped');
    return true;
  } catch (error) {
    console.error('Error stopping location tracking:', error);
    return false;
  }
};

// Get current position
export const getCurrentPosition = async (options = {}) => {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.BestForNavigation,
      ...options,
    });
    return location;
  } catch (error) {
    console.error('Error getting current position:', error);
    return null;
  }
};

// Calculate distance between two coordinates (in meters)
export const calculateDistance = (coord1, coord2) => {
  if (!coord1 || !coord2) return 0;
  
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (coord1.latitude * Math.PI) / 180;
  const φ2 = (coord2.latitude * Math.PI) / 180;
  const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

// Format duration in seconds to HH:MM:SS
export const formatDuration = (seconds) => {
  if (isNaN(seconds) || seconds < 0) return '00:00:00';
  
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  return [
    h.toString().padStart(2, '0'),
    m.toString().padStart(2, '0'),
    s.toString().padStart(2, '0')
  ].join(':');
};

// Format distance in meters to a readable string
export const formatDistance = (meters) => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  } else {
    return `${(meters / 1000).toFixed(1)}km`;
  }
};

// Format speed in m/s to km/h
export const formatSpeed = (speedMps) => {
  if (speedMps === null || speedMps === undefined) return '0 km/h';
  const speedKph = speedMps * 3.6; // Convert m/s to km/h
  return `${speedKph.toFixed(1)} km/h`;
};
