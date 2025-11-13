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

const Register_Last = () => {
    const { userData, setUserData } = useContext(UserContext);
    const [lastName, setLastName] = useState<string>(userData.lastName || '');
    const [isValidLastname, setisValidLastname] = useState<boolean>(false);

    useEffect(() => {
        if (lastName.trim() !== '') {
            setisValidLastname(true);
        }
    }, [lastName]);

    const validateLastName = (firstName: string) => {
        return lastName.trim().length > 0;
    };

    const handleLastNameChange = (text: string) => {
        const sanitizedText = text.replace(/\s/g, '');
        setLastName(sanitizedText);
        setisValidLastname(validateLastName(sanitizedText));
    };

    const handleNext = () => {
        if (isValidLastname) {
            if (setUserData) {
                setUserData((prev: typeof userData) => ({ ...prev, lastName }));
            }
             router.push('./Register_Pass');
        } else {
            alert('Please enter a valid password');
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
            <Text_K style={{ fontSize: 25, marginBottom: 20 }}>
                Enter Last Name
            </Text_K>
            <Input 
                style={{}}
                placeholder={'ex: Kanbar'} 
                secureTextEntry={undefined} 
                value={lastName} 
                onChangeText={handleLastNameChange}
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

export default Register_Last;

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