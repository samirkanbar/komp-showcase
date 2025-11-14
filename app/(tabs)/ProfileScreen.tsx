import SafeArea_K from '@/app/components/SafeArea_K';
import ProfilePicture from '@/app/components/ProfilePicture';
import Text_K from '@/app/components/Text_K';
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ActionSheetIOS, View, TouchableOpacity, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, Modal, FlatList, Share, Alert } from 'react-native';
import UserContext from '@/app/contexts/UserContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import ActivityCard from '@/app/components/ActivityCard';
import { ActivityData } from '../contexts/ActivityContext';
import { DropdownMenu } from '@/app/components/DropdownMenuProps'
import { MenuOption } from '../components/MenuOption';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlannedActivityCard from '../components/PlannedActivityCard';
import { PlanningActivityData } from '../contexts/LiveActivityContext';
import ImagePicker from "react-native-image-crop-picker";
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

interface Plan {
  planning_id: number;
  planned_time: string;
  host_id: number;
  park_name: string;
  sport_name: string;
}

interface RecentActivity {
  recording_id: number;
  title: string;
  sport_id: number;
  duration_minutes: number;
  date_played: string;
}

interface Attendee {
  user_id: number;
  username: string;
  profilePictureUrl: string | null;
  role: 'host' | 'attendee';
}

