import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTrip } from '../../context/TripContext';
import { format, parseISO } from 'date-fns';

const TripHistory = () => {
  const navigation = useNavigation();
  const { tripHistory, loadTripHistory } = useTrip();
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Load trip history on component mount
  useEffect(() => {
    loadTrips();
  }, []);

  // Load trips from the API
  const loadTrips = async () => {
    try {
      setIsLoading(true);
      await loadTripHistory();
    } catch (error) {
      console.error('Error loading trips:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Handle pull-to-refresh
  const handleRefresh = () => {
    setRefreshing(true);
    loadTrips();
  };

  // Format date to a readable string
  const formatDate = (dateString) => {
    try {
      const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
      return format(date, 'MMM d, yyyy h:mm a');
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Unknown date';
    }
  };

  // Format duration in seconds to HH:MM:SS
  const formatDuration = (seconds) => {
    if (!seconds) return '00:00';
    
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    
    if (h > 0) {
      return `${h}h ${m}m`;
    } else {
      return `${m}m ${s}s`;
    }
  };

  // Format distance in meters to km or m
  const formatDistance = (meters) => {
    if (!meters) return '0 m';
    
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    } else {
      return `${Math.round(meters)} m`;
    }
  };

  // Get icon and color based on transport mode
  const getTransportInfo = (mode) => {
    switch (mode?.toLowerCase()) {
      case 'walking':
        return { icon: 'directions-walk', color: '#4CAF50' };
      case 'cycling':
        return { icon: 'directions-bike', color: '#2196F3' };
      case 'driving':
        return { icon: 'directions-car', color: '#9C27B0' };
      case 'train':
        return { icon: 'train', color: '#FF9800' };
      case 'bus':
        return { icon: 'directions-bus', color: '#673AB7' };
      case 'running':
        return { icon: 'directions-run', color: '#F44336' };
      default:
        return { icon: 'help-outline', color: '#9E9E9E' };
    }
  };

  // Render a single trip item
  const renderTripItem = ({ item }) => {
    const transportInfo = getTransportInfo(item.transport_mode);
    const startDate = formatDate(item.start_time);
    const duration = formatDuration(item.duration);
    const distance = formatDistance(item.distance);
    
    return (
      <TouchableOpacity 
        style={styles.tripItem}
        onPress={() => navigation.navigate('TripDetail', { tripId: item.id })}
      >
        <View style={styles.tripHeader}>
          <View style={[styles.transportIcon, { backgroundColor: `${transportInfo.color}20` }]}>
            <MaterialIcons name={transportInfo.icon} size={24} color={transportInfo.color} />
          </View>
          <View style={styles.tripInfo}>
            <Text style={styles.tripDate}>{startDate}</Text>
            <Text style={styles.tripTransport}>
              {item.transport_mode ? item.transport_mode.replace(/^\w/, c => c.toUpperCase()) : 'Unknown'}
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#9E9E9E" />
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
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {item.confidence ? `${Math.round(item.confidence * 100)}%` : 'N/A'}
            </Text>
            <Text style={styles.statLabel}>CONFIDENCE</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Render empty state
  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.emptyText}>Loading your trips...</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.emptyContainer}>
        <MaterialIcons name="history" size={64} color="#E0E0E0" />
        <Text style={styles.emptyText}>No trips recorded yet</Text>
        <Text style={styles.emptySubtext}>Start a new trip to see it here</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={tripHistory}
        renderItem={renderTripItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#007AFF']}
            tintColor="#007AFF"
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  tripItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  transportIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tripInfo: {
    flex: 1,
  },
  tripDate: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 2,
  },
  tripTransport: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  tripStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
    paddingTop: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#9E9E9E',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#BDBDBD',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default TripHistory;
