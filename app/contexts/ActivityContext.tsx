import React, { createContext, useState } from 'react';

export interface ActivityData {
    activity_id: number,
    sport_id: number,
    poi_id: number,
    description: string,
    date_played: string,
    date_posted: Date,
    duration_minutes: number
    title: string
}

interface ActivityContextType {
  activityData: ActivityData;
  setActivityData: React.Dispatch<React.SetStateAction<ActivityData>>;
}

export const defaultActivityData: ActivityData = {
    activity_id: 0,
    sport_id: 0,
    poi_id: 0,
    description: "",
    date_played: "",
    date_posted: new Date(),
    duration_minutes: 0,
    title: ""
}

const ActivityContext = createContext<ActivityContextType>({
  activityData: defaultActivityData,
  setActivityData: () => {},
});

export const ActivityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activityData, setActivityData] = useState<ActivityData>(defaultActivityData);

  return (
    <ActivityContext.Provider value={{ activityData, setActivityData }}>
      {children}
    </ActivityContext.Provider>
  );
};

export default ActivityContext;