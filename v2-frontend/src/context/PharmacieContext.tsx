import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Pharmacie {
  id_pharmacie: number;
  nom: string;
  adresse?: string;
  ville?: string;
  telephone?: string;
  image_path?: string;
}

interface PharmacieContextType {
  pharmacieActive: Pharmacie | null;
  setPharmacieActive: (pharmacie: Pharmacie) => void;
  clearPharmacie: () => void;
}

const PharmacieContext = createContext<PharmacieContextType | null>(null);

export const usePharmacie = () => {
  const context = useContext(PharmacieContext);
  if (!context) throw new Error('usePharmacie must be used within PharmacieProvider');
  return context;
};

export const PharmacieProvider = ({ children }: { children: ReactNode }) => {
  const [pharmacieActive, setPharmacieActiveState] = useState<Pharmacie | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem('pharmacieActive');
    if (saved) {
      try {
        setPharmacieActiveState(JSON.parse(saved));
      } catch { /* ignore */ }
    }
  }, []);

  const setPharmacieActive = (pharmacie: Pharmacie) => {
    setPharmacieActiveState(pharmacie);
    sessionStorage.setItem('pharmacieActive', JSON.stringify(pharmacie));
  };

  const clearPharmacie = () => {
    setPharmacieActiveState(null);
    sessionStorage.removeItem('pharmacieActive');
  };

  return (
    <PharmacieContext.Provider value={{ pharmacieActive, setPharmacieActive, clearPharmacie }}>
      {children}
    </PharmacieContext.Provider>
  );
};
