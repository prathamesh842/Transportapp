import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import * as Permissions from 'expo-permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const OnboardingScreen = () => {
  const navigation = useNavigation();

  const requestPermissions = async () => {
    try {
      // Request location permission
      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
      
      // Request activity recognition permission
      const { status: activityStatus } = await Permissions.askAsync(
        Permissions.ACTIVITY_RECOGNITION
      );

      if (locationStatus === 'granted' && activityStatus === 'granted') {
        await AsyncStorage.setItem('hasLaunched', 'true');
        navigation.replace('Login');
      } else {
        // Handle the case where permissions are not granted
        Alert.alert(
          'Permissions required',
          'This app needs location and activity permissions to track your trips accurately.',
          [{ text: 'OK', onPress: () => requestPermissions() }]
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('../../../assets/images/onboarding.png')}
          style={styles.image}
          resizeMode="contain"
        />
        <Text style={styles.title}>Welcome to Travel Tracker</Text>
        <Text style={styles.subtitle}>
          Track your trips, earn rewards, and reduce your carbon footprint
        </Text>
        
        <View style={styles.features}>
          <View style={styles.featureItem}>
            <Ionicons name="location" size={24} color="#3498db" style={styles.featureIcon} />
            <Text style={styles.featureText}>Automatic trip detection</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="trophy" size={24} color="#3498db" style={styles.featureIcon} />
            <Text style={styles.featureText}>Earn rewards for green travel</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="leaf" size={24} color="#3498db" style={styles.featureIcon} />
            <Text style={styles.featureText}>Reduce your carbon footprint</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.getStartedButton}
          onPress={requestPermissions}
        >
          <Text style={styles.getStartedText}>Get Started</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" style={styles.buttonIcon} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginText}>I already have an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: width * 0.8,
    height: height * 0.3,
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#2c3e50',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 24,
    marginBottom: 30,
  },
  features: {
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  featureIcon: {
    marginRight: 15,
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 10,
  },
  featureText: {
    fontSize: 15,
    color: '#2c3e50',
    flex: 1,
  },
  buttonContainer: {
    width: '100%',
    paddingBottom: 30,
  },
  getStartedButton: {
    backgroundColor: '#3498db',
    padding: 18,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  getStartedText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonIcon: {
    marginLeft: 10,
  },
  loginButton: {
    padding: 15,
  },
  loginText: {
    color: '#3498db',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default OnboardingScreen;
