import React from 'react';
import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './HomeScreen';
import ProfileScreen from './ProfileScreen';
import DiscoverScreen from './DiscoverScreen';
import LiveActivity from '../live-activity-flow/LiveActivity';
// import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityProvider } from '@/app/contexts/ActivityContext';
import { Stack } from 'expo-router';
import Activity from './CommunityPage';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import CommunityPage from './CommunityPage';
import SelectSport from '../activity-flow/selectSport';
import Inbox from '../notificationScreens/inbox';

const Tab = createBottomTabNavigator();

const Tabs = () => {
  return (
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#F87907',
          tabBarInactiveTintColor: 'gray',
        }}
      >
        <Tab.Screen
          name="Community"
          component={CommunityPage}
          options={{
            tabBarLabel: () => null,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="trophy-outline" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Discover"
          component={DiscoverScreen}
          options={{
            tabBarLabel: () => null,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="search" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Sport"
          component={SelectSport}
          options={{
            tabBarLabel: () => null,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="add-circle-outline" size={size+5} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Inbox"
          component={Inbox}
          options={{
            tabBarLabel: () => null,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="notifications-outline" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            tabBarLabel: () => null,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
  );
};

export default Tabs;
