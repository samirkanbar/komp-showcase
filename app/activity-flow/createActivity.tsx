import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import React, { useContext, useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import ActivityContext from '@/app/contexts/ActivityContext';
import defaultActivityData from '@/app/contexts/ActivityContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import UserContext from '@/app/contexts/UserContext';
import Input from '@/app/components/Input';
import DatePicker from 'react-native-date-picker';
import RectangleButton from '@/app/components/RectangleButton';
import Text_K from '@/app/components/Text_K';
import SafeArea_K from '@/app/components/SafeArea_K';
import { router } from 'expo-router';

const sportNames: any = {
  1: 'Basketball',
  2: 'Volleyball',
  3: 'Pickleball',
  4: 'Tennis',
};

const CreateActivity = () => {
  const { activityData, setActivityData } = useContext(ActivityContext);
  const { userData } = useContext(UserContext);
  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [timeDuration, setTimeDuration] = useState(new Date(0, 0, 0, 0, 30));
  const [durationOpen, setDurationOpen] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const sportName = sportNames[activityData.sport_id] || 'Sport';

  useFocusEffect(
    useCallback(() => {
      return () => {
        // setActivityData(defaultActivityData);
      };
    }, [])
  );

  const onChangeDate = (event: any, selectedDate: any) => {
    if(selectedDate || testOpen) {
      setDate(selectedDate);
      setActivityData((prev) => ({
        ...prev,
        date_played: selectedDate.toISOString().split('T')[0],
      }));
    }
  };

  const handleSubmit = async () => {
    const payload = {
      XXX: userData.user_id,
      XXX: activityData.sport_id,
      XXX: activityData.poi_id || null,
      XXX: activityData.duration_minutes,
      XXX: activityData.date_played,
      XXX: activityData.title,
      XXX: activityData.description,
    };

    console.log('Attempting to send payload:', payload);

    if (!activityData.title || !activityData.description || !activityData.date_played || !activityData.duration_minutes) {
      console.log('Missing required fields.');
      return;
    }

    try {
      const res = await fetch('XXX', {
        method: 'XXX',
        headers: {
          'XXX': 'XXX',
        },
        body: JSON.stringify(payload),
      });
      

      const data = await res.json();
      console.log('API Response:', data);
      router.replace('/(tabs)/ProfileScreen');
    } catch (err) {
      console.error('Failed to post activity:', err);
    }
  };

  return (
    <SafeArea_K style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Activity</Text>

        <Text style={styles.label}>Title</Text>
        <Input
          style={{ marginBottom: 20 }}
          placeholder={sportName}
          value={activityData.title}
          onChangeText={(text: any) => setActivityData((prev) => ({ ...prev, title: text }))}
          secureTextEntry={undefined}
          disableAutoCaps={false}
          disableAutoCorrect={false}
        />

        <Text style={styles.label}>Description</Text>
        <Input
          style={{ marginBottom: 20, height: 100, textAlignVertical: 'top', padding: 12 }}
          placeholder="Did you win? Did you lose? How did it go?!"
          value={activityData.description}
          onChangeText={(text: any) => setActivityData((prev) => ({ ...prev, description: text }))}
          multiline
          numberOfLines={4}
          secureTextEntry={undefined}
          disableAutoCaps={false}
          disableAutoCorrect={false}
        />

        <Text style={styles.label}>Date</Text>
        <TouchableOpacity style={styles.dateSelector} onPress={() => setOpen(true)}>
          <Text style={styles.dateText}>
            {date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          </Text>
        </TouchableOpacity>

        <DatePicker
          modal
          open={open}
          date={date}
          mode="date"
          confirmText=""
          cancelText=""
          onConfirm={(selectedDate) => {
            setOpen(false);
            setDate(selectedDate);
            setActivityData((prev) => ({ ...prev, date_played: selectedDate.toISOString().split('T')[0] }));
          }}
          onCancel={() => setOpen(false)}
        />

        <Text style={styles.label}>Duration</Text>
        <TouchableOpacity style={styles.dateSelector} onPress={() => setDurationOpen(true)}>
          <Text style={styles.dateText}>{`${timeDuration.getHours()}h ${timeDuration.getMinutes()}m`}</Text>
        </TouchableOpacity>

        <DatePicker
          modal
          open={durationOpen}
          date={timeDuration}
          mode="time"
          locale="en_GB"
          confirmText=""
          cancelText=""
          onConfirm={(selectedTime) => {
            setDurationOpen(false);
            setTimeDuration(selectedTime);
            const totalMinutes = selectedTime.getHours() * 60 + selectedTime.getMinutes();
            setActivityData((prev) => ({ ...prev, duration_minutes: totalMinutes }));
          }}
          onCancel={() => setDurationOpen(false)}
        />
      </View>

      <RectangleButton style={styles.nextButton} onPress={handleSubmit}>
        <Text_K style={{ color: '#FFF' }}>Post Activity</Text_K>
      </RectangleButton>

    </SafeArea_K>
  );
};

export default CreateActivity;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 15,
  },
  label: {
    fontSize: 20,
    marginBottom: 10,
  },
  content: {
    flex: 1,
  },
  nextButton: {
    backgroundColor: '#F87907',
    marginTop: 20,
  },
  dateSelector: {
    padding: 12,
    backgroundColor: '#D9D9D9',
    borderRadius: 20,
    height: 51,
    marginBottom: 20,
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
});
