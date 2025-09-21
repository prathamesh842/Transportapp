import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { TripProvider } from './src/context/TripContext';
import { View, StyleSheet, StatusBar, ActivityIndicator, LogBox } from 'react-native';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import TripHistoryScreen from './src/screens/trips/TripHistoryScreen';

// Ignore specific warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'AsyncStorage has been extracted from react-native core',
]);

// Create stack navigator
const Stack = createNativeStackNavigator();

// Main app navigator
const AppNavigator = () => {
  const { user, loading } = useAuth();

  // Show loading indicator while checking auth state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4a90e2" />
      </View>
    );
  }

  // Screen options for authenticated screens
  const screenOptions = {
    headerStyle: {
      backgroundColor: '#fff',
      elevation: 0,
      shadowOpacity: 0,
      borderBottomWidth: 0,
    },
    headerTintColor: '#333',
    headerTitleStyle: {
      fontWeight: '600',
    },
    headerBackTitle: 'Back',
  };

  return (
    <NavigationContainer>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#fff" 
      />
      <Stack.Navigator screenOptions={screenOptions}>
        {user ? (
          // Authenticated user flow
          <>
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen 
              name="TripHistory" 
              component={TripHistoryScreen}
              options={{
                title: 'Trip History',
              }}
            />
          </>
        ) : (
          // Unauthenticated user flow
          <>
            <Stack.Screen 
              name="Login" 
              component={LoginScreen} 
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen 
              name="Register" 
              component={RegisterScreen} 
              options={{
                title: 'Create Account',
                headerBackTitle: 'Back to Login',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// Wrapper component that provides auth and trip contexts
const AppContent = () => {
  return (
    <AuthProvider>
      <TripProvider>
        <AppNavigator />
      </TripProvider>
    </AuthProvider>
  );
};

// Initialize any services when app starts
const initializeApp = async () => {
  // Add any app initialization code here
  // For example: analytics, crash reporting, etc.
};

// Initialize the app
initializeApp().catch(console.error);

// Root app component
const App = () => {
  return <AppContent />;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default App;