import { useState, useRef, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type LapData = {
  time: string;
  lap: number;
};

const padStart = (num: number) => num.toString().padStart(2, "0");

const formatMs = (milliseconds: number) => {
  let seconds = Math.floor(milliseconds / 1000);
  let minutes = Math.floor(seconds / 60);
  let hours = Math.floor(minutes / 60);

  minutes = minutes % 60;
  seconds = seconds % 60;
  const ms = Math.floor((milliseconds % 1000) / 10);

  let str = `${padStart(minutes)}:${padStart(seconds)}.${padStart(ms)}`;
  if (hours > 0) str = `${padStart(hours)}:${str}`;

  return str;
};

const ASYNC_KEYS = {
  timeWhenLastStopped: "useStopWatch::timeWhenLastStopped",
  isRunning: "useStopWatch::isRunning",
  startTime: "useStopWatch::startTime",
  laps: "useStopWatch::laps",
  hasEverStarted: "useStopWatch::hasEverStarted", // 👈 new key
};

export const useStopWatch = () => {
  const [time, setTime] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [timeWhenLastStopped, setTimeWhenLastStopped] = useState<number>(0);
  const [laps, setLaps] = useState<number[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [hasEverStarted, setHasEverStarted] = useState(false);

  const interval = useRef<ReturnType<typeof setInterval> | null>(null);

  // 🔹 Load from storage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const persistedValues = await AsyncStorage.multiGet([
          ASYNC_KEYS.timeWhenLastStopped,
          ASYNC_KEYS.isRunning,
          ASYNC_KEYS.startTime,
          ASYNC_KEYS.laps,
          ASYNC_KEYS.hasEverStarted,
        ]);

        const [
          persistedTimeWhenLastStopped,
          persistedIsRunning,
          persistedStartTime,
          persistedLaps,
          persistedHasEverStarted,
        ] = persistedValues;

        setTimeWhenLastStopped(
          persistedTimeWhenLastStopped[1]
            ? parseInt(persistedTimeWhenLastStopped[1])
            : 0
        );
        setIsRunning(persistedIsRunning[1] === "true");
        setStartTime(
          persistedStartTime[1] ? parseInt(persistedStartTime[1]) : 0
        );
        setLaps(persistedLaps[1] ? JSON.parse(persistedLaps[1]) : []);
        setHasEverStarted(persistedHasEverStarted[1] === "true");

        setDataLoaded(true);
      } catch (e) {
        console.log("error loading persisted data", e);
        setDataLoaded(true);
      }
    };
    loadData();
  }, []);

  // 🔹 Persist to storage
  useEffect(() => {
    if (!dataLoaded) return;

    const persist = async () => {
      try {
        await AsyncStorage.multiSet([
          [ASYNC_KEYS.timeWhenLastStopped, timeWhenLastStopped.toString()],
          [ASYNC_KEYS.isRunning, isRunning.toString()],
          [ASYNC_KEYS.startTime, startTime.toString()],
          [ASYNC_KEYS.laps, JSON.stringify(laps)],
          [ASYNC_KEYS.hasEverStarted, hasEverStarted.toString()],
        ]);
      } catch (e) {
        console.log("error persisting data", e);
      }
    };
    persist();
  }, [timeWhenLastStopped, isRunning, startTime, laps, hasEverStarted, dataLoaded]);

  // 🔹 Tick handler
  useEffect(() => {
    if (startTime > 0) {
      interval.current = setInterval(() => {
        setTime(Date.now() - startTime + timeWhenLastStopped);
      }, 50);
    } else {
      if (interval.current) {
        clearInterval(interval.current);
        interval.current = null;
      }
    }

    return () => {
      if (interval.current) {
        clearInterval(interval.current);
        interval.current = null;
      }
    };
  }, [startTime, timeWhenLastStopped]);

  // 🔹 First-load logic
  useEffect(() => {
    if (!dataLoaded) return;

    setTime(timeWhenLastStopped);

    if (!hasEverStarted) {
      // brand new → auto start once
      setIsRunning(true);
      setStartTime(Date.now());
      setHasEverStarted(true);
    } else if (isRunning) {
      // restoring while running → continue
      if (startTime === 0) {
        setStartTime(Date.now());
      }
    }
  }, [dataLoaded]);

  // --- Controls ---
  const start = () => {
    setIsRunning(true);
    setStartTime(Date.now());
    setHasEverStarted(true);
  };

  const stop = () => {
    setIsRunning(false);
    setStartTime(0);
    setTimeWhenLastStopped(time);
    setMinutes(Math.floor((Math.floor(time / 1000)) / 60));
  };

  const reset = () => {
    setIsRunning(false);
    setStartTime(0);
    setTimeWhenLastStopped(0);
    setTime(0);
    setLaps([]);
    setHasEverStarted(false);
  };

  const lap = () => {
    setLaps((laps) => [time, ...laps]);
  };

  // --- Lap analysis ---
  let slowestLapTime: number | undefined;
  let fastestLapTime: number | undefined;

  const formattedLapData: LapData[] = laps.map((l, index) => {
    const previousLap = laps[index + 1] || 0;
    const lapTime = l - previousLap;

    if (!slowestLapTime || lapTime > slowestLapTime) {
      slowestLapTime = lapTime;
    }
    if (!fastestLapTime || lapTime < fastestLapTime) {
      fastestLapTime = lapTime;
    }

    return {
      time: formatMs(lapTime),
      lap: laps.length - index,
    };
  });

  return {
    start,
    stop,
    reset,
    lap,

    isRunning,
    time: formatMs(time),
    minutes: Math.floor(time / 1000 / 60),

    laps: formattedLapData,
    currentLapTime: laps[0] ? formatMs(time - laps[0]) : formatMs(time),
    hasStarted: hasEverStarted,
    slowestLapTime: formatMs(slowestLapTime || 0),
    fastestLapTime: formatMs(fastestLapTime || 0),

    dataLoaded,
  };
};
