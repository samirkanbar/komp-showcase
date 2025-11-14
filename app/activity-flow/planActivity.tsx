import { View, Text, TouchableOpacity, StyleSheet, ScrollView, FlatList, Alert } from 'react-native'
import React, { useState, FC, useContext } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import Input from '../components/Input'
import Text_K from '../components/Text_K'
import RectangleButton from '../components/RectangleButton'
import { router } from 'expo-router'
import DateTimePicker from '@react-native-community/datetimepicker';
import ProfilePicture from '../components/ProfilePicture';
import { algoliasearch } from 'algoliasearch';
import { InstantSearch, useSearchBox, useHits } from 'react-instantsearch-core';
import type { Hit } from 'instantsearch.js';
import LiveActivityContext from '../contexts/LiveActivityContext'
import UserContext from '../contexts/UserContext'

const searchClient = algoliasearch(
  'XXX',
  'XXXXXXX'
);

interface UserRecord {
  objectID: string;
  username: string;
  first_name: string;
  last_name: string;
  profilePictureUrl: string;
}

const PlanActivityContent: FC = () => {
    const [ date, setDate ] = useState(new Date());
    const { query, refine } = useSearchBox();
    const { userData, setUserData } = useContext(UserContext)
    const { hits } = useHits<UserRecord>();
    const hasQuery = query.length > 0;
    const [invitedPlayers, setInvitedPlayers] = useState<Hit<UserRecord>[]>([]);
    const { liveActivityData } = useContext(LiveActivityContext);
    const [isLoading, setIsLoading] = useState(false);

    const onChange = (e: any, selectedDate: any) => {
        setDate(selectedDate || date);
    };

    function toMySQLDateTime(date: Date): string {
        return date.toISOString().slice(0, 19).replace("T", " ");
    }

    const handleSelectPlayer = (player: Hit<UserRecord>) => {
        if (!invitedPlayers.find((p) => p.objectID === player.objectID)) {
            setInvitedPlayers([...invitedPlayers, player]);
        }
        refine('');
    };

    const handleRemovePlayer = (playerId: string) => {
        setInvitedPlayers(invitedPlayers.filter((p) => p.objectID !== playerId));
    };

    const handleSubmit = async () => {
        if (isLoading) return;
        setIsLoading(true);

        const invited_ids = invitedPlayers.map(p => p.objectID);

        const planData = {
            XXX: userData.user_id,
            XXX: invited_ids,
            XXX: liveActivityData.poi_id,
            XXX: liveActivityData.sport_id,
            XXX: toMySQLDateTime(date)
        };
        
        if (!planData.poi_id || !planData.sport_id) {
            Alert.alert("Error", "Park or sport data is missing. Please go back and try again.");
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch('XXX', {
                method: 'XXX',
                headers: { 'XXX': 'XXX' },
                body: JSON.stringify(planData)
            });

            console.log(planData);

            const data = await res.json();
            
            if (res.ok) {
                router.replace('/(tabs)/ProfileScreen');
            } else {
                Alert.alert("Error", data.message || "Failed to create plan.");
            }
        } catch (err) {
            console.error(err);
            Alert.alert("Error", "An error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white', padding: 10 }}>
            <View style={{ height: 50, alignItems: 'center', flexDirection: 'row' }}>
                <View style={{ width: 50 }}>
                    <TouchableOpacity onPress={() => { router.back() }}>
                        <Ionicons name="chevron-back-outline" size={30} />
                    </TouchableOpacity>
                </View>
                <View style={{ flex: 1, width: '100%' }}>
                    <Text style={styles.title}>
                        Plan Activity
                    </Text>
                </View>
                <View style={{ width: 50 }} />
            </View>
            
            <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
                <View style={{ alignItems: 'center' }}>
                    <View>
                        <View style={{ alignItems: 'flex-start', marginTop: 5 }}>
                            <Text style={styles.header}>Add people</Text>
                        </View>
                        <View>
                            <Input 
                              placeholder={"Search by username..."}
                              value={query}
                              onChangeText={refine} secureTextEntry={undefined} style={{marginBottom: 0}}                            />
                        </View>

                        {hasQuery && (
                            <View style={styles.searchResultsList}>
                                {hits.slice(0, 1).map((item) => (
                                    <TouchableOpacity
                                        key={item.objectID}
                                        style={styles.searchResultItem}
                                        onPress={() => handleSelectPlayer(item)}>
                                        <ProfilePicture
                                            source={
                                                item.profilePictureUrl
                                                ? { uri: item.profilePictureUrl }
                                                : require('@/assets/images/klogosmall.png')
                                            }
                                            size={40}
                                        />
                                        <View style={styles.resultTextContainer}>
                                            <Text style={styles.resultName}>
                                                {item.first_name} {item.last_name}
                                            </Text>
                                            <Text style={styles.resultUsername}>@{item.username}</Text>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {!hasQuery && invitedPlayers.length > 0 && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.invitedList}>
                                {invitedPlayers.map((player) => (
                                <View key={player.objectID} style={styles.playerTag}>
                                    <Text style={styles.playerTagName}>{player.username}</Text>
                                    <TouchableOpacity
                                        style={{ paddingLeft: 4 }}
                                        onPress={() => handleRemovePlayer(player.objectID)}>
                                    <Ionicons name="close" size={16} color="#333" />
                                    </TouchableOpacity>
                                </View>
                                ))}
                            </ScrollView>
                        )}
                        
                        <View style={{ alignItems: 'flex-start', marginTop: 20 }}>
                            <Text style={styles.header}>Time</Text>
                        </View>
                        <View style={{ alignItems: 'flex-start' }}>
                            <DateTimePicker 
                                value={date}
                                minimumDate={new Date()}
                                mode={"datetime"}
                                onChange={onChange}
                            />
                        </View>
                        
                        {/* TODO: Add Date Picker Section */}

                    </View>
                </View>
            </ScrollView>

            <View style={{ height: 50, alignItems: 'center' }}>
                <RectangleButton style={{ backgroundColor: '#F87907' }} onPress={handleSubmit}>
                    <Text_K style={{ color: '#FFF' }}>
                        Submit
                    </Text_K>
                </RectangleButton>
            </View>
        </SafeAreaView>
    );
};

const planActivity = () => {
    return (
        <InstantSearch
            searchClient={searchClient}
            indexName='users'
        >
            <PlanActivityContent />
        </InstantSearch>
    );
}

export default planActivity

const styles = StyleSheet.create({
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    header: { fontSize: 25, fontWeight: '600', marginBottom: 8 },
    searchResultsList: {
        maxHeight: 200,
        width: 337,
    },
    searchResultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderBottomColor: '#eee',
        borderBottomWidth: 1,
    },
    resultTextContainer: {
        marginLeft: 10,
    },
    resultName: {
        fontSize: 16,
        fontWeight: '600',
    },
    resultUsername: {
        color: '#555',
        marginTop: 2,
    },
    invitedList: {
        width: 337,
        marginTop: 10,
        maxHeight: 40,
    },
    playerTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#e0e0e0',
        borderRadius: 20,
        paddingVertical: 5,
        paddingHorizontal: 10,
        marginRight: 8,
    },
    playerTagName: {
        fontSize: 14,
        fontWeight: '500',
    },
});