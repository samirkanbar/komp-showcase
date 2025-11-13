import React, { useContext, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import {
    TouchableOpacity,
    View,
    Text,
    Image,
    TouchableWithoutFeedback,
    Keyboard,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../components/Input';
import RectangleButton from '../components/RectangleButton';
import SafeArea_K from '../components/SafeArea_K';
import Text_K from '../components/Text_K';
import { router } from 'expo-router';
import UserContext from '@/app/contexts/UserContext';

const LoginScreen = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(false);
    const { userData, setUserData } = useContext(UserContext);

    const handleLogin = async () => {
        setLoading(true);
        const req_body = { 
            method: "XXX", 
            body: JSON.stringify({ "XXX": username, "XXX": password }) 
        };
        const fullAPIUrl = "XXX";
        try {
            const response = await fetch(fullAPIUrl, req_body);
            const data = await response.json()

            if (response.ok) {
                await AsyncStorage.setItem('token', data.token);
                await AsyncStorage.setItem('username', username);

                const storedToken = await AsyncStorage.getItem('token');
                console.log('Token saved: ', storedToken);

                setIsLoggedIn(true);
                await fetchData(username);
                router.replace('/(tabs)');
            } else {
                alert(data.message || 'Invalid login credentials.');
                console.log(data.message);
            }
        } catch (error) {
            console.error('Login error: ', error);
            alert('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchData = async (username: string) => {
        const req_body = {
            method: "XXX",
            body: JSON.stringify({ username })
        };
        const fullAPIUrl = "XXX";

        try {
            const response = await fetch(fullAPIUrl, req_body);
            const data = await response.json();

            if(response.ok) {
                const arr = data.data;
                setUserData(prev => ({
                    XXX
                }));

                console.log('Profile saved to context:', arr);
            } else {
                console.error('Failed to fetch profile data:', data);
            }
        } catch (error) {
            console.error('Error fetching profile data:', error);
        }
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} style={{ flex: 1 }}>
            <SafeArea_K>
                <Image
                    style={{ marginBottom: 10, height: 90, width: 400 }}
                    source={require('../../assets/images/kompfulllogo.png')}
                />
                <Input
                    style={{ marginBottom: 25 }}
                    placeholder="Username"
                    value={username}
                    onChangeText={(text: string) => setUsername(text.replace(/\s/g, ''))}
                    secureTextEntry={undefined}
                    disableAutoCaps={false}
                    disableAutoCorrect={false}
                />
                <Input
                    style={{ marginBottom: 25 }}
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />
                {
                loading ? (
                    <ActivityIndicator size="large" color="#F87907" style={{ marginBottom: 20 }} />
                ) : (
                    <TouchableOpacity
                        style={[styles.signInButton, { opacity: loading ? 0.6 : 1 }]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        <Text_K style={{ color: '#FFF' }}>Sign in</Text_K>
                    </TouchableOpacity>
                )
                }
                <View style={{ flexDirection: 'row', position: 'absolute', bottom: 50 }}>
                    <Text_K style={{ color: '#6D6D6D' }}>Don't have an account?</Text_K>
                    <TouchableOpacity
                        onPress={() => router.push('/(auth)/Register/Register_Username')}
                        disabled={loading}
                        style={{ opacity: loading ? 0.5 : 1 }}
                    >
                        <Text_K style={{ marginLeft: 5, color: 'rgba(0, 122, 255, 0.50)' }}>
                            Register here!
                        </Text_K>
                    </TouchableOpacity>
                </View>
            </SafeArea_K>
        </TouchableWithoutFeedback>
    );
};

export default LoginScreen;

const styles = StyleSheet.create({
    forgotTextWrapper: {
        width: '100%',
        alignItems: 'flex-end',
        paddingHorizontal: 30,
    },
    forgotButton: {
        color: 'rgba(0, 122, 255, 0.50)',
        textAlign: 'right',
        fontSize: 13,
        lineHeight: 22.88,
        letterSpacing: -0.438,
        marginBottom: 16,
    },
    signInButton: {
        width: 180,
        height: 41,
        borderRadius: 12,
        backgroundColor: '#F87907',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
});
