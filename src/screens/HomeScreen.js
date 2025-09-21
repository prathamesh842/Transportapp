import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator,
  ScrollView,
  Alert,
  SafeAreaView
} from 'react-native';
import * as ExpoLocation from 'expo-location';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTrip } from '../context/TripContext';
import { formatDistance, formatDuration } from '../services/locationService';

const TRANSPORT_MODES = {
  'walking': { label: 'Walking', icon: 'directions-walk', color: '#4CAF50' },
  'running': { label: 'Running', icon: 'directions-run', color: '#2196F3' },
  'cycling': { label: 'Cycling', icon: 'directions-bike', color: '#FF9800' },
  'driving': { label: 'Driving', color: '#F44336', icon: 'directions-car' },
  'bus': { label: 'Bus', color: '#673AB7', icon: 'directions-bus' },
  'train': { label: 'Train', color: '#3F51B5', icon: 'train' },
  'unknown': { label: 'Unknown', color: '#9E9E9E', icon: 'help-outline' },
};

const HomeScreen = ({ navigation }) => {
  const { logout } = useAuth();
  const { 
    currentTrip, 
    startNewTrip, 
    endCurrentTrip, 
    addLocation,
    tripStats,
    isLoading,
    error: tripError
  } = useTrip();
  
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const locationSubscription = useRef(null);

  // Navigate to Trip History
  const navigateToHistory = () => {
    console.log('Navigating to TripHistory');
    navigation.navigate('TripHistory');
  };

  // Add navigation listener to handle back button
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('HomeScreen focused');
    });
    return unsubscribe;
  }, [navigation]);

  // Request location permissions
  const requestLocationPermission = useCallback(async () => {
    try {
      setErrorMsg(null);
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (err) {
      console.warn('Error requesting location permission:', err);
      return false;
    }
  }, []);

  // Handle location updates
  const handleLocationUpdate = useCallback(async (location) => {
    if (!currentTrip) return;
    
    setLocation(location);
    
    // Add location to current trip
    await addLocation({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
      speed: location.coords.speed,
      timestamp: new Date(location.timestamp).toISOString(),
    });
  }, [currentTrip, addLocation]);

  // Start tracking location
  const startTracking = useCallback(async () => {
    try {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        setErrorMsg('Location permission is required for tracking');
        return;
      }

      setErrorMsg(null);
      
      // Get current position first
      const location = await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy.High,
      });
      
      // Start a new trip
      await startNewTrip({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      
      // Then watch position for updates
      locationSubscription.current = await ExpoLocation.watchPositionAsync(
        {
          accuracy: ExpoLocation.Accuracy.High,
          distanceInterval: 10, // meters
          timeInterval: 5000,   // 5 seconds
        },
        handleLocationUpdate
      );
      
    } catch (error) {
      console.error('Error starting tracking:', error);
      setErrorMsg('Failed to start tracking. Please try again.');
    }
  }, [requestLocationPermission, startNewTrip, handleLocationUpdate]);
  
  // Stop tracking location
  const stopTracking = useCallback(async () => {
    try {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
        locationSubscription.current = null;
      }
      
      if (currentTrip) {
        await endCurrentTrip();
      }
      
      setLocation(null);
      setErrorMsg(null);
    } catch (error) {
      console.error('Error stopping tracking:', error);
      setErrorMsg('Failed to stop tracking. Please try again.');
    }
  }, [currentTrip, endCurrentTrip]);

  // Start/stop trip handler
  const handleTripAction = async () => {
    try {
      if (currentTrip) {
        const success = await endCurrentTrip();
        if (!success) {
          setErrorMsg('Failed to end trip. Please try again.');
        }
      } else {
        // Check location permissions before starting a new trip
        const hasPermission = await requestLocationPermission();
        if (!hasPermission) {
          setErrorMsg('Location permission is required to track trips');
          return;
        }
        await startNewTrip();
      }
    } catch (error) {
      console.error('Trip action error:', error);
      setErrorMsg(error.message || 'An error occurred');
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, []);

  // Handle trip errors
  useEffect(() => {
    if (tripError) {
      setErrorMsg(tripError);
    }
  }, [tripError]);

  // Render the current transport mode
  const renderTransportMode = () => {
    const mode = currentTrip?.transport_mode || 'unknown';
    const modeInfo = TRANSPORT_MODES[mode] || TRANSPORT_MODES.unknown;
    
    return (
      <View style={styles.modeContainer}>
        <View style={[styles.modeIcon, { backgroundColor: `${modeInfo.color}20` }]}>
          <MaterialIcons name={modeInfo.icon} size={32} color={modeInfo.color} />
        </View>
        <Text style={styles.modeText}>{modeInfo.label}</Text>
        {currentTrip?.confidence && (
          <Text style={styles.confidenceText}>
            {Math.round(currentTrip.confidence * 100)}% confident
          </Text>
        )}
      </View>
    );
  };

  // Render trip stats
  const renderTripStats = () => {
    if (!currentTrip) return null;
    
    return (
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {formatDistance(tripStats.distance || 0)}
          </Text>
          <Text style={styles.statLabel}>DISTANCE</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {formatDuration(tripStats.duration || 0)}
          </Text>
          <Text style={styles.statLabel}>DURATION</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {tripStats.averageSpeed ? `${tripStats.averageSpeed.toFixed(1)} km/h` : '--'}
          </Text>
          <Text style={styles.statLabel}>AVG SPEED</Text>
        </View>
      </View>
    );
  };

  // Render action button
  const renderActionButton = () => {
    if (isLoading) {
      return (
        <TouchableOpacity style={[styles.button, styles.disabledButton]} disabled>
          <ActivityIndicator color="#fff" />
        </TouchableOpacity>
      );
    }

    if (currentTrip) {
      return (
        <TouchableOpacity 
          style={[styles.button, styles.stopButton]} 
          onPress={handleTripAction}
        >
          <Text style={styles.buttonText}>STOP TRIP</Text>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity 
        style={[styles.button, styles.startButton]} 
        onPress={handleTripAction}
      >
        <Text style={styles.buttonText}>START TRIP</Text>
      </TouchableOpacity>
    );
  };

  // Render error message if any
  if (errorMsg || tripError) {
    return (
      <View style={styles.centered}>
        <MaterialIcons name="error-outline" size={48} color="#ff4444" style={styles.errorIcon} />
        <Text style={styles.errorText}>{errorMsg || tripError}</Text>
        <TouchableOpacity 
          style={[styles.button, styles.retryButton]} 
          onPress={() => {
            setErrorMsg(null);
            requestLocationPermission();
          }}
        >
          <Text style={styles.buttonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {renderTransportMode()}
          {renderTripStats()}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {renderActionButton()}
        
        <TouchableOpacity 
          style={styles.historyButton}
          onPress={navigateToHistory}
          disabled={isLoading}
        >
          <MaterialIcons name="history" size={24} color="#fff" />
          <Text style={styles.historyButtonText}>TRIP HISTORY</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 16,
    lineHeight: 24,
  },
  modeContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  modeIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  confidenceText: {
    color: '#666',
    fontSize: 14,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 40,
    flexWrap: 'wrap',
  },
  statItem: {
    alignItems: 'center',
    width: '33%',
    marginBottom: 16,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    color: '#666',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  button: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    flexDirection: 'row',
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#F44336',
  },
  disabledButton: {
    backgroundColor: '#BDBDBD',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  historyButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  historyButtonText: {
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default HomeScreen;