import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { router } from 'expo-router';
import ActivityContext from '@/app/contexts/ActivityContext';
import LiveActivityContext from '../contexts/LiveActivityContext';

const sports = [
    { name: 'Basketball', icon: 'basketball-outline', sport_id: 1 },
    { name: 'Volleyball', icon: 'football-outline', sport_id: 2 },
    { name: 'Pickleball', icon: 'tennisball-outline', sport_id: 3 },
    { name: 'Tennis', icon: 'tennisball-outline', sport_id: 4 },
];

const LiveActivity = () => {
    const navigation = useNavigation();
    const { setLiveActivityData } = useContext(LiveActivityContext);

    // const handleSportSelect = (sport_id: number) => {
    //     setLiveActivityData(prev => ({ ...prev, sport_id }));
    //     router.push('/live-activity-flow/ActivityConfirmation')
    // };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Start live activity</Text>
                <Text style={styles.subtitle}>Please select a sport</Text>
                <View style={styles.card}>
                    {sports.map((sport, index) => (
                        <TouchableOpacity
                            key={sport.name}
                            style={[styles.sportRow, index !== sports.length - 1 && styles.separator]}
                            // onPress={() => handleSportSelect(sport.sport_id)}
                        >
                            <Text style={styles.sportName}>{sport.name}</Text>
                            <Ionicons name={sport.icon as any} size={24} color="#000" />
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backText}>&lt; back</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'space-between',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    card: {
        width: '85%',
        borderWidth: 1,
        borderColor: '#F87907',
        borderRadius: 20,
        overflow: 'hidden',
    },
    sportRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    separator: {
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    sportName: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    backButton: {
        alignSelf: 'center',
        marginBottom: 35,
    },
    backText: {
        color: '#999',
        fontSize: 16,
    },
});

export default LiveActivity;