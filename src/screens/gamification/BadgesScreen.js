import React from 'react';
import { View, Text, StyleSheet, FlatList, Image } from 'react-native';
import { Card } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';

const badges = [
  {
    id: '1',
    name: 'Eco Hero',
    description: 'Complete 10 trips using sustainable transport',
    icon: 'leaf',
    progress: 0.7,
    earned: false,
    color: '#2ecc71',
  },
  {
    id: '2',
    name: 'Early Bird',
    description: 'Complete 5 trips before 8 AM',
    icon: 'sunny',
    progress: 0.3,
    earned: false,
    color: '#f39c12',
  },
  {
    id: '3',
    name: 'Weekend Warrior',
    description: 'Complete 5 trips on weekends',
    icon: 'calendar',
    progress: 0.5,
    earned: false,
    color: '#9b59b6',
  },
  {
    id: '4',
    name: 'Marathon Walker',
    description: 'Walk more than 50 km',
    icon: 'walk',
    progress: 1,
    earned: true,
    color: '#3498db',
  },
];

const BadgesScreen = () => {
  const renderBadge = ({ item }) => (
    <Card containerStyle={styles.badgeCard}>
      <View style={styles.badgeContent}>
        <View style={[styles.badgeIcon, { backgroundColor: item.color }]}>
          <Ionicons name={item.icon} size={24} color="#fff" />
        </View>
        <View style={styles.badgeInfo}>
          <Text style={styles.badgeName}>{item.name}</Text>
          <Text style={styles.badgeDescription}>{item.description}</Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  width: `${item.progress * 100}%`,
                  backgroundColor: item.earned ? item.color : '#ddd',
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {item.earned ? 'Earned!' : `${Math.round(item.progress * 100)}% complete`}
          </Text>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={badges}
        renderItem={renderBadge}
        keyExtractor={item => item.id}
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
  listContent: {
    padding: 10,
  },
  badgeCard: {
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
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  badgeInfo: {
    flex: 1,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  badgeDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 3,
    marginBottom: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
});

export default BadgesScreen;