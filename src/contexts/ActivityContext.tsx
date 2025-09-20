"use client";

import { createContext, useContext, useState, ReactNode } from 'react';

interface ActivityContextType {
  refreshKey: number;
  triggerRefresh: () => void;
}

const ActivityContext = createContext<ActivityContextType>({ refreshKey: 0, triggerRefresh: () => {} });

export function ActivityProvider({ children }: { children: ReactNode }) {
  const [refreshKey, setRefreshKey] = useState(0);
  const triggerRefresh = () => setRefreshKey(k => k + 1);
  return (
    <ActivityContext.Provider value={{ refreshKey, triggerRefresh }}>
      {children}
    </ActivityContext.Provider>
  );
}

export const useActivity = () => useContext(ActivityContext); 