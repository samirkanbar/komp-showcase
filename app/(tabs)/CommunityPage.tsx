import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ScrollView, RefreshControl, Switch, ActivityIndicator, ActionSheetIOS, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import UserContext from '../contexts/UserContext';
import ProfilePicture from '../components/ProfilePicture';
import Input from '../components/Input';
import ImagePicker from "react-native-image-crop-picker";
import { router } from 'expo-router';

interface UserCommunities {
    community_id: number;
    name: string;
    header_image: string;
}

const CommunityCard = ({ item }: { item: UserCommunities }) => {
    const picSource = item.header_image
        ? { uri: item.header_image }
        : require('@/assets/images/klogosmall.png');

    return (
        <TouchableOpacity 
            style={styles.communityCard} 
            onPress={() => {
                router.push({
                    pathname: "/components/CommunityProfile", 
                    params: { community_id: item.community_id }
                });
            }}
        >
            <ProfilePicture source={picSource} size={80} />
            <Text style={styles.communityCardTitle} numberOfLines={1}>{item.name}</Text>
        </TouchableOpacity>
    );
};

const CommunityPage = () => {
    const { userData, setUserData } = useContext(UserContext);
    const [ userCommunities, setUserCommunities ] = useState<UserCommunities[]>([]);
    const [ otherCommunities, setOtherCommunities ] = useState<UserCommunities[]>([]);
    const createSheetRef = useRef<BottomSheet>(null);
    const infoSheetRef = useRef<BottomSheet>(null);
    const snapPoints = useMemo(() => ['90%'], []);
    const [loadingUsersCommunities, setLoadingUsersCommunities] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [isEnabled, setIsEnabled] = useState(false);
    const toggleSwitch = () => setIsEnabled(previousState => !previousState);
    const [isCreatingCommunity, setIsCreatingCommunity] = useState(false);
    const [newCommunityImage, setNewCommunityImage] = useState<any>(null);
    const [communityName, setCommunityName] = useState('');
    const API_BASE_URL = 'XXX'
    const [profilePicSource, setProfilePicSource] = useState(
        require('@/assets/images/klogosmall.png')
    );

    const uploadCommunityImage = async (image: any) => {
        const fileExtension = image.mime.split('/')[1];
        const fileKey = `XXX`;
        const fileType = image.mime;

        try {
            const presignedUrlResponse = await fetch(`${API_BASE_URL}/XXX/XXX`, {
                method: 'XXX',
                headers: { 'XXX' },
                body: JSON.stringify({ XXX }),
            });

            if (!presignedUrlResponse.ok) {
                throw new Error('Failed to get community image presigned URL');
            }

            const { uploadUrl, finalImageUrl } = await presignedUrlResponse.json();

            const localFileResponse = await fetch(image.path);
            const imageBlob = await localFileResponse.blob();

            const s3UploadResponse = await fetch(uploadUrl, {
                method: 'XXX',
                body: XXX,
                headers: { XXX },
            });

            if (!s3UploadResponse.ok) {
                const errorXml = await s3UploadResponse.text();
                console.error("S3 Upload Failed:", errorXml);
                throw new Error('S3 Upload Failed');
            }

            return finalImageUrl;

        } catch (error) {
            console.error('Error in uploadCommunityImage:', error);
            throw error;
        }
    };

    const fetchData = async () => {
        if (!userData.user_id) return;

        try {
        const myCommPromise = fetch('XXX', {
            method: 'XXX',
            body: JSON.stringify({ XXX })
        }).then(res => res.json());

        const allCommPromise = fetch('XXX', {
            method: 'XXX',
        }).then(res => res.json());
            
        const [myCommResult, allCommResult] = await Promise.all([myCommPromise, allCommPromise]);

        let myComms: UserCommunities[] = [];
        if (myCommResult.status === 200 && myCommResult.data) {
            myComms = myCommResult.data;
            setUserCommunities(myComms);
        }

        if (allCommResult.status === 200 && allCommResult.data) {
            const myCommunityIds = new Set(myComms.map(c => c.community_id));
            const filteredList = allCommResult.data.filter(
            (community: UserCommunities) => !myCommunityIds.has(community.community_id)
            );
            setOtherCommunities(filteredList);
        }

        } catch (error) {
        console.error("Error fetching communities:", error);
        } finally {
        setLoadingUsersCommunities(false);
        setRefreshing(false);
        }
    };

    const handleCreateCommunity = async () => {
        if (!communityName.trim()) {
            Alert.alert("Missing Name", "Please enter a community name.");
            return;
        }
        
        if (!userData || !userData.user_id) {
            Alert.alert("Error", "User not logged in. Please restart the app.");
            return;
        }

        setIsCreatingCommunity(true);
        let headerImageUrl: string | null = null;

        try {
            if (newCommunityImage) {
                console.log("Uploading community image...");
                headerImageUrl = await uploadCommunityImage(newCommunityImage);
                console.log("Image uploaded:", headerImageUrl);
            }

            console.log("Creating community in database...");
            const createResponse = await fetch(`${API_BASE_URL}/XXX/XXX`, {
                method: 'XXX',
                headers: { 'XXX' },
                body: JSON.stringify({
                    XXX
                }),
            });

            if (!createResponse.ok) {
                throw new Error("Failed to create community in database.");
            }

            const result = await createResponse.json();
            console.log("Community created:", result);

            Alert.alert("Success!", "Your community has been created.");
            createSheetRef.current?.close();
            fetchData();

            setCommunityName('');
            setNewCommunityImage(null);
            setProfilePicSource(require('@/assets/images/klogosmall.png'));
            setIsEnabled(false);

        } catch (error) {
            console.error("Error creating community:", error);
            Alert.alert("Error", "Could not create community. Please try again.");
        } finally {
            setIsCreatingCommunity(false);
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
                setNewCommunityImage(image);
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
            setNewCommunityImage(image);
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

    useEffect(() => {
        setLoadingUsersCommunities(true);
        fetchData();
    }, [userData.user_id]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFF", padding: 16 }}>
                <ScrollView
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F87907']} />
                        }
                    >

                        <View style={styles.headerContainer}>
                            <Text style={styles.title}>
                                Florida State University
                            </Text>
                            <TouchableOpacity onPress={() => createSheetRef.current?.expand()}>
                                <Ionicons name='add-circle-outline' size={30} color={"#676767"}/>
                            </TouchableOpacity>
                        </View>

                        <View style={{ flex: 1, alignItems: 'center' }}>
                            {userCommunities.length > 0 && (
                                <View style={{ width: '100%' }}>
                                    <View style={styles.sectionHeader}>
                                        <Text style={styles.sectionTitle}>Your communities</Text>
                                    </View>
                                    <View style={styles.communityGridContainer}>
                                        {userCommunities.map(item => (
                                            <CommunityCard item={item} key={item.community_id} />
                                        ))}
                                    </View>
                                </View>
                            )}

                            <View style={{ width: '100%' }}>
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Communities at FSU</Text>
                                </View>

                                {otherCommunities.length > 0 ? (
                                    <View style={styles.communityGridContainer}>
                                        {otherCommunities.map(item => (
                                            <CommunityCard item={item} key={item.community_id} />
                                        ))}
                                    </View>
                                ) : (
                                    <Text style={{}}>No other communities found.</Text>
                                )}
                            </View>
                        </View>
                    </ScrollView>
            </SafeAreaView>

            <BottomSheet
                ref={createSheetRef}
                snapPoints={snapPoints}
                index={-1}
                enablePanDownToClose
                backdropComponent={BottomSheetBackdrop}
            >
                <BottomSheetView style={styles.contentContainer}>
                    <View style={{flex: 1}}>
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={{flex: 1}}>
                                <Text style={styles.title}>
                                    Create Community
                                </Text>
                            </View>
                            <TouchableOpacity 
                                style={{flex: 1, alignItems: 'flex-end'}}
                                onPress={handleCreateCommunity}
                                disabled={isCreatingCommunity}
                            >
                                <Ionicons name='checkmark-circle-outline' size={35} color={"#F87907"}/>
                            </TouchableOpacity>
                        </View>
                        <View style={{ gap: 10 }}>
                            <Text style={styles.subheading}>
                                Set community image
                            </Text>
                            <TouchableOpacity onPress={openMenu} disabled={isCreatingCommunity}>
                            <View style={{flexDirection: 'row'}}>
                                <View style={styles.profilePicWrapper}>
                                    <ProfilePicture source={profilePicSource} size={100} />
                                    {isCreatingCommunity && (
                                        <View style={styles.loadingOverlay}>
                                            <ActivityIndicator size="large" color="#F87907" />
                                        </View>
                                    )}
                                </View>
                            </View>
                            </TouchableOpacity>
                            <Text style={styles.subheading}>
                                Community Name
                            </Text>
                            <Input 
                                placeholder={"Enter community name"} 
                                secureTextEntry={undefined} 
                                value={communityName} 
                                onChangeText={setCommunityName} 
                                style={undefined} 
                            />
                        </View>
                    </View>
                </BottomSheetView>
            </BottomSheet>

            <BottomSheet
                ref={infoSheetRef}
                snapPoints={snapPoints}
                index={-1}
                enablePanDownToClose
                backdropComponent={BottomSheetBackdrop}
            >
                <BottomSheetView style={styles.contentContainer}>
                    <View>

                    </View>
                </BottomSheetView>
            </BottomSheet>
        </GestureHandlerRootView>
    );
};

export default CommunityPage;

const styles = StyleSheet.create({
    title: { fontSize: 30, fontWeight: 'bold', marginBottom: 8 },
    contentContainer: { flex: 1, padding: 15, flexDirection: 'column' },
    subheading: { fontSize: 20, marginTop: 10 },
    headerContainer: {
        backgroundColor: '#FFFF'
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
    sectionTitle: {
        fontSize: 20,
    },
    communityGridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        width: '100%',
        justifyContent: 'flex-start',
    },
    communityCard: {
        alignItems: 'center',
        paddingVertical: 10,
        flexBasis: '33.33%',
        paddingHorizontal: 4,
    },
    communityCardTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 5,
        textAlign: 'center',
    },
    sectionHeader: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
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
});