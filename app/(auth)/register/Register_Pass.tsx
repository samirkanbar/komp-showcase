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

const Register_Pass = () => {
    const { userData, setUserData } = useContext(UserContext);
    const [password, setPassword] = useState<string>(userData.password || '');
    const [showPassword, setShowPassword] = useState(false);
    const [isValidPassword, setIsValidPassword] = useState<boolean>(false);

    const togglePasswordVisibility = () => {
        setShowPassword((prev) => !prev);
    };

    useEffect(() => {
        if (password.trim() !== '') {
            setIsValidPassword(true);
        }
    }, [password]);

    const validatePassword = (firstName: string) => {
        return password.trim().length > 0;
    };

    const handlePasswordChange = (text: string) => {
        const sanitizedText = text.replace(/\s/g, '');
        setPassword(sanitizedText);
        setIsValidPassword(validatePassword(sanitizedText));
    };

    const handleNext = () => {
        if (isValidPassword) {
            if (setUserData) {
                setUserData((prev: typeof userData) => ({ ...prev, password }));
            }
             router.push('./Register_City');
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
                Enter Password
            </Text_K>
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: "#676767" }}>
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={handlePasswordChange}
                    autoCorrect={false}
                    autoCapitalize="none"
                />
                <TouchableOpacity onPress={togglePasswordVisibility} style={{}}>
                    <Ionicons
                        name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                        size={24}
                        color="gray"
                        style={{ position: 'absolute',  }}
                    />
                </TouchableOpacity>
            </View>
            <RectangleButton style={{ backgroundColor: '#F87907' }} onPress={handleNext}>
                    <Text_K style={{ color: '#FFF' }}>
                        Next
                    </Text_K>
            </RectangleButton>
        </SafeAreaView>
    </TouchableWithoutFeedback>
    )
}

export default Register_Pass;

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