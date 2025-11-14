import React, { createContext, useState } from 'react';

export interface CommunityData {
    community_id: number,
    name: string;
    admin_id: number;
    header_image: string;
    is_public: number;
}

interface CommunityContextType {
  communityData: CommunityData;
  setCommunityData: React.Dispatch<React.SetStateAction<CommunityData>>;
}

export const defaultCommunityData: CommunityData = {
    community_id: -1,
    name: '',
    admin_id: -1,
    header_image: '',
    is_public: -1,
}

const CommunityContext = createContext<CommunityContextType>({
  communityData: defaultCommunityData,
  setCommunityData: () => {},
});

export const CommunityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [communityData, setCommunityData] = useState<CommunityData>(defaultCommunityData);

  return (
    <CommunityContext.Provider value={{ communityData, setCommunityData }}>
      {children}
    </CommunityContext.Provider>
  );
};

export default CommunityContext;