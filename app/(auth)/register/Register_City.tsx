import {
  View,
  Text,
  Keyboard,
  TouchableWithoutFeedback,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ListRenderItem,
} from 'react-native';
import React, { useState, useEffect, useContext } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import UserContext from '../../contexts/UserContext';
import Text_K from '../../components/Text_K';
import Input from '../../components/Input';
import RectangleButton from '../../components/RectangleButton';

type City = {
  city: string;
  state: string;
};

const cityData: City[] = [
  { city: 'Miami', state: 'FL' },
  { city: 'Miami Gardens', state: 'FL' },
  { city: 'Orlando', state: 'FL' },
  { city: 'Tampa', state: 'FL' },
  { city: 'New York', state: 'NY' },
  { city: 'Los Angeles', state: 'CA' },
  { city: 'Chicago', state: 'IL' },
  { city: 'San Francisco', state: 'CA' },
  { city: 'Tallahassee', state: 'FL' },
  { city: 'Atlanta', state: 'GA' },
];

const Register_City = () => {
  const { userData, setUserData } = useContext(UserContext);
  const [query, setQuery] = useState<string>('');
  const [filteredCities, setFilteredCities] = useState<City[]>([]);
  const [selected, setSelected] = useState<boolean>(false);

  useEffect(() => {
    if (query.length > 0 && !selected) {
      const results = cityData.filter((item) =>
        item.city.toLowerCase().startsWith(query.toLowerCase())
      );
      setFilteredCities(results);
    } else {
      setFilteredCities([]);
    }
  }, [query, selected]);

  const handleSelect = (cityObj: City) => {
    setQuery(`${cityObj.city}, ${cityObj.state}`);
    setSelected(true);

    if (setUserData) {
      setUserData((prev) => ({
        ...prev,
        city: cityObj.city,
        state: cityObj.state,
      }));
    }
  };

  const handleNext = () => {
    if (!selected) {
      alert('Please select a valid city from the list.');
      return;
    }
    router.push('./ProfileCreated');
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={router.back}>
          <Ionicons name="chevron-back-outline" size={30} color="#6D6D6D" />
        </TouchableOpacity>

        <Text_K style={{ fontSize: 25, marginBottom: 20 }}>Enter Your City</Text_K>

        <View style={styles.inputWrapper}>
          <Input
            placeholder="Start typing your city..."
            value={query}
            onChangeText={(text: any) => {
              setQuery(text);
              setSelected(false);
            }}
            secureTextEntry={undefined}
            style={undefined}
          />
          {filteredCities.length > 0 && !selected && (
            <View style={styles.dropdown}>
              <FlatList
                data={filteredCities}
                keyExtractor={(item, index) => `${item.city}-${index}`}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.option}
                    onPress={() => handleSelect(item)}
                  >
                    <Text>{item.city}, {item.state}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
        </View>

        <RectangleButton style={{ backgroundColor: '#F87907' }} onPress={handleNext}>
          <Text_K style={{ color: '#FFF' }}>Next</Text_K>
        </RectangleButton>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

export default Register_City;

export const unstable_settings = {
  gestureEnabled: false,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 16,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    top: 50,
  },
  dropdown: {
    position: 'absolute',
    backgroundColor: '#FFF',
    top: 60,
    width: '100%',
    zIndex: 1,
    borderRadius: 10,
    padding: 8,
    maxHeight: 150,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderBottomColor: '#ccc',
    borderBottomWidth: 0.5,
  },
  inputWrapper: {
    width: '100%',
    alignItems: 'center',
  },
});
