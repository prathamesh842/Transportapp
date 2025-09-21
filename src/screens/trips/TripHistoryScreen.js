import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  SafeAreaView,
  Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTrip } from '../../context/TripContext';
import { format, parseISO } from 'date-fns';

const TRANSPORT_MODES = {
  'walking': { label: 'Walking', icon: 'directions-walk', color: '#4CAF50' },
  'running': { label: 'Running', icon: 'directions-run', color: '#2196F3' },
  'cycling': { label: 'Cycling', icon: 'directions-bike', color: '#FF9800' },
  'driving': { label: 'Driving', color: '#F44336', icon: 'directions-car' },
  'bus': { label: 'Bus', color: '#673AB7', icon: 'directions-bus' },
  'train': { label: 'Train', color: '#3F51B5', icon: 'train' },
  'unknown': { label: 'Unknown', color: '#9E9E9E', icon: 'help-outline' },
};

// Helper function to format duration
const formatDuration = (seconds) => {
  if (!seconds) return '--:--';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  return [h, m, s]
    .map(v => v.toString().padStart(2, '0'))
    .filter((v, i) => v !== '00' || i > 0) // Skip hours if zero
    .join(':');
};

// Helper function to format distance
const formatDistance = (meters) => {
  if (!meters) return '--';
  return meters >= 1000 
    ? `${(meters / 1000).toFixed(1)} km` 
    : `${Math.round(meters)} m`;
};

const TripHistoryScreen = ({ navigation, route }) => {
  // Add focus effect to handle screen focus
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Refresh data when screen comes into focus
      loadTripHistory();
    });
    return unsubscribe;
  }, [navigation]);
  const { tripHistory, isLoading, error, loadTripHistory } = useTrip();
  
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      await loadTripHistory();
    } catch (err) {
      Alert.alert('Error', 'Failed to load trip history. Please try again.');
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const renderTripItem = ({ item }) => {
    const mode = item.transport_mode || 'unknown';
    const modeInfo = TRANSPORT_MODES[mode] || TRANSPORT_MODES.unknown;
    const startTime = format(parseISO(item.start_time), 'MMM d, yyyy - h:mm a');
    const duration = item.duration_seconds ? formatDuration(item.duration_seconds) : '--';
    const distance = item.distance_meters ? formatDistance(item.distance_meters) : '--';

    return (
      <TouchableOpacity 
        style={styles.tripItem}
        onPress={() => navigation.navigate('TripDetail', { tripId: item.id })}
      >
        <View style={styles.tripHeader}>
          <View style={[styles.modeIcon, { backgroundColor: `${modeInfo.color}20` }]}>
            <MaterialIcons name={modeInfo.icon} size={24} color={modeInfo.color} />
          </View>
          <Text style={styles.tripTitle}>{modeInfo.label} Trip</Text>
          <Text style={styles.tripDate}>{startTime}</Text>
        </View>
        
        <View style={styles.tripStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{distance}</Text>
            <Text style={styles.statLabel}>DISTANCE</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{duration}</Text>
            <Text style={styles.statLabel}>DURATION</Text>
          </View>
        </View>
        
        <MaterialIcons name="chevron-right" size={24} color="#ccc" />
      </TouchableOpacity>
    );
  };

  if (isLoading && tripHistory.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <MaterialIcons name="error-outline" size={48} color="#F44336" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={loadData}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (tripHistory.length === 0) {
    return (
      <View style={styles.centered}>
        <MaterialIcons name="history" size={48} color="#9E9E9E" />
        <Text style={styles.emptyText}>No trip history yet</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={onRefresh}
        >
          <MaterialIcons name="refresh" size={20} color="#2196F3" />
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={tripHistory}
        renderItem={renderTripItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    marginVertical: 16,
    fontSize: 16,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 4,
    marginTop: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    padding: 8,
  },
  refreshButtonText: {
    color: '#2196F3',
    marginLeft: 8,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  tripItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  tripHeader: {
    flex: 1,
  },
  modeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  tripTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  tripDate: {
    fontSize: 12,
    color: '#888',
  },
  tripStats: {
    flexDirection: 'row',
    marginRight: 16,
  },
  statItem: {
    alignItems: 'center',
    marginHorizontal: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statLabel: {
    fontSize: 10,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default TripHistoryScreen;
