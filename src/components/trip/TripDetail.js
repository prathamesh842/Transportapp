import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator,
  Dimensions,
  TouchableOpacity
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { useTrip } from '../../context/TripContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TripDetail = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { tripId } = route.params;
  const { getTripDetails } = useTrip();
  
  const [trip, setTrip] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load trip details
  useEffect(() => {
    const loadTrip = async () => {
      try {
        setIsLoading(true);
        const tripData = await getTripDetails(tripId);
        setTrip(tripData);
        
        
      } catch (error) {
        console.error('Error loading trip details:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadTrip();
  }, [tripId]);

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
    if (!seconds) return '00:00:00';
    
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    
    return [
      h.toString().padStart(2, '0'),
      m.toString().padStart(2, '0'),
      s.toString().padStart(2, '0')
    ].join(':');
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

  // Format speed in m/s to km/h
  const formatSpeed = (speedMps) => {
    if (!speedMps) return '0 km/h';
    return `${(speedMps * 3.6).toFixed(1)} km/h`;
  };

  // Get transport mode icon and color
  const getTransportInfo = (mode) => {
    switch (mode?.toLowerCase()) {
      case 'walking':
        return { icon: 'directions-walk', color: '#4CAF50', name: 'Walking' };
      case 'cycling':
        return { icon: 'directions-bike', color: '#2196F3', name: 'Cycling' };
      case 'driving':
        return { icon: 'directions-car', color: '#9C27B0', name: 'Driving' };
      case 'train':
        return { icon: 'train', color: '#FF9800', name: 'Train' };
      case 'bus':
        return { icon: 'directions-bus', color: '#673AB7', name: 'Bus' };
      case 'running':
        return { icon: 'directions-run', color: '#F44336', name: 'Running' };
      default:
        return { icon: 'help-outline', color: '#9E9E9E', name: 'Unknown' };
    }
  };


  // Render loading state
  if (isLoading || !trip) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading trip details...</Text>
      </View>
    );
  }

  const transportInfo = getTransportInfo(trip.transport_mode);
  const startTime = formatDate(trip.start_time);
  const endTime = trip.end_time ? formatDate(trip.end_time) : 'In Progress';
  const duration = formatDuration(trip.duration);
  const distance = formatDistance(trip.distance);
  const avgSpeed = trip.duration > 0 ? trip.distance / trip.duration : 0;
  
  // Prepare coordinates for the polyline
  const coordinates = (trip.location_data || [])
    .filter(loc => loc.latitude && loc.longitude)
    .map(loc => ({
      latitude: loc.latitude,
      longitude: loc.longitude,
    }));
  
  return (
    <ScrollView style={styles.container}>
      
      {/* Trip Summary */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="info" size={20} color="#007AFF" />
          <Text style={styles.sectionTitle}>Trip Summary</Text>
        </View>
        
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Transport Mode</Text>
            <View style={styles.transportBadge}>
              <MaterialIcons 
                name={transportInfo.icon} 
                size={16} 
                color="white" 
                style={styles.transportIcon} 
              />
              <Text style={styles.transportText}>{transportInfo.name}</Text>
            </View>
          </View>
          
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Distance</Text>
            <Text style={styles.summaryValue}>{distance}</Text>
          </View>
          
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Duration</Text>
            <Text style={styles.summaryValue}>{duration}</Text>
          </View>
          
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Avg. Speed</Text>
            <Text style={styles.summaryValue}>{formatSpeed(avgSpeed)}</Text>
          </View>
        </View>
      </View>
      
      {/* Trip Details */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="schedule" size={20} color="#007AFF" />
          <Text style={styles.sectionTitle}>Trip Details</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Start Time</Text>
          <Text style={styles.detailValue}>{startTime}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>End Time</Text>
          <Text style={styles.detailValue}>{endTime}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Confidence</Text>
          <Text style={styles.detailValue}>
            {trip.confidence ? `${Math.round(trip.confidence * 100)}%` : 'N/A'}
          </Text>
        </View>
      </View>
      
      {/* Start and End Locations */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="location-on" size={20} color="#007AFF" />
          <Text style={styles.sectionTitle}>Locations</Text>
        </View>
        
        <View style={styles.locationItem}>
          <View style={[styles.locationDot, { backgroundColor: '#4CAF50' }]} />
          <View style={styles.locationTextContainer}>
            <Text style={styles.locationTitle}>Start Location</Text>
            <Text style={styles.locationAddress}>
              {trip.start_location_lat && trip.start_location_lng 
                ? `${trip.start_location_lat.toFixed(6)}, ${trip.start_location_lng.toFixed(6)}`
                : 'Unknown'}
            </Text>
          </View>
        </View>
        
        <View style={styles.locationItem}>
          <View style={[styles.locationDot, { backgroundColor: '#F44336' }]} />
          <View style={styles.locationTextContainer}>
            <Text style={styles.locationTitle}>End Location</Text>
            <Text style={styles.locationAddress}>
              {trip.end_location_lat && trip.end_location_lng 
                ? `${trip.end_location_lat.toFixed(6)}, ${trip.end_location_lng.toFixed(6)}`
                : 'Unknown'}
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
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#757575',
  },
  mapContainer: {
    height: 250,
    backgroundColor: '#E0E0E0',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
  },
  mapButtonText: {
    marginLeft: 6,
    color: '#007AFF',
    fontWeight: '500',
    fontSize: 14,
  },
  marker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginLeft: 8,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  summaryItem: {
    width: '50%',
    padding: 8,
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
  },
  transportBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  transportIcon: {
    marginRight: 4,
  },
  transportText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '500',
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  detailLabel: {
    fontSize: 14,
    color: '#757575',
  },
  detailValue: {
    fontSize: 14,
    color: '#212121',
    fontWeight: '500',
  },
  locationItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
    marginRight: 12,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 14,
    color: '#212121',
    fontWeight: '500',
    marginBottom: 2,
  },
  locationAddress: {
    fontSize: 13,
    color: '#757575',
  },
});

export default TripDetail;
