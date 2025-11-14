import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, View } from 'react-native';

export interface SportData {
  sport_name: string;
  sport_id: number
  parks: Park[];
}

export interface Park {
  poi_id: number,
  name: string
  pictureUrl: string,
}

interface SportsMap {
  [sport_id: number]: SportData
}

interface SportContextType {
  sportsMap: Record<number, SportData>
  allParks: Park[]
}

const SportContext = createContext<SportContextType>({
  sportsMap: {},
  allParks: []
});

export const SportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sportsMap, setSportsMap] = useState<Record<number, SportData>>({})
  const [allParks, setAllParks] = useState<Park[]>([]);
  const [loading, setLoading] = useState(true);
  const req_body = {
    method: "XXX",
  }
  const fetchPoiBySportUrl = "XXX";
  const fetchAllPoiUrl = "XXX"

  useEffect(() => {
    const loadSports = async () => {
      try {
        const cached = await AsyncStorage.getItem('sportsMap');
        if (cached) {
          setSportsMap(JSON.parse(cached));
        }

        const res = await fetch(fetchPoiBySportUrl, req_body);
        if (res.ok) {
          const data = await res.json();
          setSportsMap(data.data);
          await AsyncStorage.setItem('sportsMap', JSON.stringify(data.data));
        }
      } catch (err) {
        console.error('Failed to load sports:', err);
      } finally {
        setLoading(false);
      }
    };

    const loadParks = async () => {
      try {
        const cached = await AsyncStorage.getItem('allParks');
        if (cached) {
          setAllParks(JSON.parse(cached));
        }

        const res = await fetch(fetchAllPoiUrl, req_body);
        if (res.ok) {
          const data = await res.json();
          setAllParks(data.data);
          await AsyncStorage.setItem('allParks', JSON.stringify(data.data));
        }
      } catch (err) {
        console.error('Failed to load parks:', err);
      } finally {
        setLoading(false);
      }
    }

    loadSports();
    loadParks()
  }, []);

  if (loading && Object.keys(sportsMap).length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#F87907" />
      </View>
    );
  }

  return (
    <SportContext.Provider value={{ sportsMap, allParks }}>
      {children}
    </SportContext.Provider>
  );
};

export default SportContext;