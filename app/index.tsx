import { useContext, useEffect } from 'react';
import { router, useRouter } from 'expo-router';
import UserContext from './contexts/UserContext';
import LiveActivity from './live-activity-flow/LiveActivity';
import LiveActivityContext from './contexts/LiveActivityContext';

export default function Index() {
  const { userData, setUserData } = useContext(UserContext);
  const { liveActivityData, setLiveActivityData } = useContext(LiveActivityContext);
  const navigation = useRouter();

  const fetchData = async (username: string) => {
    const req_body = {
        method: "XXX",
        body: JSON.stringify({ XXX })
    };
    const fullAPIUrl = "XXX";

    try {
        const response = await fetch(fullAPIUrl, req_body);
        const data = await response.json();
        console.log("RAW API RESPONSE:", data);

        if(response.ok) {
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
            }));
            console.log('live data: ', liveActivityData);
        } else {
            console.error('Failed to fetch profile data:', data);
        }
    } catch (error) {
        console.error('Error fetching profile data:', error);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (userData.isLoggedIn) {
        if(liveActivityData.status) {
          router.replace('/(live_activity)')
        } else {
          fetchData(userData.username ?? '')
          router.replace('/(tabs)');
        }
      } else {
        router.replace('/(auth)/LoginScreen');
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, []);

  return null;
}
