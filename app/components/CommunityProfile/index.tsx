import { View, Text, TouchableOpacity, ScrollView, RefreshControl, StyleSheet, ActivityIndicator, SafeAreaView } from 'react-native'
import React, { useState, useEffect, useContext, useRef } from 'react'
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import ProfilePicture from '../ProfilePicture';
import { router } from 'expo-router'
import LiveUserCard from '../LiveUserCard';
import UserContext from '@/app/contexts/UserContext'; // 1. Import UserContext

export type CommunityProfileData = {
    name: string;
    admin_id: number;
    header_image: string;
    is_public: string;
};

interface Member {
    user_id: number;
    username: string;
    first_name: string;
    last_name: string;
    profilePictureUrl: string;
    role: number;
}

const CommunityProfile = () => {
    const { community_id } = useLocalSearchParams<{ community_id: string }>();
    const { userData } = useContext(UserContext); // 2. Get user data from context
    
    const [profileData, setProfileData] = useState<CommunityProfileData | null>(null);
    const [numActivities, setNumActivities] = useState(0);
    const [members, setMembers] = useState<Member[]>([]);
    const [numMembers, setNumMembers] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isJoined, setIsJoined] = useState(false);

    const handleJoinToggle = async () => {
      const currentlyJoined = isJoined;
      setIsJoined(!currentlyJoined);

      const user_id = userData.user_id;
      const comm_id = parseInt(community_id, 10);

      const endpoint = currentlyJoined ? '/communities/leaveCommunity' : '/communities/joinCommunity';
      const fullAPIUrl = `XXX${endpoint}`;

      try {
          const response = await fetch(fullAPIUrl, {
              method: "POST",
              body: JSON.stringify({ user_id: user_id, community_id: comm_id })
          });

          if (!response.ok) {
              console.error("Failed to update join status.");
              setIsJoined(currentlyJoined);
          } else {
              setNumMembers(prev => currentlyJoined ? prev - 1 : prev + 1);
          }
      } catch (err) {
          console.error("Error toggling join:", err);
          setIsJoined(currentlyJoined);
      }
    };

    const fetchNumActivities = async () => {
        try {
            const response = await fetch(
                'XXX',
                { 
                    method: 'XXX', 
                    body: JSON.stringify({ XXX: Number(community_id) })
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch activity count');
            }

            const data = await response.json();
            if (data.status === 200 && data.data && data.data[0]) {
                setNumActivities(data.data[0][0] || 0);
            } else {
                setNumActivities(0);
            }
        } catch(error: any) {
            console.error('Error fetching num activities:', error);
        }
    }

    const fetchCommunity = async () => {
        if (!community_id || !userData.user_id) return;
        
        setError(null);
        try {
            const response = await fetch(
                'XXX',
                { 
                    method: 'XXX', 
                    body: JSON.stringify({ XXX: Number(community_id) })
                }
            );
            
            if (!response.ok) {
                throw new Error('Failed to fetch community data');
            }

            const data = await response.json();
            console.log(data.data);

            if (data.status === 200 && data.data) {
                const { members, ...profileDetails } = data.data;

                setProfileData(profileDetails);
                setMembers(members || []);
                setNumMembers(members ? members.length : 0);

                const currentUserIsMember = members ? members.some((member: Member) => member.user_id === userData.user_id) : false;
                setIsJoined(currentUserIsMember);

            } else {
                throw new Error(data.message || 'Could not find community data');
            }
        } catch (error: any) {
            console.error('Error fetching community:', error);
            setError(error.message || 'An unknown error occurred');
            throw error;
        }
    };

    useEffect(() => {
        const loadAllData = async () => {
            if (!community_id || !userData.user_id) return;
            setIsLoading(true);
            setError(null);
            
            try {
                await Promise.all([
                    fetchCommunity(),
                    fetchNumActivities()
                ]);
            } catch (err: any) {
                console.error("Failed to load data:", err);
            } finally {
                setIsLoading(false);
            }
        };

        loadAllData();
    }, [community_id, userData.user_id]);

    if (isLoading) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#F87907" />
            </SafeAreaView>
        );
    }

    if (error || !profileData) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', top: 60, left: 10 }}>
                    <Ionicons name="chevron-back-outline" size={30} color={'#6D6D6D'}/>
                </TouchableOpacity>
                <Text style={{ fontSize: 18 }}>Error loading community</Text>
                <Text>{error}</Text>
            </SafeAreaView>
        );
    }

    const isSelf = profileData.admin_id === userData.user_id;

    return(
        <SafeAreaView style={{flex: 1, padding: 10, backgroundColor: '#FFF'}}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="chevron-back-outline" size={30} color={'#6D6D6D'}/>
                </TouchableOpacity>
            </View>

            <ScrollView style={{padding: 10}}>
                <View style={{ alignItems: 'center', gap: 10 }}>
                    <ProfilePicture 
                        source={profileData.header_image ? { uri: profileData.header_image } : require('@/assets/images/klogosmall.png')} 
                        size={115}
                    />
                    <Text style={styles.title} numberOfLines={1}>{profileData.name}</Text>
                    
                    {/* 5. Add Join/Leave Button */}
                    <View style={{alignItems: 'center'}}>
                        { isSelf ? (
                        <></> // Admin can't leave
                        ) : ( isJoined ? (
                        <TouchableOpacity onPress={handleJoinToggle}>
                            <View style={styles.unFollowButton}>
                            <Text style={styles.unFollowButtonText}>Leave</Text>
                            </View>
                        </TouchableOpacity> ) : (
                        <TouchableOpacity onPress={handleJoinToggle}>
                            <View style={styles.button}>
                            <Text style={styles.buttonText}>Join</Text>
                            </View>
                        </TouchableOpacity>
                        )
                    )}
                    </View>

                    <View style={styles.statsRow}>
                        <View style={styles.countView}>
                            <Text style={styles.countText}>{numMembers}</Text>
                            <Text>Members</Text>
                        </View>
                        <View style={styles.countView}>
                            <Text style={styles.countText}>{numActivities}</Text>
                            <Text>Activities</Text>
                        </View>
                    </View>
                </View>

                <View style={{marginTop: 30}}>
                    <Text style={styles.subheading}>Members</Text>
                    {members.length > 0 ? (
                        members.map(member => (
                            <LiveUserCard
                                key={member.user_id}
                                user_id={member.user_id}
                                username={member.username}
                                first_name={member.first_name}
                                last_name={member.last_name}
                                profilePicSource={member.profilePictureUrl}
                            />
                        ))
                    ) : (
                        <Text style={styles.noDataText}>No members just yet.</Text>
                    )}
                </View>

            </ScrollView>
        </SafeAreaView>
    )
}

export default CommunityProfile

const styles = StyleSheet.create({
    title: { 
        fontSize: 30, 
        fontWeight: 'bold', 
        marginLeft: 10,
        flexShrink: 1
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 10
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
    subheading: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    noDataText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginTop: 20,
    },
    // 6. Add button styles
    unFollowButton: {
        width: 120,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFF',
        borderWidth: 3,
        borderColor: "#F87907",
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    button: {
        width: 120,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F87907',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
    unFollowButtonText: { color: '#F87907', fontSize: 20, fontWeight: 'bold' },
});