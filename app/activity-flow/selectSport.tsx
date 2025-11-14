import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { router } from 'expo-router';
import ActivityContext from '@/app/contexts/ActivityContext'
import LiveActivityContext from '@/app/contexts/LiveActivityContext';
import SportContext from '@/app/contexts/SportsContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const SelectSport = () => {
    const navigation = useNavigation();
    const { sportsMap } = useContext(SportContext);
    const { setLiveActivityData } = useContext(LiveActivityContext);

    const handleSportSelect = (sport_id: number) => {
        setLiveActivityData(prev => ({ ...prev, sport_id }));
        router.push('/activity-flow/selectPark')
    };

    return (
        <SafeAreaView style={{flex: 1, backgroundColor: 'white', padding: 10}}>
            <View style={styles.container}>
                <View style={styles.content}>
                    <Text style={styles.title}>Start an activity or plan</Text>
                    <View style={styles.card}>
                        {Object.entries(sportsMap).map(([sport_id, sportData], index) => (
                            <TouchableOpacity
                                key={sport_id}
                                style={[styles.sportRow, index !== Object.keys(sportsMap).length - 1 && styles.separator]}
                                onPress={() => handleSportSelect(Number(sport_id))}
                            >
                                <Text style={styles.sportName}>{sportData.sport_name}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default SelectSport;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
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
        textAlign: 'center'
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