const ProfileScreen = () => {
  const { userData, setUserData } = useContext(UserContext);
  const [profilePicSource, setProfilePicSource] = useState(
    require('@/assets/images/klogosmall.png')
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingAttendees, setIsLoadingAttendees] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [attendees, setAttendees] = useState<Attendee[]>([])
  const [plannedActivities, setPlannedActivities] = useState<Plan[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [fontSize, setFontSize] = useState(35);
  const [visible, setVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [selectedTab, setSelectedTab] = useState('planned');
  const [refreshing, setRefreshing] = useState(false);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['40%'], []);

  const textWrapperRef = React.useRef(null);

  const formatTime = (time: string) => {
    const date = new Date(time + 'Z');

    const dateString = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });

    const timeString = date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    return `${dateString} ${timeString}`;
  }

  const handlePlanSelect = (plan: Plan) => {
    setSelectedPlan(plan);
    bottomSheetRef.current?.expand()
  }

  const handleSharePlan = async () => {
    if (!selectedPlan) return;

    const planUrl = `XXX`;
    
    try {
      await Share.share({
        message: `Check out my ${selectedPlan.sport_name} plan on Komp!`,
        url: planUrl
      });
    } catch (error) {
      console.error(error);
    }
  };

  const onTextLayout = (e: { nativeEvent: { layout: { width: number } } }) => {
    const containerWidth = e.nativeEvent.layout.width;
    const maxWidth = containerWidth - 20;
    let newFontSize = 35;
    const minFontSize = 18;

    while (newFontSize > minFontSize && e.nativeEvent.layout.width > maxWidth) {
      newFontSize -= 1;
    }

    setFontSize(newFontSize);
  };

  const uploadImage = async (image: any) => {
    setIsUploading(true);
    const API_BASE_URL = "XXX";

    const fileExtension = image.mime.split('/')[1];
    const fileKey = `users/${userData.user_id}-${Date.now()}.${fileExtension}`;
    const fileType = image.mime;

    try {
      const presignedUrlResponse = await fetch(`${API_BASE_URL}/XXX/XXX`, {
        method: 'POST',
        headers: {
          'XXX': 'XXX'
        },
        body: JSON.stringify({ fileKey, fileType }),
      });

      if (!presignedUrlResponse.ok) {
        throw new Error('Failed to get presigned URL from server');
      }

      const { uploadUrl, finalImageUrl } = await presignedUrlResponse.json();

      const localFileResponse = await fetch(image.path);
      const imageBlob = await localFileResponse.blob();

      const s3UploadResponse = await fetch(uploadUrl, {
        method: 'XXX',
        body: imageBlob,
        headers: {
          'XXX': image.mime,
        },
      });

      if (!s3UploadResponse.ok) {
        const errorXml = await s3UploadResponse.text();
        console.error("S3 Upload Failed:", errorXml);
        throw new Error('S3 Upload Failed');
      }

      const updateDbResponse = await fetch(`${API_BASE_URL}/profile/saveUserURL`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: userData.user_id,
          profilePictureUrl: finalImageUrl,
        }),
      });

      if (!updateDbResponse.ok) {
        throw new Error('Failed to save URL to database');
      }

      setUserData(prev => ({ ...prev, profilePictureUrl: finalImageUrl }));

    } catch (error) {
      console.error('Error in upload process:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const takePhoto = () => {
    ImagePicker.openCamera({
      width: 300,
      height: 400,
      cropping: true,
      cropperCircleOverlay: true,
      includeBase64: true,
      mediaType: 'photo',
    }).then((image) => {
      if (image && 'data' in image) {
        const newSource = { uri: `data:${image.mime};base64,${image.data}` };
        setProfilePicSource(newSource);
        uploadImage(image);
      }
    });
  }

  const choosePhoto = () => {
    ImagePicker.openPicker({
      width: 300,
      height: 400,
      cropping: true,
      cropperCircleOverlay: true,
      cropperRotateButtonsHidden: true,
      includeBase64: true,
      mediaType: 'photo',
    }).then((image) => {
      if (image && 'data' in image) {
        const newSource = { uri: `data:${image.mime};base64,${image.data}` };
        setProfilePicSource(newSource);
        uploadImage(image);
      }
    });
  }

  const openMenu = () => ActionSheetIOS.showActionSheetWithOptions(
    {
      options: ['Cancel', 'Take photo', 'Choose from library'],
      cancelButtonIndex: 0
    },
    buttonIndex => {
      if (buttonIndex === 0) {
        //cancel action
      } else if (buttonIndex === 1) {
        takePhoto();
      } else if (buttonIndex === 2) {
        choosePhoto();
      }
    },
  );

  const fetchAttendees = async (planning_id: number) => {
    if (!planning_id) return;
    setIsLoadingAttendees(true);
    try {
      const res = await fetch('XXX', {
        method: 'XXX',
        body: JSON.stringify({ XXX: planning_id })
      });
      const data = await res.json();
      if (res.ok) {
        setAttendees(data.data);
      } else {
        setAttendees([]);
      }
    } catch (err) {
      console.error("Failed to fetch attendees:", err);
    } finally {
      setIsLoadingAttendees(false);
    }
  };

  const fetchData = async (username: string) => {
    const req_body = {
      method: "XXX",
      headers: {
        'XXX': 'XXX'
      },
      body: JSON.stringify({ username })
    };
    const fullAPIUrl = "XXX";

    try {
      const response = await fetch(fullAPIUrl, req_body);
      const data = await response.json();
      console.log("RAW API RESPONSE:", data);

      if (response.ok) {
        const arr = data.data;
        setUserData(prev => ({
          ...prev,
          username: username,
          firstname: arr[1],
          user_id: arr[2],
          lastName: arr[3],
          city: arr[4],
          state: arr[5],
          numFollowing: arr[6],
          numFans: arr[7],
          numActivities: arr[8],
          isLoggedIn: true,
          profilePictureUrl: arr[9] || null,
        }));
        console.log('Profile saved to context:', arr);
      } else {
        console.error('Failed to fetch profile data:', data);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    }
  };

  const fetchRecentActivities = async (userId: number) => {
    if (!userId) return;

    const fullAPIUrl = 'XXX';

    try {
      const req_body = {
        method: "XXX", 
        body: JSON.stringify({ XXX: userId })
      };
      
      const response = await fetch(fullAPIUrl, req_body);
      const data = await response.json();

      if (response.ok && data.data && Array.isArray(data.data)) {
        setRecentActivities(data.data);
      } else {
        setRecentActivities([]);
        console.log('No recent activities or error:', data.message);
      }
    } catch (error) {
      console.error('Error fetching recent activities:', error);
    } finally {
      setIsLoading(false)
    }
  }

const deleteAccount = async () => {
  const user_id = userData.user_id;
  const fullAPIUrl = 'XXX';

  const options = {
    method: "XXX",
    headers: {
      'XXX': 'XXX'
    },
    body: JSON.stringify({ XXX: user_id })
  };

  try {
    const response = await fetch(fullAPIUrl, options);
    const data = await response.json();

    if (response.ok && data.status === 200) {
      console.log('Account deleted, logging out.');

      await AsyncStorage.removeItem('authToken');
      setUserData({
        user_id: -1,
        username: '',
        firstname: '',
        lastName: '',
        city: '',
        state: '',
        numFans: 0,
        numFollowing: 0,
        numActivities: 0,
        isLoggedIn: false,
      });

      router.replace('/(auth)/LoginScreen');

    } else {
      console.error('Failed to delete account:', data.message);
    }
  } catch (error) {
    console.error('Delete account fetch error:', error);
  }
}


  const fetchPlannedActivities = async () => {
    const user_id = userData.user_id;
    if (!user_id) return;

    const req_body = {
      method: "XXX",
      headers: {
        'XXX': 'XXX'
      },
      body: JSON.stringify({ user_id })
    };

    const fullAPIUrl = "XXX";

    try {
      const response = await fetch(fullAPIUrl, req_body);
      const data = await response.json();

      if (response.ok && data.data && Array.isArray(data.data)) {
        setPlannedActivities(data.data);
      } else {
        setPlannedActivities([]);
        console.log('No data or error:', data.message);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    }
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPlannedActivities();
    await fetchRecentActivities(userData.user_id || -1);
    if (userData.username)
      await fetchData(userData.username);
    setRefreshing(false);
  };

  useEffect(() => {
    if (userData.user_id) {
      fetchRecentActivities(userData.user_id || -1)
      fetchPlannedActivities();
    }
  }, [userData.user_id]);

  useEffect(() => {
    if (userData && userData.profilePictureUrl) {
      setProfilePicSource({ uri: userData.profilePictureUrl });
    } else {
      setProfilePicSource(require('@/assets/images/klogosmall.png'));
    }
  }, [userData]);

  useEffect(() => {
    if (selectedPlan) {
      fetchAttendees(selectedPlan.planning_id);
    } else {
      setAttendees([]);
    }
  }, [selectedPlan]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, padding: 0, backgroundColor: 'white' }}>
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.toolbar}>
            <View style={styles.buttonsContainer}>
              <DropdownMenu
                visible={visible}
                handleOpen={() => setVisible(true)}
                handleClose={() => setVisible(false)}
                trigger={
                  <Ionicons name="cog-outline" size={30} style={{ paddingHorizontal: 10 }} />
                }
              >
                <MenuOption onSelect={async () => {
                  setVisible(false);

                  await AsyncStorage.removeItem('authToken');

                  setUserData({
                    user_id: -1,
                    username: '',
                    firstname: '',
                    lastName: '',
                    city: '',
                    state: '',
                    numFans: 0,
                    numFollowing: 0,
                    numActivities: 0,
                    isLoggedIn: false,
                  });

                  router.replace('/(auth)/LoginScreen');

                }}>
                <Text>Sign out</Text>
                </MenuOption>
                <MenuOption onSelect={() => {
                  setVisible(false);
                  
                  Alert.alert(
                    'Delete Account',
                    'Are you sure? This is permanent and cannot be undone.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { 
                        text: 'Delete', 
                        style: 'destructive', 
                        onPress: deleteAccount
                      }
                    ]
                  );
                }}>
                  <Text>Delete account</Text>
                </MenuOption>
              </DropdownMenu>
            </View>
          </View>

          <View style={{ paddingHorizontal: 10 }}>
            <View style={styles.profileRow}>
              <TouchableOpacity onPress={openMenu} disabled={isUploading}>
                <View style={styles.profilePicWrapper}>
                  <ProfilePicture source={profilePicSource} size={100} />
                  {isUploading && (
                    <View style={styles.loadingOverlay}>
                      <ActivityIndicator size="large" color="#F87907" />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
              <View style={styles.profileTextWrapper} ref={textWrapperRef}>
                <Text_K
                  style={{
                    fontSize: 30,
                    fontFamily: 'Poppins_700Bold',
                    overflow: 'hidden',
                    textAlign: 'left',
                    width: '100%',
                  }}
                  onLayout={onTextLayout}
                >
                  {userData.firstname} {userData.lastName}
                </Text_K>
                <Text>@{userData.username}</Text>
                <Text>{userData.city}, {userData.state}</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.countView}>
                <Text style={styles.countText}>{userData.numFans}</Text>
                <Text>Fans</Text>
              </View>
              <View style={styles.countView}>
                <Text style={styles.countText}>{userData.numFollowing}</Text>
                <Text>Following</Text>
              </View>
              <View style={styles.countView}>
                <Text style={styles.countText}>{recentActivities.length}</Text>
                <Text>Activities</Text>
              </View>
            </View>

            <View style={styles.toggleButtonsContainer}>
              <TouchableOpacity
                style={[styles.toggleButton, selectedTab === 'planned' && styles.selectedButton]}
                onPress={() => setSelectedTab('planned')}
              >
                <Text style={[styles.toggleButtonText, selectedTab === 'planned' && styles.selectedText]}>
                  Planned Activities
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, selectedTab === 'recents' && styles.selectedButton]}
                onPress={() => setSelectedTab('recents')}
              >
                <Text style={[styles.toggleButtonText, selectedTab === 'recents' && styles.selectedText]}>
                  Recent Activities
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.contentContainer}>
              {selectedTab === 'planned' ? (
                <View style={{ width: '100%', padding: 10 }}>
                  {plannedActivities.length === 0 ? (
                    <Text style={styles.contentText}>Plan or start an activity by clicking the '+' icon below!</Text>
                  ) : (
                    plannedActivities.map((activity) => (
                      <TouchableOpacity key={activity.planning_id} onPress={() => handlePlanSelect(activity)}>
                        <View style={{ marginBottom: 16 }}>
                          <PlannedActivityCard 
                            sport_name={activity.sport_name}
                            park_name={activity.park_name}
                            planned_time={activity.planned_time}
                          />
                        </View>
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              ) : (
                <View style={{ width: '100%', padding: 10 }}>
                  {isLoading ? (
                    <ActivityIndicator size="large" color="#F87907" style={{ marginTop: 20 }} />
                  ) : recentActivities.length === 0 ? (
                    <Text style={styles.contentText}>Get out there and start your first activity!</Text>
                  ) : (
                    recentActivities.map((activity) => (
                        <View key={activity.recording_id} style={{ marginBottom: 16 }}>
                          <ActivityCard activity={activity} />
                        </View>
                    ))
                  )}
                </View>
              )}
            </View>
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
        <BottomSheetView style={styles.bottomSheetContainer}>
          {selectedPlan ? (
            <>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <View style={{flex: 1}}>
                  <Text style={styles.title}>
                    {selectedPlan.sport_name}
                  </Text>
                </View>
                <View style={{flex: 1, alignItems: 'flex-end'}}>
                </View>
              </View>
              <Text>
                {selectedPlan.park_name}
              </Text>
              <Text>
                {formatTime(selectedPlan.planned_time)}
              </Text>

              <Text style={styles.subheading}>Group:</Text>
              {isLoadingAttendees ? (
                <ActivityIndicator size="small" color="#F87907" />
              ) : (
                <FlatList
                  data={attendees}
                  keyExtractor={(item) => item.user_id.toString()}
                  scrollEnabled={true}
                  horizontal={true}
                  renderItem={({ item }) => (
                    <View style={{margin: 10, alignItems: 'center', gap: 5}}>
                      <ProfilePicture 
                        source={item.profilePictureUrl ? { uri: item.profilePictureUrl } : require('@/assets/images/klogosmall.png')} 
                        size={70} 
                      />
                      <Text style={{}}>{item.username}</Text>
                      {item.role === 'host' && (
                        <Text style={{}}>Host</Text>
                      )}
                    </View>
                  )}
                  ListEmptyComponent={<Text style={{marginTop: 10}}>Just you so far!</Text>}
                />
              )}

            </>
          ) : (
            <Text>No plan selected.</Text>
          )}
        </BottomSheetView>
      </BottomSheet>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: 'bold', marginBottom: 8 },
  subheading: { fontSize: 20, marginTop: 10 },
  toolbar: {
    height: 35,
    justifyContent: 'center',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  profileRow: {
    marginLeft: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 25,
  },
  profilePicWrapper: {
    borderWidth: 3,
    borderColor: '#f2f2f2',
    borderRadius: 100,
    padding: 3,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
  },
  profileTextWrapper: {
    maxWidth: '70%',
    flexShrink: 1,
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    justifyContent: 'center',
    gap: 40,
  },
  countText: {
    fontSize: 20,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  countView: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
  },
  toggleButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 0,
    marginVertical: 20,
  },
  toggleButton: {
    padding: 10,
    backgroundColor: 'transparent',
    borderRadius: 20,
  },
  toggleButtonText: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
  },
  selectedButton: {
    backgroundColor: '#FFF',
    borderWidth: 3,
    borderColor: '#F87907',
    paddingHorizontal: 10,
  },
  selectedText: {
    color: '#F87907',
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 20,
  },
  bottomSheetContainer: { flex: 1, padding: 15, flexDirection: 'column' },
  contentText: {
    fontSize: 18,
    color: '#888',
    textAlign: 'center'
  },
  statsDetails: {
    padding: 20,
    alignItems: 'center',
  },
  triggerStyle: {
    height: 40,
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: 100,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  triggerText: {
    fontSize: 16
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

export default ProfileScreen;