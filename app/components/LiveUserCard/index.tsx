import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { sportNames } from '@/app/utils/sportMap';
import { poiNames } from '@/app/utils/poiMap';
import ProfilePicture from '../ProfilePicture';
import { router } from 'expo-router';

interface LiveUserCardProps {
    user_id: number;
    username?: string;
    first_name?: string;
    last_name?: string;
    sport_name?: string;
    profilePicSource?: string;
}

const LiveUserCard: React.FC<LiveUserCardProps> = ({ user_id, username, first_name, last_name, sport_name, profilePicSource }) => {

    const picSource = profilePicSource 
        ? { uri: profilePicSource } 
        : require('@/assets/images/klogosmall.png');

    // 2. Make card pressable to go to profile
    const handlePress = () => {
        router.push({
            pathname: "/components/UserProfile",
            params: { user_id: user_id.toString() } 
        });
    };

    return (
        <TouchableOpacity onPress={handlePress}>
            <View style={styles.card}>
                <View>
                    <ProfilePicture source={picSource} size={100} />
                </View>
                <View>
                    <Text style={styles.title}>{first_name} {last_name}</Text>
                    <Text style={styles.meta}>@{username}</Text>
                    <Text style={styles.meta}>{sport_name}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

export default LiveUserCard;

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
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
