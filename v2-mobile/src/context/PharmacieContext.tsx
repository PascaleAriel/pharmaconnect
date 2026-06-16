import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Pharmacie {
  id_pharmacie: number;
  nom: string;
  adresse: string;
  ville: string;
  telephone: string;
  latitude: number;
  longitude: number;
}

interface PharmacieContextType {
  pharmacieActive: Pharmacie | null;
  setPharmacieActive: (pharmacie: Pharmacie | null) => Promise<void>;
  loading: boolean;
}

const PharmacieContext = createContext<PharmacieContextType>({} as PharmacieContextType);

export const PharmacieProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pharmacieActive, setPharmacieActiveState] = useState<Pharmacie | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPharmacie();
  }, []);

  const loadPharmacie = async () => {
    try {
      const stored = await AsyncStorage.getItem('pharmacieActive');
      if (stored) {
        setPharmacieActiveState(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading pharmacie context', error);
    } finally {
      setLoading(false);
    }
  };

  const setPharmacieActive = async (pharmacie: Pharmacie | null) => {
    try {
      setPharmacieActiveState(pharmacie);
      if (pharmacie) {
        await AsyncStorage.setItem('pharmacieActive', JSON.stringify(pharmacie));
      } else {
        await AsyncStorage.removeItem('pharmacieActive');
      }
    } catch (error) {
      console.error('Error saving pharmacie context', error);
    }
  };

  return (
    <PharmacieContext.Provider value={{ pharmacieActive, setPharmacieActive, loading }}>
      {children}
    </PharmacieContext.Provider>
  );
};

export const usePharmacie = () => useContext(PharmacieContext);
