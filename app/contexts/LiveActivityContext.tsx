import React, { createContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LiveActivityData {
    // title: string;
    // description: string;
    // start_time: string;
    // is_active: boolean;
    activity_id?: number;
    sport_id?: number;
    poi_id?: number;
    start_time?: string;
    end_time?: string;
    status?: boolean;
  }

export interface PlanningActivityData {
  planning_id: number;
  poi_id?: number;
  sport_id?: number;
  planned_time?: string;
}

interface LiveActivityContextType {
  liveActivityData: LiveActivityData;
  setLiveActivityData: React.Dispatch<React.SetStateAction<LiveActivityData>>;
  planningActivityData: PlanningActivityData;
  setPlanningActivityData: React.Dispatch<React.SetStateAction<PlanningActivityData>>;
}

export const defaultLiveSessionData: LiveActivityData = {
    activity_id: 0,
    sport_id: 0,
    poi_id: 0,
    start_time: "",
    end_time: "",
    status: false
    // title: "",
    // description: "",
    // start_time: "",
    // is_active: false,
  };

export const defaultPlanningData: PlanningActivityData = {
    planning_id: 0,  
    poi_id: 0,
    sport_id: 0,
    planned_time: "",
}
  

const LiveActivityContext = createContext<LiveActivityContextType>({
  liveActivityData: defaultLiveSessionData,
  setLiveActivityData: () => {},
  planningActivityData: defaultPlanningData,
  setPlanningActivityData: () => {}
});

export const LiveActivityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [liveActivityData, setLiveActivityData] = useState<LiveActivityData>(defaultLiveSessionData);
  const [planningActivityData, setPlanningActivityData] = useState<PlanningActivityData>(defaultPlanningData);
  useEffect(() => {
    const restoreSession = async () => {
      try {
        let savedActivityData = await AsyncStorage.getItem('liveActivityData');
        if (savedActivityData) {
          const activityData = JSON.parse(savedActivityData);
          setLiveActivityData(activityData); // restores whole object
        }
      } catch (err) {
        console.error('Restore live session failed:', err);
      }
    };

    restoreSession();
  }, []);

  return (
    <LiveActivityContext.Provider 
      value={{
        liveActivityData,
        setLiveActivityData,
        planningActivityData,
        setPlanningActivityData
      }} >
      {children}
    </LiveActivityContext.Provider>
  );
};

export default LiveActivityContext;