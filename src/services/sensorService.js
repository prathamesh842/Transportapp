import { Accelerometer, Gyroscope } from 'expo-sensors';

class SensorService {
  constructor() {
    this.accelerometerData = { x: 0, y: 0, z: 0 };
    this.gyroscopeData = { x: 0, y: 0, z: 0 };
    this.subscriptions = [];
    this.isMonitoring = false;
    this.callback = null;
    this.lastUpdate = 0;
    this.updateInterval = 100; // ms
  }

  // Check if sensors are available
  async isAvailable() {
    const accelerometerAvailable = await Accelerometer.isAvailableAsync();
    const gyroscopeAvailable = await Gyroscope.isAvailableAsync();
    return accelerometerAvailable && gyroscopeAvailable;
  }

  // Start monitoring sensors
  async startMonitoring(callback, interval = this.updateInterval) {
    if (this.isMonitoring) return;
    
    this.callback = callback;
    this.updateInterval = interval;
    
    // Set update interval for sensors
    Accelerometer.setUpdateInterval(this.updateInterval);
    Gyroscope.setUpdateInterval(this.updateInterval);
    
    // Subscribe to sensor updates
    const accelerometerSubscription = Accelerometer.addListener(data => {
      this.accelerometerData = data;
      this.processData();
    });
    
    const gyroscopeSubscription = Gyroscope.addListener(data => {
      this.gyroscopeData = data;
    });
    
    this.subscriptions = [accelerometerSubscription, gyroscopeSubscription];
    this.isMonitoring = true;
    this.lastUpdate = Date.now();
    
    console.log('Sensor monitoring started');
  }

  // Process sensor data
  processData() {
    if (!this.callback) return;
    
    const now = Date.now();
    const deltaTime = now - this.lastUpdate;
    
    if (deltaTime < this.updateInterval) return;
    
    // Calculate magnitude of acceleration
    const { x, y, z } = this.accelerometerData;
    const magnitude = Math.sqrt(x * x + y * y + z * z);
    
    // Create sensor data object
    const sensorData = {
      timestamp: now,
      acceleration: { x, y, z, magnitude },
      gyroscope: { ...this.gyroscopeData },
      deltaTime,
    };
    
    // Call the callback with the processed data
    this.callback(sensorData);
    this.lastUpdate = now;
  }

  // Stop monitoring sensors
  stopMonitoring() {
    if (!this.isMonitoring) return;
    
    // Unsubscribe from all sensors
    this.subscriptions.forEach(subscription => {
      if (subscription && typeof subscription.remove === 'function') {
        subscription.remove();
      }
    });
    
    this.subscriptions = [];
    this.isMonitoring = false;
    this.callback = null;
    
    console.log('Sensor monitoring stopped');
  }

  // Get current sensor data
  getCurrentData() {
    return {
      acceleration: { ...this.accelerometerData },
      gyroscope: { ...this.gyroscopeData },
    };
  }
  
  // Detect activity type based on sensor data
  detectActivity(acceleration, gyroscope) {
    // This is a simplified version - you would typically use a machine learning model here
    const accMagnitude = Math.sqrt(
      acceleration.x * acceleration.x +
      acceleration.y * acceleration.y +
      acceleration.z * acceleration.z
    );
    
    const gyroMagnitude = Math.sqrt(
      (gyroscope?.x || 0) ** 2 +
      (gyroscope?.y || 0) ** 2 +
      (gyroscope?.z || 0) ** 2
    );
    
    // Simple threshold-based activity detection
    if (accMagnitude < 1.1) {
      return { type: 'still', confidence: 0.9 };
    } else if (accMagnitude > 1.5 && gyroMagnitude > 0.5) {
      return { type: 'walking', confidence: 0.8 };
    } else if (accMagnitude > 2.0 && gyroMagnitude > 1.0) {
      return { type: 'running', confidence: 0.85 };
    } else if (gyroMagnitude > 1.5) {
      return { type: 'cycling', confidence: 0.75 };
    } else {
      return { type: 'in_vehicle', confidence: 0.7 };
    }
  }
}

// Export a singleton instance
export default new SensorService();
