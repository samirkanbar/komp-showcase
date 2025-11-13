import React, { useContext, useEffect, useMemo, useState,  } from "react";
import { SafeAreaView, Text, TouchableOpacity, View, StyleSheet, Alert, ActivityIndicator, FlatList, RefreshControl } from "react-native";
import LiveActivityContext from "../contexts/LiveActivityContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useStopWatch } from "../components/StopWatch";
import { router } from "expo-router";
import PagerView from 'react-native-pager-view';
import Input from "../components/Input";
import ProfilePicture from "../components/ProfilePicture";
import { GestureHandlerRootView, ScrollView } from "react-native-gesture-handler";
import LiveUserCard from "../components/LiveUserCard";
import { sportNames } from "../utils/sportMap";
import { poiNames } from "../utils/poiMap"

interface LiveUser {
    recording_id: number;
    user_id: number;
    sport_id: number;
    poi_id: number;
    username: string;
    first_name: string;
    last_name: string;
    profilePictureUrl: string;
}

const recordingScreen = () => {
    const { liveActivityData, setLiveActivityData } = useContext(LiveActivityContext);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [liveUsers, setLiveUsers] = useState<LiveUser[]>([]);
    const [parkName, setParkName] = useState('Loading...');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const filteredUsers = useMemo(() => {
        if (searchQuery === '') {
            return liveUsers;
        }
        return liveUsers.filter(user =>
            user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.last_name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, liveUsers]);
    const {
        time,
        isRunning,
        start,
        stop,
        reset,
        minutes,
        lap,
        laps,
        currentLapTime,
        hasStarted,
        slowestLapTime,
        fastestLapTime,
        dataLoaded,
    } = useStopWatch();
    const paused = !isRunning;
    const park_id = liveActivityData.poi_id || -1

    const onRefresh = async () => {
        setIsRefreshing(true);
        await fetchLiveUsers();
        setIsRefreshing(false);
    };

    const fetchLiveUsers = async () => {
        let poi_id = liveActivityData.poi_id;

        setLoading(true);
        setLiveUsers([]);

        try {
            const storedData = await AsyncStorage.getItem('liveActivityData');

            if(storedData) {
                const liveActivity = JSON.parse(storedData);
                poi_id = liveActivity.poi_id
                console.log('line reached: ', poi_id);
                setParkName(poiNames[poi_id] || 'Komp Activity');
            }

            console.log(poi_id);

            const fullAPIUrl = 'XXX';
            const req_body = {
                method: 'XXX',
                body: JSON.stringify({ XXX: poi_id })
            }

            const response = await fetch(fullAPIUrl, req_body);
            const data = await response.json();

            if (response.ok && data.data) {
                setLiveUsers(data.data);
                console.log(data.data);
            } else {
                console.log(data.message || 'No results found.');
                setLiveUsers([]);
            }
        } catch (error) {
            console.error('Error fetching live users:', error);
            Alert.alert('Error!', 'Could not fetch live users.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const initialLoad = async () => {
            setLoading(true);
            await fetchLiveUsers();
            setLoading(false);
        }
        initialLoad();
    }, []);

    const confirmEndButton = () => 
        Alert.alert('End activity?', 'Click OK if you would like to end this activity!', [
            {
                text: 'OK',
                onPress: (endActivity),
            },
            {
                text: 'Cancel',
                style: 'cancel'
            }
        ])

    const endActivity = async () => {
        if (isRunning) {
            stop();
        }
        const payload = {
            XXX
        }
        const req_body = {
            method: "XXX",
            body: JSON.stringify( payload )
        }
        const fullAPIUrl = 'XXX';
        try {
            const response = await fetch(fullAPIUrl, req_body);
            const data = await response.json();

            if(response.ok && data.status == 200) {
                const newActivity = {
                    status: false,
                };

                setLiveActivityData(newActivity);
                await AsyncStorage.removeItem('liveActivityData');

                console.log("Activity ended:", liveActivityData.status, ' & ', minutes);
                router.replace('/(tabs)/ProfileScreen');
                reset();
            } else { console.log('error: ', minutes) }

        } catch(error) {
            console.log('error: ', error)
            Alert.alert('Error!', 'Please try again.', [{text: 'OK'}])
        }
    }

    if(!dataLoaded) {
        return null;
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
            <PagerView 
                style={styles.pager}
                initialPage={0}
                onPageSelected={e => setCurrentPage(e.nativeEvent.position)}
            >
            <View style={styles.container} key="1">
                <Text style={styles.title}>
                    {parkName}
                </Text>
                <Text style={styles.timeText}>
                    {time}
                </Text>
                <View style={{ flexDirection: 'row', gap: 15 }}>
                    <TouchableOpacity onPress={confirmEndButton}>
                        <View style={{ borderRadius: 20, backgroundColor: '#F87907', width: 140, height: 60, justifyContent: 'center', alignItems: 'center' }}>
                            <Text style={{ fontSize: 32, color: '#FFF' }}>
                                Stop
                            </Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={paused ? start : stop}>
                        <View style={{
                            borderRadius: 20,
                            backgroundColor: '#FFF',
                            borderWidth: 2,
                            borderColor: '#6D6D6D',
                            width: 140,
                            height: 60,
                            justifyContent: 'center',
                            alignItems: 'center'
                        }}>
                            <Text style={{ fontSize: 32, color: '#6D6D6D' }}>
                                {paused ? "Start" : "Pause"}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
            <View key="2">
                <View style={styles.searchPageContainer}>
                    <View style={{justifyContent: 'center', alignItems: 'center'}}>
                        <Text style={styles.title}>Who's here?</Text>
                        <Input 
                            placeholder={"Find people playing nearby"} 
                            value={searchQuery} 
                            onChangeText={setSearchQuery} 
                            disableAutoCaps={true}
                            disableAutoCorrect={true}
                            style={{ marginHorizontal: 10, marginBottom: 10 }}
                        />
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#F87907" style={{ marginTop: 20 }} />
                    ) : (
                        <FlatList
                            data={filteredUsers}
                            renderItem={({ item }) => (
                                <LiveUserCard 
                                    user_id={item.user_id}
                                    username={item.username}
                                    first_name={item.first_name}
                                    last_name={item.last_name}
                                    sport_name={sportNames[item.sport_id] || "Sport"}
                                    profilePicSource={item.profilePictureUrl}
                                />
                            )}
                            keyExtractor={item => item.recording_id.toString()}
                            contentContainerStyle={{ paddingHorizontal: 10, paddingTop: 10 }}
                            refreshControl={
                                <RefreshControl
                                    refreshing={isRefreshing}
                                    onRefresh={onRefresh}
                                    tintColor="#F87907"
                                    colors={['#F87907']}
                                />
                            }
                        />
                    )}
                </View>
            </View>
            </PagerView>
            <View style={styles.dotsContainer}>
                <View style={[styles.dot, { opacity: currentPage === 0 ? 1 : 0.3 }]} />
                <View style={[styles.dot, { opacity: currentPage === 1 ? 1 : 0.3 }]} />
            </View>
        </SafeAreaView>
    );
}

export default recordingScreen

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        alignItems: 'center',
        justifyContent: 'center' 
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    timeText: {
        fontSize: 70,
        fontWeight: "300",
        // marginTop: 100,
        fontVariant: ["tabular-nums"],
    },
    buttonsRow: {
        flexDirection: 'row'
    },
    pager: {
       flex: 1, 
    },
    dotsContainer: {
        flexDirection: "row",
        justifyContent: "center",
        paddingVertical: 12
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "#F87907",
        marginHorizontal: 5
    },
    resultContainer: {
        flexDirection: 'row', 
        alignItems: 'center',
        paddingVertical: 8,
    },
    resultItem: {
        paddingVertical: 12,
        paddingHorizontal: 10,
    },
    resultName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    resultUsername: {
        color: '#555',
        marginTop: 2,
    },
    searchPageContainer: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    cardContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        backgroundColor: '#FAFAFA',
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    cardTextContainer: {
        marginLeft: 10,
        flex: 1,
    },
    cardName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    cardSport: {
        color: '#555',
        marginTop: 2,
    },
})