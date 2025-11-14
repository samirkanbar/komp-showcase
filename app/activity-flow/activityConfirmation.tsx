import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native'
import React, { useContext } from 'react'
import LiveActivity from '@/app/live-activity-flow/LiveActivity';
import LiveActivityContext from '@/app/contexts/LiveActivityContext';
import RectangleButton from '@/app/components/RectangleButton';
import { router } from 'expo-router';

const sportNames: any = {
  1: 'Basketball',
  2: 'Volleyball',
  3: 'Pickleball',
  4: 'Tennis',
};

const ActivityConfirmation = () => {

  const { liveActivityData } = useContext(LiveActivityContext)
  const sportName = sportNames[liveActivityData.sport_id]

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={ styles.container }>
        <Text style={styles.title}>Begin {sportName} Session at Tropical Park?</Text>
      </View>
      <View style={{ flex: 1 }}/>
      <View style={ styles.buttonRow }>
        <TouchableOpacity style={ styles.button } onPress={() => {router.push('/live-activity-flow/RecordingScreen')}}>
          <Text style={ styles.buttonText }>Yes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={ styles.button } onPress={() => {router.back()}}>
          <Text style={ styles.buttonText }>No</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

export default ActivityConfirmation

const styles = StyleSheet.create({
    title: {
      fontSize: 35,
      fontWeight: 'bold',
      marginBottom: 10,
    },
    container: {
      padding: 15
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      width: '100%',
    },
    button: {
      borderColor: '#F87907',
      width: 170,
      borderWidth: 1,
      paddingVertical: 16,
      borderRadius: 20,
      marginBottom: 16,
      alignItems: 'center',
    },
    buttonText: {
      color: '#F87907',
      fontWeight: '600',
      fontSize: 25,
    }
});

