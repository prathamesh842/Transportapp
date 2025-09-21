import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, AppState } from 'react-native';
import { useTrip } from '../../context/TripContext';
import { startLocationTracking, stopLocationTracking } from '../../services/locationService';
import sensorService from '../../services/sensorService';
import { formatDistance, formatDuration } from '../../services/locationService';

const TripTracker = () => {
  const { 
    currentTrip, 
    startNewTrip, 
    endCurrentTrip, 
    addLocation, 
    addSensorData,
    tripStats
  } = useTrip();
  
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState(null);
  const [activity, setActivity] = useState({ type: 'unknown', confidence: 0 });
  const appState = useRef(AppState.currentState);
  const lastLocation = useRef(null);
  const tripStartTime = useRef(null);
  const distanceTraveled = useRef(0);
  const updateInterval = useRef(null);

  // Handle app state changes (foreground/background)
  useEffect(() => {
    const handleAppStateChange = async (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // App has come to the foreground
        if (isTracking) {
          await startTracking();
        }
      } else if (nextAppState.match(/inactive|background/)) {
        // App has gone to the background
        if (isTracking) {
          // We can continue tracking in the background
          // but might want to adjust the update frequency
        }
      }
      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, [isTracking]);

  // Initialize tracking when component mounts
  useEffect(() => {
    const init = async () => {
      if (currentTrip) {
        await startTracking();
      }
    };
    
    init();
    
    return () => {
      stopTracking();
    };
  }, [currentTrip]);

  // Start tracking location and sensors
  const startTracking = useCallback(async () => {
    try {
      // Start location tracking
      const locationTrackingStarted = await startLocationTracking(handleLocationUpdate);
      if (!locationTrackingStarted) {
        throw new Error('Failed to start location tracking');
      }
      
      // Start sensor monitoring
      const sensorsAvailable = await sensorService.isAvailable();
      if (sensorsAvailable) {
        await sensorService.startMonitoring(handleSensorUpdate, 1000);
      } else {
        console.warn('Sensors not available on this device');
      }
      
      setIsTracking(true);
      tripStartTime.current = new Date();
      
      // Set up periodic updates
      updateInterval.current = setInterval(() => {
        // This would be where you might want to sync data with the server
        // or perform other periodic tasks
      }, 30000); // Every 30 seconds
      
    } catch (error) {
      console.error('Error starting tracking:', error);
      setError(error.message);
      await stopTracking();
    }
  }, []);

  // Stop tracking
  const stopTracking = useCallback(async () => {
    try {
      clearInterval(updateInterval.current);
      updateInterval.current = null;
      
      await stopLocationTracking();
      await sensorService.stopMonitoring();
      
      setIsTracking(false);
      lastLocation.current = null;
      distanceTraveled.current = 0;
      
    } catch (error) {
      console.error('Error stopping tracking:', error);
      setError(error.message);
    }
  }, []);

  // Handle new location updates
  const handleLocationUpdate = async (location) => {
    if (!location || !currentTrip) return;
    
    try {
      // Calculate distance from last location
      const currentLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      if (lastLocation.current) {
        const distance = calculateDistance(lastLocation.current, currentLocation);
        distanceTraveled.current += distance;
      }
      
      lastLocation.current = currentLocation;
      
      // Add location to trip
      await addLocation({
        ...location.coords,
        timestamp: new Date(location.timestamp).toISOString(),
      });
      
    } catch (error) {
      console.error('Error processing location update:', error);
      setError('Failed to process location update');
    }
  };

  // Handle sensor updates
  const handleSensorUpdate = async (sensorData) => {
    if (!currentTrip) return;
    
    try {
      // Detect activity type
      const detectedActivity = sensorService.detectActivity(
        sensorData.acceleration,
        sensorData.gyroscope
      );
      
      setActivity(detectedActivity);
      
      // Add sensor data to trip
      await addSensorData({
        ...sensorData,
        ...sensorData.acceleration,
        ...sensorData.gyroscope,
        timestamp: new Date(sensorData.timestamp).toISOString(),
      });
      
    } catch (error) {
      console.error('Error processing sensor data:', error);
      setError('Failed to process sensor data');
    }
  };

  // Calculate distance between two coordinates (simplified version)
  const calculateDistance = (coord1, coord2) => {
    // This is a simplified calculation - use a proper formula for production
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

  // Start a new trip
  const handleStartTrip = async () => {
    try {
      setError(null);
      const currentLocation = await getCurrentPosition();
      await startNewTrip(currentLocation);
    } catch (error) {
      console.error('Error starting trip:', error);
      setError('Failed to start trip');
    }
  };

  // End the current trip
  const handleEndTrip = async () => {
    try {
      setError(null);
      await endCurrentTrip();
      await stopTracking();
    } catch (error) {
      console.error('Error ending trip:', error);
      setError('Failed to end trip');
    }
  };

  // Get current position (simplified)
  const getCurrentPosition = () => {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            speed: position.coords.speed,
          });
        },
        (error) => {
          console.error('Error getting current position:', error);
          reject(error);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  };

  // Render trip stats
  const renderStats = () => {
    if (!isTracking) return null;
    
    return (
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatDistance(distanceTraveled.current)}</Text>
          <Text style={styles.statLabel}>DISTANCE</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {tripStartTime.current ? formatDuration((new Date() - tripStartTime.current) / 1000) : '00:00:00'}
          </Text>
          <Text style={styles.statLabel}>DURATION</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{activity.type.toUpperCase()}</Text>
          <Text style={styles.statLabel}>ACTIVITY</Text>
        </View>
      </View>
    );
  };

  // Render control buttons
  const renderControls = () => {
    return (
      <View style={styles.controlsContainer}>
        {!isTracking ? (
          <TouchableOpacity 
            style={[styles.button, styles.startButton]}
            onPress={handleStartTrip}
            disabled={isTracking}
          >
            <Text style={styles.buttonText}>START TRIP</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.button, styles.stopButton]}
            onPress={handleEndTrip}
          >
            <Text style={styles.buttonText}>END TRIP</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      
      {renderStats()}
      {renderControls()}
      
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    elevation: 4,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  controlsContainer: {
    marginTop: 20,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  startButton: {
    backgroundColor: '#007AFF',
  },
  stopButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
  },
  errorText: {
    color: '#C62828',
    textAlign: 'center',
  },
});

export default TripTracker;
