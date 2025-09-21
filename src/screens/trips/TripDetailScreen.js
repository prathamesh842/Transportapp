import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator, 
  Dimensions
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { useRoute } from '@react-navigation/native';
import api from '../../services/api';

const { width, height } = Dimensions.get('window');

const TRANSPORT_MODES = {
  'walking': { label: 'Walking', icon: 'directions-walk', color: '#4CAF50' },
  'running': { label: 'Running', icon: 'directions-run', color: '#2196F3' },
  'cycling': { label: 'Cycling', icon: 'directions-bike', color: '#FF9800' },
  'driving': { label: 'Driving', color: '#F44336', icon: 'directions-car' },
  'bus': { label: 'Bus', color: '#673AB7', icon: 'directions-bus' },
  'train': { label: 'Train', color: '#3F51B5', icon: 'train' },
  'unknown': { label: 'Unknown', color: '#9E9E9E', icon: 'help-outline' },
};

const TripDetailScreen = () => {
  const route = useRoute();
  const { tripId } = route.params;
  
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTripDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/trips/v2/trips/${tripId}/`);
        setTrip(response.data);
        
      } catch (err) {
        console.error('Error fetching trip details:', err);
        setError('Failed to load trip details');
      } finally {
        setLoading(false);
      }
    };

    fetchTripDetails();
  }, [tripId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialIcons name="error-outline" size={48} color="#F44336" />
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No trip data available</Text>
      </View>
    );
  }

  const mode = trip.transport_mode || 'unknown';
  const modeInfo = TRANSPORT_MODES[mode] || TRANSPORT_MODES.unknown;
  const startTime = format(parseISO(trip.start_time), 'MMM d, yyyy - h:mm a');
  const endTime = trip.end_time ? format(parseISO(trip.end_time), 'MMM d, yyyy - h:mm a') : 'In Progress';
  const duration = trip.duration_seconds ? formatDuration(trip.duration_seconds) : '--';
  const distance = trip.distance_meters ? formatDistance(trip.distance_meters) : '--';
  const avgSpeed = trip.average_speed ? `${(trip.average_speed * 3.6).toFixed(1)} km/h` : '--';
  const co2Saved = trip.co2_saved_kg ? `${trip.co2_saved_kg.toFixed(2)} kg` : '--';
  const caloriesBurned = trip.calories_burned ? trip.calories_burned.toFixed(0) : '--';

  return (
    <ScrollView style={styles.container}>

      {/* Trip Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.modeContainer}>
          <View style={[styles.modeIcon, { backgroundColor: `${modeInfo.color}20` }]}>
            <MaterialIcons name={modeInfo.icon} size={32} color={modeInfo.color} />
          </View>
          <View>
            <Text style={styles.modeLabel}>{modeInfo.label} Trip</Text>
            <Text style={styles.tripDate}>{startTime}</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{distance}</Text>
            <Text style={styles.statLabel}>DISTANCE</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{duration}</Text>
            <Text style={styles.statLabel}>DURATION</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{avgSpeed}</Text>
            <Text style={styles.statLabel}>AVG SPEED</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{co2Saved}</Text>
            <Text style={styles.statLabel}>CO₂ SAVED</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{caloriesBurned}</Text>
            <Text style={styles.statLabel}>CALORIES</Text>
          </View>
        </View>
      </View>

      {/* Trip Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.sectionTitle}>Trip Details</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Start Time:</Text>
          <Text style={styles.detailValue}>{startTime}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>End Time:</Text>
          <Text style={styles.detailValue}>{endTime}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Transport Mode:</Text>
          <View style={styles.modeBadge}>
            <MaterialIcons 
              name={modeInfo.icon} 
              size={16} 
              color={modeInfo.color} 
              style={styles.modeBadgeIcon}
            />
            <Text style={[styles.modeBadgeText, { color: modeInfo.color }]}>
              {modeInfo.label}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  mapContainer: {
    height: 250,
    backgroundColor: '#e0e0e0',
    overflow: 'hidden',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  mapPlaceholderText: {
    marginTop: 8,
    color: '#999',
    fontSize: 14,
  },
  summaryContainer: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    elevation: 2,
  },
  modeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modeLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  tripDate: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 16,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  detailsContainer: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  modeBadgeIcon: {
    marginRight: 4,
  },
  modeBadgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
});

// Helper functions
function formatDuration(seconds) {
  if (!seconds) return '--';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
}

function formatDistance(meters) {
  if (!meters) return '--';
  
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  } else {
    return `${(meters / 1000).toFixed(1)} km`;
  }
}

export default TripDetailScreen;
