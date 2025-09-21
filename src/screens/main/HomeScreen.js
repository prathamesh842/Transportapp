import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from 'react-native-elements';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

const HomeScreen = () => {
  const navigation = useNavigation();
  const [travelScore] = useState(850);
  const [recentTrips] = useState([
    { id: 1, mode: 'walking', distance: '2.5 km', time: '30 min', co2: '0.2 kg' },
    { id: 2, mode: 'bus', distance: '5.3 km', time: '20 min', co2: '0.8 kg' },
  ]);

  const renderTripCard = (trip) => (
    <TouchableOpacity 
      key={trip.id}
      onPress={() => navigation.navigate('TripDetail', { trip })}
    >
      <Card containerStyle={styles.tripCard}>
        <View style={styles.tripHeader}>
          <Ionicons 
            name={getModeIcon(trip.mode)} 
            size={24} 
            color="#3498db" 
          />
          <Text style={styles.tripMode}>{formatMode(trip.mode)}</Text>
          <Text style={styles.tripDistance}>{trip.distance}</Text>
        </View>
        <View style={styles.tripFooter}>
          <Text style={styles.tripTime}>{trip.time}</Text>
          <Text style={styles.tripCO2}>Saved {trip.co2} CO₂</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );

  const getModeIcon = (mode) => {
    switch(mode) {
      case 'walking': return 'walk-outline';
      case 'cycling': return 'bicycle-outline';
      case 'bus': return 'bus-outline';
      case 'train': return 'train-outline';
      case 'car': return 'car-sport-outline';
      default: return 'navigate-outline';
    }
  };

  const formatMode = (mode) => {
    return mode.charAt(0).toUpperCase() + mode.slice(1);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Travel Score Card */}
      <Card containerStyle={styles.scoreCard}>
        <Text style={styles.scoreLabel}>Your Travel Score</Text>
        <Text style={styles.score}>{travelScore}</Text>
        <View style={styles.scoreProgress} />
        <Text style={styles.scoreSubtitle}>Keep going! You're in the top 20%</Text>
      </Card>

      {/* Quick Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="add-circle" size={24} color="#fff" />
          <Text style={styles.actionText}>Start Trip</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: '#2ecc71' }]}
          onPress={() => navigation.navigate('Travel Log')}
        >
          <Ionicons name="list" size={24} color="#fff" />
          <Text style={styles.actionText}>View Log</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Trips */}
      <Text style={styles.sectionTitle}>Recent Trips</Text>
      {recentTrips.map(renderTripCard)}

      {/* Badges Preview */}
      <View style={styles.badgesContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Badges</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Gamification', { screen: 'Badges' })}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[1, 2, 3].map((item) => (
            <View key={item} style={styles.badgeItem}>
              <View style={styles.badgeIcon} />
              <Text style={styles.badgeName}>Eco Hero</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
  },
  scoreCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  score: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  scoreProgress: {
    height: 8,
    backgroundColor: '#ecf0f1',
    borderRadius: 4,
    marginVertical: 15,
  },
  scoreSubtitle: {
    color: '#3498db',
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    flex: 1,
    marginHorizontal: 5,
  },
  actionText: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 15,
  },
  tripCard: {
    borderRadius: 10,
    marginBottom: 10,
    padding: 15,
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tripMode: {
    marginLeft: 10,
    flex: 1,
    fontWeight: '600',
  },
  tripDistance: {
    color: '#666',
  },
  tripFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  tripTime: {
    color: '#666',
  },
  tripCO2: {
    color: '#2ecc71',
    fontWeight: '600',
  },
  badgesContainer: {
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAll: {
    color: '#3498db',
  },
  badgeItem: {
    alignItems: 'center',
    marginRight: 20,
  },
  badgeIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ddd',
    marginBottom: 5,
  },
  badgeName: {
    fontSize: 12,
    color: '#666',
  },
});

export default HomeScreen;