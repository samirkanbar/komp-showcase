import { View, Text, ScrollView, StyleSheet, Keyboard, Platform, KeyboardAvoidingView, FlatList, TouchableOpacity, Modal, Alert, ActivityIndicator } from 'react-native';
import React, { useState, useEffect, useContext, useRef, useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '@/app/components/Input';
import Text_K from '../components/Text_K';
import ParkCard from '../components/ParkCard';
import ProfilePicture from '../components/ProfilePicture';
import { algoliasearch } from 'algoliasearch';
import { InstantSearch, useSearchBox, useHits } from 'react-instantsearch-core';
import type { Hit } from 'instantsearch.js';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import SportContext, { Park } from '../contexts/SportsContext';
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import UserContext from '../contexts/UserContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import LiveActivityContext, { defaultPlanningData } from '../contexts/LiveActivityContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserRecord {
  objectID: string;
  username: string;
  first_name: string;
  last_name: string;
  city: string;
  state: string;
  profilePictureUrl: string;
}

const searchClient = algoliasearch(
  'BENF09JW6G',
  'ed224231c3cf4093c5e9e84143c26025'
);

const SearchResults: React.FC = () => {
  const { liveActivityData, setLiveActivityData } = useContext(LiveActivityContext);
  const { hits } = useHits<UserRecord>();

  const renderItem = ({ item }: { item: Hit<UserRecord> }) => {
  const sportId = liveActivityData.sport_id;

  const picSource = item.profilePictureUrl 
    ? { uri: item.profilePictureUrl } 
    : require('@/assets/images/klogosmall.png');
    
  const handlePress = () => {
    router.push({
      pathname: "/components/UserProfile",
      params: { user_id: item.objectID.toString() } 
    });
  };

  return (
    <TouchableOpacity onPress={handlePress}>
      <View style={{flexDirection: 'row', alignItems: 'center', marginLeft: 10}}>
        <ProfilePicture source={picSource} size={50} />
        <View style={styles.resultItem}>
          <Text_K style={styles.resultName}>
            {item.first_name} {item.last_name}
          </Text_K>
          <Text_K style={styles.resultUsername}>@{item.username}</Text_K>
        </View>
      </View>
    </TouchableOpacity>
  );
};

  return (
    <FlatList
      data={hits}
      keyExtractor={(item) => item.objectID}
      renderItem={renderItem}
      contentContainerStyle={{ paddingBottom: 20 }}
    />
  );
};

interface SearchPageContentProps {
  isKeyboardVisible: boolean;
}

const SearchPageContent: React.FC<SearchPageContentProps> = ({ isKeyboardVisible }) => {
  const { query, refine } = useSearchBox();
  const hasQuery = query.length > 0;

  const { allParks } = useContext(SportContext);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [ date, setDate ] = useState(new Date());
  const [usersAtPark, setUsersAtPark] = useState<{user_id: number, start_time: string, username: string}[]>([]);
  const [usersPlanning, setUsersPlanning] = useState<{planning_id: number, user_id: number, username: string, sport_id: number}[]>([]);
  const [userPlanned, setUserPlanned] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const { userData } = useContext(UserContext);
  const { liveActivityData, setLiveActivityData } = useContext(LiveActivityContext);
  const sportId = liveActivityData.sport_id;
  const { sportsMap } = useContext(SportContext);
  const selectedPark = allParks.find(p => p.poi_id === liveActivityData.poi_id) || "";
  const { planningActivityData, setPlanningActivityData } = useContext(LiveActivityContext);

  const snapPoints = useMemo(() => ['90%'], []);

  const onChange = (e: any, selectedDate: any) => {
    setDate(selectedDate);
  };

  function toMySQLDateTime(date: Date): string {
    return date.toISOString().slice(0, 19).replace("T", " ");
  }

  const confirmActivityButton = () => 
    Alert.alert('Confirm activity', 'Click OK if you would like to start an activity!', [
        { text: 'OK', onPress: startActivity },
        { text: 'Cancel', style: 'cancel' }
    ]);

  const fetchUsersAtPark = async (poi_id: number) => {
    setIsLoading(true);
    try {
        const response = await fetch(
            'https://p5z0ws7ybg.execute-api.us-east-1.amazonaws.com/users/fetchUsersAtPoi',
            { method: 'POST', body: JSON.stringify({ poi_id }) }
        );
        const data = await response.json();

        if (response.ok && data.data) {
            const formatted = data.data.map((obj: { user_id: number, username: string, start_time: string }) => ({
                user_id: obj.user_id,
                username: obj.username,
                start_time: obj.start_time
            }));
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
            'https://p5z0ws7ybg.execute-api.us-east-1.amazonaws.com/users/fetchUsersPlanningPoi',
            { method: 'POST', body: JSON.stringify({ poi_id }) }
        );
        const data = await response.json();

        if (response.ok && data.data) {
            const formatted = Object.keys(data.data).map(planning_id => ({
                planning_id: parseInt(planning_id, 10),
                user_id: data.data[planning_id].user_id,
                username: data.data[planning_id].username,
                sport_id: data.data[planning_id].sport_id
            }));
            setUsersPlanning(formatted);

            const alreadyPlanned = formatted.some(person => person.user_id === userData.user_id);
            setUserPlanned(alreadyPlanned);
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
        user_id: userData.user_id,
        sport_id: sportId,
        poi_id: selectedPark?.poi_id,
        planned_time: toMySQLDateTime(date)
    };
    const fullAPIUrl = 'https://p5z0ws7ybg.execute-api.us-east-1.amazonaws.com/activities/planActivity'
    try {
        const response = await fetch(
            fullAPIUrl,
            { method: 'POST', body: JSON.stringify(payload) }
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
            user_id: userData.user_id,
            sport_id: sportId,
            poi_id: selectedPark?.poi_id,
            start_time: toMySQLDateTime(new Date())
        };
        try {
            const response = await fetch(
                'https://p5z0ws7ybg.execute-api.us-east-1.amazonaws.com/activities/startActivity',
                { method: 'POST', body: JSON.stringify(payload) }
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

  const handleParkSelect = (park: Park) => {
    setLiveActivityData(prev => ({ ...prev, poi_id: park.poi_id }));
    fetchUsersAtPark(park.poi_id);
    fetchUsersPlanningPoi(park.poi_id);
    bottomSheetRef.current?.expand();
  }

  type ItemProps = { planning_id?: number, user_id: number, username: string };
  const UserItems = ({ planning_id, user_id, username }: ItemProps) => (
    <TouchableOpacity onPress={() => router.push({ pathname: "/components/UserProfile", params: { user_id: user_id.toString() } })}>
      <View style={{ flex: 1, alignItems: 'center', width: '100%', height: 150 }}>
        <View style={{ backgroundColor: '#F87907', margin: 10, padding: 20, width: 100, height: 100, justifyContent: 'center', alignItems: 'center', borderRadius: 100 }} />
        <Text>{username}</Text>
      </View>
    </TouchableOpacity>
  );

  const handleCancel = () => {
    refine('');
    Keyboard.dismiss();
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.searchBarContainer}>
          {(isKeyboardVisible || hasQuery) && (
            <TouchableOpacity onPress={handleCancel} style={{}}>
              <Ionicons name='chevron-back-outline' size={30} color={'#D9D9D9'} />
            </TouchableOpacity>
          )}
          <View style={{ flex: 1, padding: 10 }}>
            <Input
              placeholder={"Search for athletes..."}
              value={query}
              onChangeText={refine}
              style={{
                marginBottom: 0,
              }} secureTextEntry={undefined}            />
          </View>
        </View>

        {hasQuery ? (
          <SearchResults />
        ) : !isKeyboardVisible ? (
          <ScrollView>
            {/* <View style={styles.sectionHeader}>
              <Text_K style={styles.sectionTitle}>
                Parks in your area
              </Text_K>
            </View> */}
            <ScrollView>
              <View style={{ alignItems: 'center' }}>
                  {allParks.map(park => (
                      <TouchableOpacity key={park.poi_id} onPress={() => {handleParkSelect(park)}}>
                          <ParkCard name={park.name} location="Tallahassee, FL" pictureUrl={park.pictureUrl}/>
                      </TouchableOpacity>
                  ))}
              </View>
            </ScrollView>

            {/* <View style={styles.sectionHeader}>
              <Text_K style={styles.sectionTitle}>
                Discover Local Athletes
              </Text_K>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.profileWrapper}>
                <ProfilePicture source={require('@/assets/images/klogosmall.png')} size={105} />
              </View>
              <View style={styles.profileWrapper}>
                <ProfilePicture source={require('@/assets/images/klogosmall.png')} size={105} />
              </View>
              <View style={styles.profileWrapper}>
                <ProfilePicture source={require('@/assets/images/klogosmall.png')} size={105} />
              </View>
              <View style={styles.profileWrapper}>
                <ProfilePicture source={require('@/assets/images/klogosmall.png')} size={105} />
              </View>
            </ScrollView>

            <View style={styles.sectionHeader}>
              <Text_K style={styles.sectionTitle}>
                Popular sports in your area
              </Text_K>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={[styles.sportCard, { backgroundColor: '#f87171' }]} />
              <View style={[styles.sportCard, { backgroundColor: '#60a5fa' }]} />
              <View style={[styles.sportCard, { backgroundColor: '#34d399' }]} />
            </ScrollView> */}
          </ScrollView>
        ) : (
          <View />
        )}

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
                        <Text style={{textAlign: 'center', fontSize: 18}}>Select a time to go to {"\n"}{selectedPark?.name}</Text>
                        <DateTimePicker 
                            value={date}
                            minimumDate={new Date()}
                            mode={"time"}
                            onChange={onChange}
                        />
                        <TouchableOpacity onPress={() => {console.log('=')}}>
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
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const DiscoverScreen: React.FC = () => {
  const [isKeyboardVisible, setKeyboardVisible] = useState<boolean>(false);

  useEffect(() => {
    const keyboardShowEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const keyboardHideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const keyboardDidShowListener = Keyboard.addListener(
      keyboardShowEvent,
      () => setKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      keyboardHideEvent,
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <View style={{ flex: 1, backgroundColor: 'white' }}>
        <InstantSearch
          searchClient={searchClient}
          indexName="users"
        >
          <SearchPageContent isKeyboardVisible={isKeyboardVisible} />
        </InstantSearch>
      </View>
    </KeyboardAvoidingView>
  );
};

export default DiscoverScreen;

const styles = StyleSheet.create({
  contentContainer: { flex: 1, padding: 15, flexDirection: 'column' },
  parkName: { fontSize: 30, fontWeight: 'bold', marginBottom: 8 },
  buttonContainer: { flexDirection: 'row', padding: 10, alignItems: 'center', justifyContent: 'center', gap: 20 },
  buttonText: { color: '#F87907', fontSize: 20, fontWeight: 'bold' },
  disabledButtonText: { color: '#D9D9D9', fontSize: 20, fontWeight: 'bold' },
  subheading: { fontSize: 20, marginTop: 16 },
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
  container: {
    flex: 1,
    // padding: 10,
    backgroundColor: 'white',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#F87907',
    fontSize: 16,
    fontFamily: 'Poppins_500Medium',
  },
  sectionHeader: {
    paddingHorizontal: 10,
    marginTop: 15,
    marginBottom: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
    overflow: 'hidden',
    textAlign: 'center',
    width: '100%',
  },
  profileWrapper: {
    height: 110,
    margin: 10,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#f2f2f2',
  },
  sportCard: {
    height: 150,
    width: 250,
    margin: 10,
    borderRadius: 20,
  },
  resultItem: {
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  resultName: {
    fontSize: 16,
    fontFamily: 'Poppins_700Bold',
  },
  resultUsername: {
    color: '#555',
    marginTop: 2,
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
});