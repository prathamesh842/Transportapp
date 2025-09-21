import api from './api';

const TRIPS_API_BASE = '/trips/v2';

export const TripService = {
  // Get current active trip
  getCurrentTrip: async () => {
    try {
      const response = await api.get(`${TRIPS_API_BASE}/current-trip/`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null; // No active trip
      }
      throw error;
    }
  },

  // Start a new trip
  startTrip: async (startLocation) => {
    const payload = {
      start_location_lat: startLocation?.latitude || 0,
      start_location_lng: startLocation?.longitude || 0,
    };
    const response = await api.post(`${TRIPS_API_BASE}/current-trip/`, payload);
    return response.data;
  },

  // End the current trip
  endTrip: async (tripId) => {
    const response = await api.post(`${TRIPS_API_BASE}/trips/${tripId}/end_trip/`);
    return response.data;
  },

  // Add location data to a trip
  addLocation: async (tripId, location) => {
    const payload = {
      timestamp: location.timestamp || new Date().toISOString(),
      latitude: location.latitude,
      longitude: location.longitude,
      altitude: location.altitude,
      accuracy: location.accuracy,
      speed: location.speed,
    };
    const response = await api.post(
      `${TRIPS_API_BASE}/trips/${tripId}/add_location/`,
      payload
    );
    return response.data;
  },

  // Add sensor data to a trip
  addSensorData: async (tripId, sensorData) => {
    const payload = {
      timestamp: sensorData.timestamp || new Date().toISOString(),
      acceleration_x: sensorData.accelerationX,
      acceleration_y: sensorData.accelerationY,
      acceleration_z: sensorData.accelerationZ,
      gyro_x: sensorData.gyroX,
      gyro_y: sensorData.gyroY,
      gyro_z: sensorData.gyroZ,
    };
    const response = await api.post(
      `${TRIPS_API_BASE}/trips/${tripId}/add_sensor_data/`,
      payload
    );
    return response.data;
  },

  // Get trip history
  getTripHistory: async (params = {}) => {
    const response = await api.get(`${TRIPS_API_BASE}/trips/`, { params });
    return response.data;
  },

  // Get trip details
  getTripDetails: async (tripId) => {
    const response = await api.get(`${TRIPS_API_BASE}/trips/${tripId}/`);
    return response.data;
  },

  // Get trip statistics
  getTripStatistics: async () => {
    const response = await api.get(`${TRIPS_API_BASE}/statistics/`);
    return response.data;
  },

  // Predict transport mode from sensor data
  predictTransportMode: async (sensorData) => {
    const response = await api.post('/predict/travel-mode/', sensorData);
    return response.data;
  },
};
