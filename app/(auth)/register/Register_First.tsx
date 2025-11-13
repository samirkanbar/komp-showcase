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

const Register_First = () => {
    const { userData, setUserData } = useContext(UserContext);
    const [firstname, setFirstName] = useState<string>(userData.firstname || '');
    const [isValidFirstName, setIsValidFirstName] = useState<boolean>(false);

    useEffect(() => {
        if (firstname.trim() !== '') {
            setIsValidFirstName(true);
        }
    }, [firstname]);

    const validateFirstName = (firstName: string) => {
        return firstName.trim().length > 0;
    };

    const handleFirstNameChange = (text: string) => {
        const sanitizedText = text.replace(/\s/g, '');
        setFirstName(sanitizedText);
        setIsValidFirstName(validateFirstName(sanitizedText));
    };

    const handleNext = () => {
        if (isValidFirstName || firstname.trim() !== '') {
            if (setUserData) {
                setUserData((prev: typeof userData) => ({ ...prev, firstname }));
            }
            router.push('./Register_Last');
        } else {
            alert('Please enter a valid Firstname');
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
                Enter First Name
            </Text_K>
            <Input 
                style={{}}
                placeholder={'ex: Julia'} 
                secureTextEntry={undefined} 
                value={firstname} 
                onChangeText={handleFirstNameChange}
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

export default Register_First;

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