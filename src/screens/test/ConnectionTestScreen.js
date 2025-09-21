import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button } from 'react-native';
import axios from 'axios';
import Constants from 'expo-constants';
import { useNavigation } from '@react-navigation/native';

const ConnectionTestScreen = () => {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const navigation = useNavigation();

  const testBackendConnection = async () => {
    try {
      setLoading(true);
      setError(null);
      // Get the API URL from environment config
      const apiUrl = Constants.expoConfig.extra.API_BASE_URL || 'http://localhost:8000';
      const response = await axios.get(`${apiUrl}/api/health/`);
      setResult(response.data);
    } catch (err) {
      setError(err.message);
      console.error('Backend connection error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testBackendConnection();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connection Test</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Backend Status:</Text>
        {loading ? (
          <ActivityIndicator size="large" color="#3498db" />
        ) : error ? (
          <Text style={[styles.status, styles.error]}>❌ Error: {error}</Text>
        ) : (
          <View>
            <Text style={styles.status}>✅ Connected to Backend</Text>
            <Text style={styles.detail}>Service: {result?.service}</Text>
            <Text style={styles.detail}>Version: {result?.version}</Text>
            <Text style={styles.detail}>Database: {result?.database}</Text>
          </View>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <Button 
          title="Test Again" 
          onPress={testBackendConnection}
          color="#3498db"
        />
        <View style={styles.spacer} />
        <Button 
          title="Go to App" 
          onPress={() => navigation.navigate('Home')}
          color="#2ecc71"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#2c3e50',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#2c3e50',
  },
  status: {
    fontSize: 16,
    marginBottom: 5,
    color: '#27ae60',
  },
  error: {
    color: '#e74c3c',
  },
  detail: {
    fontSize: 14,
    color: '#7f8c8d',
    marginLeft: 10,
    marginTop: 5,
  },
  buttonContainer: {
    marginTop: 20,
  },
  spacer: {
    height: 10,
  },
});

export default ConnectionTestScreen;
