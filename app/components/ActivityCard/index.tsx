import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { sportNames } from '@/app/utils/sportMap';

type ActivityCardProps = {
  activity: {
    recording_id: number;
    title: string;
    sport_id: number;
    duration: number;
    created_at: string;
  };
};

const ActivityCard: React.FC<ActivityCardProps> = ({ activity }) => {
  const { title, sport_id, duration, created_at } = activity;
  const sportName = sportNames[sport_id] || 'Sport';

  const formattedDate = new Date(created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{sportName}</Text>
      <Text style={styles.meta}>{formattedDate}</Text>
      <Text style={styles.meta}>{duration} min</Text>
    </View>
  );
};

export default ActivityCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    width: '100%',
    shadowColor: '#FFBE84',
    shadowOpacity: 0.6,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 2,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  meta: {
    fontSize: 14,
    color: '#000',
    marginBottom: 4,
  },
});
