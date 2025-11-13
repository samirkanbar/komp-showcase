import { View, Text, Image, TouchableWithoutFeedback, Keyboard, TouchableOpacity, TextInput, StyleSheet } from 'react-native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons';
import Input from '../../components/Input'
import SafeArea_K from '../../components/SafeArea_K'
import RectangleButton from '../../components/RectangleButton'
import Text_K from '../../components/Text_K'
import { router } from 'expo-router';
import UserContext from '../../contexts/UserContext';

const Register_Username: React.FC = () => {
    const { userData, setUserData } = useContext(UserContext);
    const [username, setUsername] = useState<string>(userData.username || '');
    const [isValidUsername, setIsValidUsername] = useState<boolean>(false);

    useEffect(() => {
        if (username.trim() !== '') {
            setIsValidUsername(true);
        }
    }, [username]);

    const validateUsername = (username: string) => {
        return username.trim().length > 0;
    };
    
    const handleUsernameChange = (text: string) => {
        const sanitizedText = text.replace(/\s/g, '');
        setUsername(sanitizedText);
        setIsValidUsername(validateUsername(sanitizedText));
    };
    
    const handleNext = () => {
        if (isValidUsername) {
            if (setUserData) {
                setUserData((prev: typeof userData) => ({ ...prev, username }));
            }
            router.push('./Register_First');
        } else {
            alert('Please enter a valid username');
        }
    };

    return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={{ 
            flex: 1, 
            justifyContent: 'flex-start',
            alignItems: 'center',
            padding: 16,  
            }}>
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
            <Text_K style={{ fontSize: 25 }}>
                Enter Username
            </Text_K>
            <Text_K style={{ padding: 15, color: '#6D6D6D', textAlign: 'center' }}>
                This is how players will know you on and off the fields and courts.
            </Text_K>
            <Input 
                style={{}}
                placeholder={'Parzival'} 
                secureTextEntry={undefined} 
                value={username} 
                onChangeText={handleUsernameChange}
                disableAutoCorrect={true}
                disableAutoCaps={true}
            >  
            </Input>
            <RectangleButton style={{ backgroundColor: '#F87907' }} onPress={handleNext}>
                    <Text_K style={{ color: '#FFF' }}>
                        Next
                    </Text_K>
            </RectangleButton>
        </SafeAreaView>
    </TouchableWithoutFeedback>
    )
}

export default Register_Username;

export const unstable_settings = {
    gestureEnabled: false,
  };

const styles = StyleSheet.create({
    input: {
      width: 337,
      height: 51,
      borderRadius: 20,
      backgroundColor: '#D9D9D9',
      paddingHorizontal: 10,
      marginBottom: 16
    },
  });