import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, View } from 'react-native';

interface UserData {
  username?: string;
  user_id?: number;
  firstname?: string;
  lastName?: string;
  email?: string;
  password?: string;
  city?: string;
  state?: string;
  isLoggedIn?: boolean;
  numFans?: number;
  numFollowing?: number;
  numActivities?: number;
  profilePictureUrl?: string;
}

interface UserContextType {
  userData: UserData;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
}

const defaultUserData: UserData = {
  username: '',
  user_id: -1,
  firstname: '',
  lastName: '',
  email: '',
  password: '',
  isLoggedIn: false,
};

const UserContext = createContext<UserContextType>({
  userData: defaultUserData,
  setUserData: () => {},
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userData, setUserData] = useState<UserData>(defaultUserData);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const username = await AsyncStorage.getItem('username');
        const fullAPIUrl = 'https://p5z0ws7ybg.execute-api.us-east-1.amazonaws.com/users/fetchData';
        const req_body = {
          method: 'POST',
          body: JSON.stringify({ username })
        }
        if (token && username) {
          const response = await fetch(fullAPIUrl, req_body);
          const data = await response.json()

          const arr = data.data;
          setUserData({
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
            profilePictureUrl: arr[9] || null
          });
        }
      } catch (err) {
        console.error('Auto-login failed:', err);
      } finally {
        setLoadingUser(false);
      }
    };

    restoreSession();
  }, []);

  if (loadingUser) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#F87907" />
      </View>
    );
  }

  return (
    <UserContext.Provider value={{ userData, setUserData }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;
