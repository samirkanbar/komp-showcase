import React, { useContext, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SafeArea_K from '../../components/SafeArea_K';
import UserContext from '../../contexts/UserContext';
import RectangleButton from '../../components/RectangleButton';
import Text_K from '../../components/Text_K';
import { router, useNavigation } from 'expo-router';

const ProfileCreated = () => {
  const { userData, setUserData } = useContext(UserContext);
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();

  const createUser = async () => {
    setLoading(true);

    const userDataString = JSON.stringify({
      first_name: userData.firstname,
      last_name: userData.lastName,
      username: userData.username,
      password: userData.password,
      city: userData.city,
      state: userData.state
    });

    const req_body = {
      method: "XXX",
      body: userDataString
    };

    const fullAPIUrl = "XXX";

    try {
      const response = await fetch(fullAPIUrl, req_body);
      const data = await response.json();

      if (response.ok) {
        setUserData((prevState: any) => ({
          ...prevState,
          isLoggedIn: true,
        }));
        console.log('User created: ', data);
        router.replace('/(tabs)');
      }
  
      else {
        throw new Error(`Error: ${response.statusText}`);
      }

    } catch (error) {
        console.error("Error creating user:", error);
        alert("Failed to create user. Please try again.");
    } finally {
        setLoading(false);
    }
  };
  
  return (
    <SafeArea_K>
      <TouchableOpacity 
          style={{ 
              position: 'absolute',
              left: 16,
              top: 50 
          }}
          onPress={router.back}
      >
          <Ionicons name="chevron-back-outline" size={30} color={'#6D6D6D'} />
      </TouchableOpacity>
      {loading ? (
        <ActivityIndicator size="large" color="#F87907" />
      ) : (
        <RectangleButton
          onPress={createUser}
          style={{
            backgroundColor: '#F87907',
            opacity: loading ? 0.6 : 1,
            paddingVertical: 10,
            paddingHorizontal: 20,
            marginBottom: 20,
          }}
          disabled={loading}
        >
          <Text_K style={{ color: '#FFF' }}>
            Finish Profile!
          </Text_K>
        </RectangleButton>
      )}
    </SafeArea_K>
  );
};

export default ProfileCreated;