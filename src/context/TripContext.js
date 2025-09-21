import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useAuth } from './AuthContext';
import api from '../services/api';

const TripContext = createContext();

export const TripProvider = ({ children }) => {
  const { token } = useAuth();
  const [currentTrip, setCurrentTrip] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tripHistory, setTripHistory] = useState([]);
  const [isTracking, setIsTracking] = useState(false);
  const [tripStats, setTripStats] = useState({
    distance: 0,
    duration: 0,
    speed: 0,
    transportMode: null,
  });

  // Load current trip on mount
  useEffect(() => {
    if (token) {
      loadCurrentTrip();
      loadTripHistory();
    }
  }, [token]);

  const loadCurrentTrip = async () => {
    try {
      const response = await api.get('/trips/v2/current-trip/');
      if (response.data && !response.data.detail) {
        setCurrentTrip(response.data);
        setIsTracking(true);
        startTracking();
      } else {
        setCurrentTrip(null);
        setIsTracking(false);
      }
    } catch (error) {
      console.error('Error loading current trip:', error);
    }
  };

  const loadTripHistory = async () => {
    try {
      const response = await api.get('/trips/v2/trips/');
      setTripHistory(response.data);
    } catch (error) {
      console.error('Error loading trip history:', error);
    }
  };

  const startNewTrip = async () => {
    try {
      setIsLoading(true);
      const response = await api.post('/trips/v2/current-trip/');
      setCurrentTrip(response.data);
      setIsTracking(true);
      startTracking();
      return response.data;
    } catch (error) {
      console.error('Error starting new trip:', error);
      Alert.alert('Error', 'Failed to start a new trip');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const endCurrentTrip = async () => {
    try {
      if (!currentTrip) return;
      
      setIsLoading(true);
      await api.post(`/trips/v2/trips/${currentTrip.id}/end_trip/`);
      
      // Refresh data
      await loadCurrentTrip();
      await loadTripHistory();
      
      return true;
    } catch (error) {
      console.error('Error ending trip:', error);
      Alert.alert('Error', 'Failed to end the current trip');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const addLocation = async (location) => {
    if (!currentTrip || !isTracking) return;
    
    try {
      await api.post(`/trips/v2/trips/${currentTrip.id}/add_location/`, {
        timestamp: location.timestamp,
        latitude: location.latitude,
        longitude: location.longitude,
        altitude: location.altitude,
        accuracy: location.accuracy,
        speed: location.speed,
      });
      
      // Update local state
      updateTripStats(location);
      
    } catch (error) {
      console.error('Error adding location:', error);
    }
  };

  const addSensorData = async (sensorData) => {
    if (!currentTrip || !isTracking) return;
    
    try {
      await api.post(`/trips/v2/trips/${currentTrip.id}/add_sensor_data/`, {
        timestamp: new Date().toISOString(),
        acceleration_x: sensorData.acceleration.x,
        acceleration_y: sensorData.acceleration.y,
        acceleration_z: sensorData.acceleration.z,
        gyro_x: sensorData.gyroscope?.x,
        gyro_y: sensorData.gyroscope?.y,
        gyro_z: sensorData.gyroscope?.z,
      });
    } catch (error) {
      console.error('Error adding sensor data:', error);
    }
  };

  const updateTripStats = (location) => {
    if (!location) return;
    
    setTripStats(prev => ({
      ...prev,
      distance: prev.distance + (location.distance || 0),
      speed: location.speed || 0,
      duration: currentTrip ? 
        (new Date() - new Date(currentTrip.start_time)) / 1000 : 0,
    }));
  };

  const startTracking = () => {
    // This would be connected to your location tracking service
    // For now, it's a placeholder
    console.log('Starting trip tracking...');
  };

  return (
    <TripContext.Provider
      value={{
        currentTrip,
        tripHistory,
        tripStats,
        isLoading,
        isTracking,
        startNewTrip,
        endCurrentTrip,
        addLocation,
        addSensorData,
        loadTripHistory,
      }}
    >
      {children}
    </TripContext.Provider>
  );
};

export const useTrip = () => {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error('useTrip must be used within a TripProvider');
  }
  return context;
};
