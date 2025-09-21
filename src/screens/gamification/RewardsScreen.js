import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { Card, Button } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';

const rewards = [
  {
    id: '1',
    title: '10% Off Next Ride',
    description: 'Get 10% off your next ride with our partner',
    points: 500,
    image: require('../../assets/rewards/ride-discount.jpg'),
    partner: 'GreenRide',
  },
  {
    id: '2',
    title: 'Free Coffee',
    description: 'Enjoy a free coffee at any participating café',
    points: 300,
    image: require('../../assets/rewards/coffee.jpg'),
    partner: 'EcoCafé',
  },
  {
    id: '3',
    title: 'Movie Tickets (2x)',
    description: 'Two tickets to any movie of your choice',
    points: 800,
    image: require('../../assets/rewards/movie.jpg'),
    partner: 'CineEco',
  },
  {
    id: '4',
    title: 'Fitness Pass',
    description: '1-month free access to premium fitness classes',
    points: 1000,
    image: require('../../assets/rewards/fitness.jpg'),
    partner: 'FitGreen',
  },
];

const RewardsScreen = () => {
  const userPoints = 980; // This would come from your user context/state

  const renderRewardCard = ({ item }) => (
    <Card containerStyle={styles.rewardCard}>
      <View style={styles.rewardImageContainer}>
        <Image 
          source={item.image} 
          style={styles.rewardImage}
          resizeMode="cover"
        />
        <View style={styles.pointsBadge}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.pointsText}>{item.points}</Text>
        </View>
      </View>
      
      <View style={styles.rewardContent}>
        <Text style={styles.rewardTitle}>{item.title}</Text>
        <Text style={styles.rewardDescription}>{item.description}</Text>
        <Text style={styles.rewardPartner}>By {item.partner}</Text>
        
        <View style={styles.rewardFooter}>
          <Button
            title={userPoints >= item.points ? "Redeem Now" : "Not Enough Points"}
            buttonStyle={[
              styles.redeemButton,
              userPoints < item.points && styles.disabledButton
            ]}
            titleStyle={styles.redeemButtonText}
            disabled={userPoints < item.points}
            onPress={() => handleRedeem(item.id)}
          />
        </View>
      </View>
    </Card>
  );

  const handleRedeem = (rewardId) => {
    // Handle reward redemption
    console.log('Redeeming reward:', rewardId);
    // You would typically call an API here to process the redemption
  };

  return (
    <View style={styles.container}>
      <View style={styles.pointsContainer}>
        <Text style={styles.pointsLabel}>Your Points</Text>
        <Text style={styles.pointsValue}>{userPoints}</Text>
      </View>
      
      <FlatList
        data={rewards}
        renderItem={renderRewardCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  pointsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  pointsLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  pointsValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  listContent: {
    padding: 10,
  },
  rewardCard: {
    borderRadius: 10,
    padding: 0,
    marginBottom: 15,
    borderWidth: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  rewardImageContainer: {
    height: 150,
    position: 'relative',
  },
  rewardImage: {
    width: '100%',
    height: '100%',
  },
  pointsBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  pointsText: {
    color: '#fff',
    marginLeft: 5,
    fontWeight: '600',
  },
  rewardContent: {
    padding: 15,
  },
  rewardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  rewardDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
  rewardPartner: {
    fontSize: 13,
    color: '#3498db',
    marginBottom: 15,
    fontWeight: '500',
  },
  rewardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  redeemButton: {
    backgroundColor: '#3498db',
    borderRadius: 20,
    paddingHorizontal: 20,
    height: 40,
  },
  disabledButton: {
    backgroundColor: '#bdc3c7',
  },
  redeemButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default RewardsScreen;