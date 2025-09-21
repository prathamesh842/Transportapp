import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Card } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';

const leaderboardData = [
  { id: '1', name: 'Alex Johnson', score: 1250, avatar: 'A', rank: 1 },
  { id: '2', name: 'Maria Garcia', score: 1180, avatar: 'M', rank: 2 },
  { id: '3', name: 'You', score: 980, avatar: 'Y', rank: 3, isCurrentUser: true },
  { id: '4', name: 'John Smith', score: 875, avatar: 'J', rank: 4 },
  { id: '5', name: 'Emma Wilson', score: 760, avatar: 'E', rank: 5 },
  { id: '6', name: 'David Kim', score: 720, avatar: 'D', rank: 6 },
  { id: '7', name: 'Sarah Lee', score: 690, avatar: 'S', rank: 7 },
];

const LeaderboardScreen = () => {
  const renderItem = ({ item, index }) => (
    <Card containerStyle={[
      styles.leaderboardItem,
      item.isCurrentUser && styles.currentUserItem
    ]}>
      <View style={styles.rankContainer}>
        {item.rank <= 3 ? (
          <Ionicons 
            name={['trophy', 'trophy', 'trophy'][item.rank - 1]} 
            size={24} 
            color={['#FFD700', '#C0C0C0', '#CD7F32'][item.rank - 1]} 
          />
        ) : (
          <Text style={styles.rank}>{item.rank}</Text>
        )}
      </View>
      
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.avatar}</Text>
      </View>
      
      <View style={styles.userInfo}>
        <Text style={[styles.name, item.isCurrentUser && styles.currentUserName]}>
          {item.name}
        </Text>
        <Text style={styles.score}>{item.score} pts</Text>
      </View>
      
      <View style={styles.medal}>
        {item.rank <= 3 && (
          <View style={[
            styles.medalBadge,
            { backgroundColor: ['#FFD700', '#C0C0C0', '#CD7F32'][item.rank - 1] }
          ]}>
            <Text style={styles.medalText}>{['1st', '2nd', '3rd'][item.rank - 1]}</Text>
          </View>
        )}
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Leaderboard</Text>
        <Text style={styles.subtitle}>This Week's Top Travelers</Text>
      </View>
      
      <FlatList
        data={leaderboardData}
        renderItem={renderItem}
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
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  listContent: {
    padding: 10,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  currentUserItem: {
    backgroundColor: '#e3f2fd',
    borderLeftWidth: 3,
    borderLeftColor: '#2196f3',
  },
  rankContainer: {
    width: 30,
    alignItems: 'center',
    marginRight: 10,
  },
  rank: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#555',
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 3,
  },
  currentUserName: {
    color: '#2196f3',
    fontWeight: '600',
  },
  score: {
    fontSize: 14,
    color: '#666',
  },
  medal: {
    marginLeft: 10,
  },
  medalBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  medalText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default LeaderboardScreen;