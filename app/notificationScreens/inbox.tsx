import { View, Text, Touchable, TouchableOpacity, StyleSheet, ActivityIndicator, FlatList, RefreshControl } from 'react-native'
import React, { useContext, useMemo, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { router, useFocusEffect } from 'expo-router'
import UserContext from '../contexts/UserContext'
import ProfilePicture from '../components/ProfilePicture'
import RectangleButton from '../components/RectangleButton'

interface Notification {
  notification_id: number;
  type: number; // 1: follow, 2: plan_invite
  status: number; // 1: pending
  sender_username: string;
  sender_id: number;
  sender_pic_url: string;
  created_at: string;
  plan_id: number | null;
  park_name: string | null;
  sport_name: string | null;
  planned_time: string | null;
}

const apiUrl = 'XXX';
const notificationsUrl = `${apiUrl}/XXX/XXX`;
const markReadUrl = `${apiUrl}/XXX/XXX`;
const acceptInviteUrl = `${apiUrl}/XXX/XXX`;
const declineInviteUrl = '';


const Inbox = () => {
  const { userData, setUserData } = useContext(UserContext);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setloading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const unreadNotifications = useMemo(() => {
    return notifications.filter(notif => notif.status !== 2);
  }, [notifications]);

  const fetchNotifications = async (showMainLoader = true) => {
    if (!userData?.user_id) return;
    if (showMainLoader) setloading(true);

    const req_body = {
      method: 'XXX',
      body: JSON.stringify({ XXX: userData.user_id })
    }
    try {
      const res = await fetch(notificationsUrl, req_body);
      const data = await res.json();
      if (res.ok) {
        setNotifications(data.data);
      } else {
        console.error("Failed to fetch notifications:", data.message)
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (showMainLoader) setloading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchNotifications();
    }, [userData])
  );

  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchNotifications(false);
    setIsRefreshing(false);
  };

  const handleDismiss = async (notification_id: number) => {
    setNotifications(prevNotifications =>
      prevNotifications.filter(notif => notif.notification_id !== notification_id)
    );

    try {
      const req_body = {
        method: 'XXX',
        headers: { 'XXXXX': 'XXX/XXX' },
        body: JSON.stringify({ xxx: notification_id, xxx: userData.user_id })
      }
      await fetch(markReadUrl, req_body);
    } catch (err) {
      console.error("Failed to dismiss:", err);
      fetchNotifications(false);
    }
  };

  const handleDecline = (notification_id: number) => {
    handleDismiss(notification_id);

  };

  const handleAccept = async (notification_id: number) => {
    setNotifications(prevNotifications =>
      prevNotifications.filter(notif => notif.notification_id !== notification_id)
    );

    try {
      const req_body = {
        method: 'XXX',
        body: JSON.stringify({ 
          XXX: notification_id,
          XXX: userData.user_id 
        })
      };
      await fetch(acceptInviteUrl, req_body);
      console.log('accept fetch begun...')
    } catch (err) {
      console.error("Failed to accept invite:", err);
      fetchNotifications(false); 
    }
  };

  const renderNotification = ({ item }: { item: Notification }) => {
    const picSource = item.sender_pic_url
      ? { uri: item.sender_pic_url }
      : require('@/assets/images/klogosmall.png');

    // follow Notification (Type 1)
    if (item.type === 1 && item.status != 2) {
      const user_id = userData.user_id ? userData.user_id : -1;
      return (
          <View style={styles.card}>
            <TouchableOpacity onPress={() => router.push({ pathname: "/components/UserProfile", params: { user_id: item.sender_id } })} style={{flexDirection: 'row', alignItems: 'center'}}>
              <ProfilePicture source={picSource} size={50} />
              <Text style={styles.text}>
                <Text style={styles.bold}>{item.sender_username}</Text> started following you.
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => handleDismiss(item.notification_id)} 
              style={styles.dismissButton}
            >
            <Ionicons name="close-outline" size={24} color="gray" />
          </TouchableOpacity>
          </View>
      );
    }

    if (item.type === 2 && item.status != 2) {
      return (
        <View style={[styles.card, styles.inviteCard]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <ProfilePicture source={picSource} size={50} />
            <Text style={styles.text}>
              <Text style={styles.bold}>{item.sender_username}</Text> invited you to play {item.sport_name || 'a game'} at {item.park_name || 'a park'}.
            </Text>
          </View>
          
          <View style={styles.buttonContainer}>
            <RectangleButton onPress={() => handleAccept(item.notification_id)} style={styles.acceptButton}>
              <Text style={{color: "#FFF"}}>
                Accept
              </Text>
            </RectangleButton>
            <RectangleButton onPress={() => handleDecline(item.notification_id)} style={styles.declineButton}>
              <Text style={{color: "#FFF"}}>
                Decline
              </Text>
            </RectangleButton>
          </View>
        </View>
      );
    }

    return null;
  }
  
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: 'white', padding: 10}}>
      <View style={{}}>
        <Text style={styles.title}>
          Inbox
        </Text>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#F87907" style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={unreadNotifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.notification_id.toString()}
          ListEmptyComponent={
            <Text style={styles.emptyText}>All caught up!</Text>
          }
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={['#F87907']}
            />
          }
        />
      )}

    </SafeAreaView>
  )
}

export default Inbox;

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: 'bold', marginBottom: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  text: {
    flex: 1, 
    marginLeft: 10,
    fontSize: 16
  },
  bold: {
    fontFamily: 'Poppins_700Bold'
  },
  emptyText: {
    textAlign: 'center', 
    marginTop: 50, 
    color: 'gray',
    fontSize: 16
  },
  dismissButton: {
    padding: 5,
    marginLeft: 10,
    position: 'absolute',
    right: 10,
  },
  inviteCard: {
    flexDirection: 'column',
    alignItems: 'stretch',
    width: '100%'
  },
  buttonContainer: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 15
  },
  declineButton: {
    backgroundColor: '#D9D9D9',
    width: '48%',
    height: 40 
  },
  acceptButton: {
    backgroundColor: '#F87907',
    width: '48%',
    height: 40
  },
})