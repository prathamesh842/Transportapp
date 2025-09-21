import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Card, SearchBar } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const TravelLogScreen = () => {
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [trips] = useState([
    { 
      id: 1, 
      date: '2023-09-15', 
      mode: 'walking', 
      distance: '2.5 km', 
      duration: '30 min', 
      co2: '0.2 kg',
      startLocation: 'Home',
      endLocation: 'Central Park'
    },
    { 
      id: 2, 
      date: '2023-09-14', 
      mode: 'bus', 
      distance: '5.3 km', 
      duration: '20 min', 
      co2: '0.8 kg',
      startLocation: 'Office',
      endLocation: 'Home'
    },
  ]);

  const filteredTrips = search === '' ? trips : trips.filter(trip => 
    trip.startLocation.toLowerCase().includes(search.toLowerCase()) ||
    trip.endLocation.toLowerCase().includes(search.toLowerCase())
  );

  const updateSearch = (text) => {
    setSearch(text);
  };

  const renderTripItem = ({ item }) => (
    <TouchableOpacity onPress={() => navigation.navigate('TripDetail', { trip: item })}>
      <Card containerStyle={styles.tripCard}>
        <View style={styles.tripHeader}>
          <View style={styles.tripIconContainer}>
            <Ionicons 
              name={getModeIcon(item.mode)} 
              size={24} 
              color="#fff" 
            />
          </View>
          <View style={styles.tripInfo}>
            <Text style={styles.tripTitle}>
              {item.startLocation} → {item.endLocation}
            </Text>
            <Text style={styles.tripSubtitle}>
              {item.date} • {item.distance} • {item.duration}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </View>
        <View style={styles.tripFooter}>
          <View style={styles.co2Badge}>
            <Text style={styles.co2Text}>Saved {item.co2} CO₂</Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  const getModeIcon = (mode) => {
    switch(mode) {
      case 'walking': return 'walk';
      case 'cycling': return 'bicycle';
      case 'bus': return 'bus';
      case 'train': return 'train';
      case 'car': return 'car-sport';
      default: return 'navigate';
    }
  };

  const getModeColor = (mode) => {
    switch(mode) {
      case 'walking': return '#3498db';
      case 'cycling': return '#2ecc71';
      case 'bus': return '#e74c3c';
      case 'train': return '#9b59b6';
      case 'car': return '#f39c12';
      default: return '#95a5a6';
    }
  };

  return (
    <View style={styles.container}>
      <SearchBar
        placeholder="Search trips..."
        onChangeText={updateSearch}
        value={search}
        containerStyle={styles.searchBarContainer}
        inputContainerStyle={styles.searchBarInput}
        lightTheme
        round
      />
      
      <FlatList
        data={filteredTrips}
        renderItem={renderTripItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchBarContainer: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    borderTopWidth: 0,
    padding: 10,
  },
  searchBarInput: {
    backgroundColor: '#fff',
  },
  listContent: {
    padding: 10,
  },
  tripCard: {
    borderRadius: 10,
    marginBottom: 10,
    padding: 15,
    borderWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tripIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  tripInfo: {
    flex: 1,
  },
  tripTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 3,
  },
  tripSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  tripFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  co2Badge: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  co2Text: {
    color: '#2e7d32',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default TravelLogScreen;