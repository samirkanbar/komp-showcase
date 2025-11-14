import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { sportNames } from '@/app/utils/sportMap';
import { poiNames } from '@/app/utils/poiMap';

interface PlannedActivityCardProps {
  sport_name: string;
  park_name: string;
  planned_time: string;
}

const PlannedActivityCard: React.FC<PlannedActivityCardProps> = ({ sport_name, park_name, planned_time }) => {
    const date = new Date(planned_time + 'Z');

    const dateString = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });

    const timeString = date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    return (
        <View style={styles.card}>
        <Text style={styles.title}>{sport_name}</Text>
        <Text style={styles.meta}>{park_name}</Text>
        <Text style={styles.meta}>{dateString} at {timeString}</Text>
        </View>
    );
};

export default PlannedActivityCard;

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
