import { View, Text, TouchableOpacity, ScrollView, RefreshControl, StyleSheet, ActivityIndicator } from 'react-native'
import React, { useState, useEffect, useContext, useRef } from 'react'
import { Ionicons } from '@expo/vector-icons';
import UserContext from '@/app/contexts/UserContext'
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import Text_K from '../Text_K';
import ProfilePicture from '../ProfilePicture';
import { router } from 'expo-router'
import ActivityCard from '@/app/components/ActivityCard';
import PlannedActivityCard from '../PlannedActivityCard';

export type UserProfileProps = {
    user_id: number;
};

export type UserProfileData = {
    first_name: string;
    last_name: string;
    username: string;
    city?: string;
    state?: string;
    numFans?: number;
    numFollowing?: number;
    numActivities?: number;
    is_self?: boolean;
    is_following?: boolean;
    profilePictureUrl: string;
};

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
  duration: number;
  created_at: string;
}

const UserProfile: React.FC<UserProfileProps> = () => {
    const { user_id } = useLocalSearchParams<{ user_id: string }>();
    const { userData } = useContext(UserContext);
    const [selectedTab, setSelectedTab] = useState('planned');
    const [fontSize, setFontSize] = useState(35);
    const [profileData, setProfileData] = useState<UserProfileData | null>(null)
    const [loading, setLoading] = useState(true);
    const [isLoadingActivities, setIsLoadingActivities] = useState(true);
    const [plannedActivities, setPlannedActivities] = useState<Plan[]>([]);
    const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const textWrapperRef = React.useRef(null);
    const[isFollowing, setIsFollowing] = useState(false);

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

    const handleFollowToggle = async () => {
      const currentlyFollowing = isFollowing;

      setIsFollowing(!currentlyFollowing);

      const follower_id = userData.user_id;
      const following_id = parseInt(user_id, 10);

      const endpoint = currentlyFollowing ? '/unfollowUser' : '/followUser';
      const fullAPIUrl = `XXX/${endpoint}`;

      try {
          const response = await fetch(fullAPIUrl, {
              method: "XXX",
              body: JSON.stringify({ XXX, XXX })
          });

          if (!response.ok) {
              console.error("Failed to update follow status.");
              setIsFollowing(currentlyFollowing);
          }
      } catch (err) {
          console.error("Error toggling follow:", err);
          setIsFollowing(currentlyFollowing);
      }
    };

    const fetchPlannedActivities = async (profileId: number) => {
        if (!profileId) return;
        try {
            const response = await fetch("XXX", {
                method: "XXX",
                headers: { 'XXX': 'XXX' },
                body: JSON.stringify({ XXX: profileId })
            });
            const data = await response.json();
            if (response.ok && data.data && Array.isArray(data.data)) {
                setPlannedActivities(data.data);
            } else {
                setPlannedActivities([]);
            }
        } catch (error) {
            console.error('Error fetching planned activities:', error);
        }
    }

    const fetchRecentActivities = async (profileId: number) => {
        if (!profileId) return;
        try {
            const response = await fetch("XXX", {
                method: "XXX",
                headers: { 'XXX': 'XXX' },
                body: JSON.stringify({ user_id: profileId })
            });
            const data = await response.json();
            if (response.ok && data.data && Array.isArray(data.data)) {
                setRecentActivities(data.data);
            } else {
                setRecentActivities([]);
            }
        } catch (error) {
            console.error('Error fetching recent activities:', error);
        }
    }

    const fetchProfileData = async () => {
        setLoading(true);
        setIsLoadingActivities(true);
        setProfileData(null);
        
        const viewer_user_id = userData.user_id;
        const profile_user_id = parseInt(user_id, 10);

        try {
            const profilePromise = fetch('XXX', {
                method: "XXX",
                body: JSON.stringify({ XXX, XXX })
            }).then(res => res.json());

            const plannedPromise = fetchPlannedActivities(profile_user_id);
            const recentPromise = fetchRecentActivities(profile_user_id);
            
            const [profileResult] = await Promise.all([profilePromise, plannedPromise, recentPromise]);
            
            if (profileResult.data) {
                setProfileData(profileResult.data[0]);
                setIsFollowing(profileResult.data[0].is_following);
            } else {
                console.log('Failed to fetch profile data!', user_id);
            }
        } catch (err) {
            console.error("Error fetching user profile data:", err);
        } finally {
            setLoading(false);
            setIsLoadingActivities(false);
        }
    }

    useEffect(() => {
        fetchProfileData();
    }, [user_id, userData.user_id]);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchProfileData();
        setRefreshing(false);
    };

    if (loading) {
        return <ActivityIndicator size="large" color="#F87907" style={{flex: 1, backgroundColor: 'white'}} />;
    }

    if (!profileData) {
        return <SafeAreaView><Text>Profile not found.</Text></SafeAreaView>;
    }

    const picSource = profileData.profilePictureUrl
      ? { uri: profileData.profilePictureUrl }
      : require('@/assets/images/klogosmall.png');

    return (
    <SafeAreaView style={{ flex: 1, padding: 0, backgroundColor: 'white' }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.buttonsContainer}>
            <TouchableOpacity onPress={() => router.back()}>
                <Ionicons name="chevron-back-outline" size={30} style={{ paddingHorizontal: 10 }} />
            </TouchableOpacity>
        </View>
        <View style={{ paddingHorizontal: 10 }}>
          <View style={styles.profileRow}>
            <View style={styles.profilePicWrapper}>
              <ProfilePicture source={picSource} size={100} />
            </View>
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
                {profileData.first_name} {profileData.last_name}
              </Text_K>
              <Text>@{profileData.username}</Text>
              <Text>{profileData.city}, {profileData.state}</Text>
            </View>
          </View>

          <View style={{alignItems: 'center'}}>
            { profileData.is_self ? (
              <></>
            ) : ( isFollowing ? (
              <TouchableOpacity onPress={handleFollowToggle}>
                <View style={styles.unFollowButton}>
                  <Text style={styles.unFollowButtonText}>Unfollow</Text>
                </View>
              </TouchableOpacity> ) : (
              <TouchableOpacity onPress={handleFollowToggle}>
                <View style={styles.button}>
                  <Text style={styles.buttonText}>Follow</Text>
                </View>
              </TouchableOpacity>
            )
          )}
          </View>

          <View style={styles.statsRow}>
            <View style={styles.countView}>
              <Text style={styles.countText}>{profileData.numFans}</Text>
              <Text>Fans</Text>
            </View>
            <View style={styles.countView}>
              <Text style={styles.countText}>{profileData.numFollowing}</Text>
              <Text>Following</Text>
            </View>
            <View style={styles.countView}>
              <Text style={styles.countText}>{profileData.numActivities}</Text>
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
            {isLoadingActivities ? (
              <ActivityIndicator size="large" color="#F87907" style={{ marginTop: 20 }} />
            ) : selectedTab === 'planned' ? (
              <View style={{ width: '100%', padding: 10 }}>
                {plannedActivities.length === 0 ? (
                  <Text style={styles.contentText}>No planned activities.</Text>
                ) : (
                  plannedActivities.map((activity) => (
                    <TouchableOpacity key={activity.planning_id} onPress={() => console.log("View plan...")}>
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
                {recentActivities.length === 0 ? (
                  <Text style={styles.contentText}>No recent activities.</Text>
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
    )
}

export default UserProfile

const styles = StyleSheet.create({
  unFollowButton: {
    width: 120,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 3,
    borderColor: "#F87907",
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    width: 120,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F87907',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  unFollowButtonText: { color: '#F87907', fontSize: 20, fontWeight: 'bold' },
  toolbar: {
    height: 35,
    justifyContent: 'center',
  },
  buttonsContainer: {
    justifyContent: 'flex-start',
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
    borderColor: '#f8770727',
    borderRadius: 100,
    padding: 3,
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
  contentText: {
    fontSize: 18,
    color: '#888',
    textAlign: 'center',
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
  }
});