import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

// Screens
import HomeScreen from '../screens/main/HomeScreen';
import TravelLogScreen from '../screens/main/TravelLogScreen';
import BadgesScreen from '../screens/gamification/BadgesScreen';
import LeaderboardScreen from '../screens/gamification/LeaderboardScreen';
import RewardsScreen from '../screens/gamification/RewardsScreen';
import TripDetailScreen from '../screens/trips/TripDetailScreen';
import TripHistoryScreen from '../screens/trips/TripHistoryScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ConnectionTestScreen from '../screens/test/ConnectionTestScreen';

// Context
import { useAuth } from '../context/AuthContext';

// Theme
import { THEME } from '../config/config';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;

        if (route.name === 'Home') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Travel Log') {
          iconName = focused ? 'map' : 'map-outline';
        } else if (route.name === 'Gamification') {
          iconName = focused ? 'trophy' : 'trophy-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'person' : 'person-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#3498db',
      tabBarInactiveTintColor: 'gray',
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Travel Log" component={TravelLogScreen} />
    <Tab.Screen 
      name="Gamification" 
      component={GamificationStack} 
      options={{ headerShown: false }}
    />
  </Tab.Navigator>
);

const GamificationStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="GamificationHome" 
      component={GamificationTabs} 
      options={{ headerShown: false }}
    />
    <Stack.Screen name="Badges" component={BadgesScreen} />
    <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
    <Stack.Screen name="Rewards" component={RewardsScreen} />
  </Stack.Navigator>
);

const GamificationTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        
        if (route.name === 'Badges') {
          iconName = focused ? 'ribbon' : 'ribbon-outline';
        } else if (route.name === 'Leaderboard') {
          iconName = focused ? 'podium' : 'podium-outline';
        } else if (route.name === 'Rewards') {
          iconName = focused ? 'gift' : 'gift-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#3498db',
      tabBarInactiveTintColor: 'gray',
    })}
  >
    <Tab.Screen name="Badges" component={BadgesScreen} />
    <Tab.Screen name="Leaderboard" component={LeaderboardScreen} />
    <Tab.Screen name="Rewards" component={RewardsScreen} />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const [isFirstLaunch, setIsFirstLaunch] = React.useState(false); // Set to false for testing
  const { isAuthenticated, loading } = useAuth();

  // Show a loading screen while checking auth state
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={THEME.colors.primary} />
      </View>
    );
  }

  // In development, show the connection test screen first
  if (__DEV__) {
    return (
      <Stack.Navigator>
        {!isAuthenticated ? (
          // Auth screens
          <>
            <Stack.Screen 
              name="Login" 
              component={LoginScreen} 
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Register" 
              component={RegisterScreen} 
              options={{ headerShown: false }}
            />
          </>
        ) : (
          // Main app screens
          <>
            <Stack.Screen 
              name="Main" 
              component={MainTabs} 
              options={{ headerShown: false }} 
            />
            <Stack.Screen 
              name="TripDetail" 
              component={TripDetailScreen} 
              options={{ title: 'Trip Details' }} 
            />
          </>
        )}
      </Stack.Navigator>
    );
  }

  // In production, show the normal flow
  if (isFirstLaunch) {
    return (
      <Stack.Navigator>
        <Stack.Screen 
          name="Onboarding" 
          component={OnboardingScreen} 
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator>
      {!isAuthenticated ? (
        // Auth screens
        <>
          <Stack.Screen 
            name="Login" 
            component={LoginScreen} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Register" 
            component={RegisterScreen} 
            options={{ headerShown: false }}
          />
        </>
      ) : (
        // Main app screens
        <>
          <Stack.Screen 
            name="Main" 
            component={MainTabs} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="TripHistory" 
            component={TripHistoryScreen} 
            options={{ title: 'Trip History' }} 
          />
          <Stack.Screen 
            name="TripDetail" 
            component={TripDetailScreen} 
            options={{ title: 'Trip Details' }} 
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;