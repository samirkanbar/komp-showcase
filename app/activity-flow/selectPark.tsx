import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, FlatList, Modal } from 'react-native';
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import ParkCard from '@/app/components/ParkCard';
import LiveActivityContext, { defaultPlanningData } from '@/app/contexts/LiveActivityContext';
import SportContext, { Park } from '../contexts/SportsContext';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView, Pressable } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import UserContext from '../contexts/UserContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import ProfilePicture from '../components/ProfilePicture';

const SelectPark = () => {
    const [usersAtPark, setUsersAtPark] = useState<{user_id: number, start_time: string, username: string, profilePicSource: string}[]>([]);
    const [usersPlanning, setUsersPlanning] = useState<{planning_id: number, user_id: number, username: string, sport_id: number}[]>([]);
    const { userData } = useContext(UserContext);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingPlan, setIsLoadingPlan] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [userPlanned, setUserPlanned] = useState(false);
    const [ date, setDate ] = useState(new Date());
    const [ mode, setMode ] = useState("date");
    const { liveActivityData, setLiveActivityData } = useContext(LiveActivityContext);
    const { planningActivityData, setPlanningActivityData } = useContext(LiveActivityContext);
    const { sportsMap } = useContext(SportContext);
    const { allParks } = useContext(SportContext);
    const bottomSheetRef = useRef<BottomSheet>(null);

    const snapPoints = useMemo(() => ['90%'], []);

    const sportId = liveActivityData.sport_id;
    const parks = sportsMap[sportId]?.parks || [];

    function toMySQLDateTime(date: Date): string {
        return date.toISOString().slice(0, 19).replace("T", " ");
    }

    const onChange = (e: any, selectedDate: any) => {
        setDate(selectedDate);
    };

    const handleParkSelect = (park: Park) => {
        setLiveActivityData(prev => ({ ...prev, poi_id: park.poi_id }));
        fetchUsersAtPark(park.poi_id);
        fetchUsersPlanningPoi(park.poi_id);
        bottomSheetRef.current?.expand();
    };

    const confirmActivityButton = () => 
        Alert.alert('Confirm activity', 'Click OK if you would like to start an activity!', [
            { text: 'OK', onPress: startActivity },
            { text: 'Cancel', style: 'cancel' }
        ]);

    const fetchUsersAtPark = async (poi_id: number) => {
        setIsLoading(true);
        try {
            const response = await fetch(
                'XXX',
                { method: 'XXX', body: JSON.stringify({ poi_id }) }
            );
            const data = await response.json();

            if (response.ok && data.data) {
                const formatted = data.data.map((obj: { user_id: number, username: string, start_time: string }) => ({
                    user_id: obj.user_id,
                    username: obj.username,
                    start_time: obj.start_time
                }));
                console.log(formatted)
                setUsersAtPark(formatted);
            } else {
                setUsersAtPark([]);
            }
        } catch (error) {
            console.log('error fetching users at park: ', error);
            setUsersAtPark([]);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchUsersPlanningPoi = async (poi_id: number) => {
        setUserPlanned(false); 
        setIsLoadingPlan(true);
        try {
            const response = await fetch(
                'XXX',
                { method: 'XXX', body: JSON.stringify({ poi_id }) }
            );
            const data = await response.json();

            if (response.ok && data.data) {
                const formatted = Object.keys(data.data).map(planning_id => ({
                    planning_id: parseInt(planning_id, 10),
                    user_id: data.data[planning_id].user_id,
                    username: data.data[planning_id].username,
                    sport_id: data.data[planning_id].sport_id
                }));
                const usersForThisSport = formatted.filter(person => person.sport_id === sportId);
                setUsersPlanning(usersForThisSport);

                const alreadyPlanned = formatted.some(person => person.user_id === userData.user_id && person.sport_id === sportId);
                setUserPlanned(alreadyPlanned);
                console.log(alreadyPlanned);
            } else {
                setUsersPlanning([]);
            }
        } catch (error) {
            console.log('error fetching planning users: ', error);
            setUsersPlanning([]);
        } finally {
            setIsLoadingPlan(false);
        }
    };

    const handlePlanActivity = async () => {
        const payload = {
            XXX: userData.user_id,
            XXX: sportId,
            XXX: selectedPark?.poi_id,
            XXX: toMySQLDateTime(date)
        };
        const fullAPIUrl = 'XXX'
        try {
            const response = await fetch(
                fullAPIUrl,
                { method: 'XXX', body: JSON.stringify(payload) }
            )
            const data = await response.json();

            if (response.ok && data.status === 200) {
                console.log("Activity planned successfully:", data.activity_id);
                setPlanningActivityData(defaultPlanningData);
                setModalVisible(!modalVisible);
                setUserPlanned(true); // Disables the button
                fetchUsersPlanningPoi(selectedPark?.poi_id);
            }
        } catch (error) {
            console.log('error planning activity: ', error);
            Alert.alert('Error!', 'Please try again.', [{ text: 'OK' }]);
        }
    };

    const startActivity = async () => {
        const payload = {
            XXX: userData.user_id,
            XXX: sportId,
            XXX: selectedPark?.poi_id,
            XXX: toMySQLDateTime(new Date())
        };
        try {
            const response = await fetch(
                'XXX',
                { method: 'XXX', body: JSON.stringify(payload) }
            );
            const data = await response.json();

            if (response.ok && data.status === 200) {
                const newActivity = {
                    ...liveActivityData,
                    activity_id: data.activity_id,
                    sport_id: payload.sport_id,
                    poi_id: payload.poi_id,
                    start_time: payload.start_time,
                    status: true,
                };

                setLiveActivityData(newActivity);
                await AsyncStorage.setItem('liveActivityData', JSON.stringify(newActivity));
                router.replace('/(live_activity)');
            } else {
                console.log('error starting activity: ', payload);
            }
        } catch (error) {
            console.log('start activity error: ', error);
            Alert.alert('Error!', 'Please try again.', [{ text: 'OK' }]);
        }
    };

    const picSource = (profilePicSource: string) => {
        return profilePicSource ? { uri: profilePicSource } : require('@/assets/images/klogosmall.png')
    }

    type ItemProps = { planning_id: number, user_id: number, username: string, profilePicUrl: string };
    const UserItems = ({ planning_id, user_id, username, profilePicUrl }: ItemProps) => (
        <TouchableOpacity onPress={() => router.push({ pathname: "/components/UserProfile", params: { user_id: user_id.toString() } })}>
            <View style={{ flex: 1, alignItems: 'center', width: '100%', height: 150 }}>
                <View style={{ margin: 10, padding: 20, width: 100, height: 100, justifyContent: 'center', alignItems: 'center', borderRadius: 100 }}>
                    <ProfilePicture source={picSource(profilePicUrl)} size={100} />
                </View>
                <Text>{username}</Text>
            </View>
        </TouchableOpacity>
    );

    const filteredParks = useMemo(() => {
        const parkIdSet = new Set(
            sportsMap[sportId]?.parks.map(p => p.poi_id) || []
        );

        return allParks.filter(park => parkIdSet.has(park.poi_id));

    }, [sportId, allParks, sportsMap]);

    const selectedPark = parks.find(p => p.poi_id === liveActivityData.poi_id) || "";

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={{ flex: 1 }}>
                <SafeAreaView style={styles.container}>
                    <ScrollView>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <TouchableOpacity onPress={() => router.back()}>
                                <Ionicons name="chevron-back-outline" size={35} />
                            </TouchableOpacity>
                            <Text style={styles.title}>Parks Nearby</Text>
                        </View>
                        <View style={{ alignItems: 'center' }}>
                            {filteredParks.map(park => (
                                <TouchableOpacity key={park.poi_id} onPress={() => handleParkSelect(park)}>
                                    <ParkCard name={park.name} location="Tallahassee, FL" pictureUrl={park.pictureUrl}/>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                </SafeAreaView>

                <BottomSheet
                    ref={bottomSheetRef}
                    snapPoints={snapPoints}
                    index={-1}
                    enablePanDownToClose
                    backdropComponent={BottomSheetBackdrop}
                >
                    <BottomSheetView style={styles.contentContainer}>
                        <Modal
                            animationType="fade"
                            transparent={true}
                            visible={modalVisible}
                            onRequestClose={() => {
                                setModalVisible(!modalVisible);
                        }}>
                            <View style={styles.modalOverlay}>
                                <View style={styles.modalContainer}>
                                    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20}}>
                                        <Text style={{textAlign: 'center', fontSize: 18}}>Select a time to go to {"\n"}{selectedPark.name}</Text>
                                        <DateTimePicker 
                                            value={date}
                                            minimumDate={new Date()}
                                            mode={"datetime"}
                                            onChange={onChange}
                                        />
                                        <TouchableOpacity onPress={handlePlanActivity}>
                                            <View style={styles.confirmationButton}>
                                                <Text style={{fontSize: 15, color: '#FFF', fontWeight: 'bold'}}>Confirm plan</Text>
                                            </View>
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={() => {setModalVisible(false)}}>
                                            <View style={styles.cancelButton}>
                                                <Text style={{fontSize: 15, color: '#6D6D6D', fontWeight: 'bold'}}>Cancel</Text>
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </Modal>
                            {selectedPark ? (
                                <>
                                    <Text style={styles.parkName}>{selectedPark.name}</Text>
                                    <Text>Location: Tallahassee, FL</Text>
                                    <View style={styles.buttonContainer}>
                                        <TouchableOpacity style={styles.button} onPress={confirmActivityButton}>
                                            <Text style={styles.buttonText}>Start Activity</Text>
                                        </TouchableOpacity>
                                        { userPlanned ? 
                                            <TouchableOpacity style={styles.disabledButton} onPress={() => {Alert.alert('Whoops!', 'Already planned to go here!', [{ text: 'OK' }])}}>
                                                <Text style={styles.disabledButtonText}>Plan Activity</Text>
                                            </TouchableOpacity>
                                            :

                                            <TouchableOpacity style={styles.button} onPress={() => {/*setModalVisible(true)*/router.push('/activity-flow/planActivity')}}>
                                                <Text style={styles.buttonText}>Plan Activity</Text>
                                            </TouchableOpacity>
                                        }
                                    </View>

                                    <Text style={styles.subheading}>Who's here:</Text>
                                    {isLoading ? (
                                        <View style={{ width: '100%', height: 100, alignItems: 'center', justifyContent: 'center' }}>
                                            <ActivityIndicator size="large" color="#F87907" />
                                        </View>
                                    ) : usersAtPark.length > 0 ? (
                                        <FlatList
                                            data={usersAtPark}
                                            renderItem={({ item }) => <UserItems user_id={item.user_id} username={item.username} profilePicUrl={item.profilePicSource} />}
                                            keyExtractor={item => item.user_id.toString()}
                                            horizontal
                                            showsHorizontalScrollIndicator={false}
                                        />
                                    ) : (
                                        <View style={{ width: '100%', height: 100, alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={{ fontSize: 20, textAlign: 'center', color: 'gray' }}>
                                                No Komp players currently logging activity at {selectedPark?.name}
                                            </Text>
                                        </View>
                                    )}
                                    <Text style={styles.subheading}>Planning on going:</Text>
                                    {isLoadingPlan ? (
                                        <View style={{ width: '100%', height: 100, alignItems: 'center', justifyContent: 'center' }}>
                                            <ActivityIndicator size="large" color="#F87907" />
                                        </View>
                                    ) : usersPlanning.length > 0 ? (
                                        <FlatList
                                            data={usersPlanning}
                                            renderItem={({ item }) => <UserItems planning_id={item.planning_id} user_id={item.user_id} username={item.username} />}
                                            keyExtractor={item => item.user_id.toString()}
                                            horizontal
                                            showsHorizontalScrollIndicator={false}
                                        />
                                    ) : (
                                        <View style={{ width: '100%', height: 100, alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={{ fontSize: 20, textAlign: 'center', color: 'gray' }}>
                                                Check back later to see who's coming!
                                            </Text>
                                        </View>
                                    )}
                                </>
                            ) : (
                                <Text>Select a park to see details</Text>
                            )}
                    </BottomSheetView>
                </BottomSheet>
            </View>
        </GestureHandlerRootView>
    );
};

export default SelectPark;

const styles = StyleSheet.create({
    container: { flex: 1 },
    title: { fontSize: 28, fontWeight: 'bold', padding: 10 },
    subheading: { fontSize: 20, marginTop: 16 },
    contentContainer: { flex: 1, padding: 15, flexDirection: 'column' },
    parkName: { fontSize: 30, fontWeight: 'bold', marginBottom: 8 },
    buttonContainer: { flexDirection: 'row', padding: 10, alignItems: 'center', justifyContent: 'center', gap: 20 },
    button: {
        width: 170,
        height: 51,
        borderRadius: 20,
        backgroundColor: 'white',
        borderColor: '#F87907',
        borderWidth: 3,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    disabledButton: {
        width: 170,
        height: 51,
        borderRadius: 20,
        backgroundColor: 'white',
        borderColor: '#D9D9D9',
        borderWidth: 3,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    confirmationButton: {
        backgroundColor: '#F97807',
        height: 40,
        width: 250,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center'
    },
    cancelButton: {
        backgroundColor: '#D9D9D9',
        height: 40,
        width: 250,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -15
    },
    buttonText: { color: '#F87907', fontSize: 20, fontWeight: 'bold' },
    disabledButtonText: { color: '#D9D9D9', fontSize: 20, fontWeight: 'bold' },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: {
        width: 0,
        height: 2,
        }
    },
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        backgroundColor: "white",
        alignItems: 'center',
        gap: 10,
        borderRadius: 35, 
        height: 250, 
        width: 300, 
        padding: 20
    }
});
