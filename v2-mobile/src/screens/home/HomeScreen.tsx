import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { pharmaciesAPI, productsAPI } from '../../api/client';
import { colors } from '../../theme/colors';
import * as Location from 'expo-location';

const calcDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

export default function HomeScreen({ navigation }: any) {
  const [searchMode, setSearchMode] = useState<'pharmacie' | 'produit'>('pharmacie');
  const [search, setSearch] = useState('');
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      }
      loadPharmacies();
    })();
  }, []);

  useEffect(() => {
    if (searchMode === 'produit' && search.length >= 2) {
      const timer = setTimeout(() => {
        loadProducts();
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setProducts([]);
    }
  }, [search, searchMode]);

  const loadPharmacies = async () => {
    try {
      const res = await pharmaciesAPI.getAll();
      setPharmacies(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await productsAPI.searchGlobal(search);
      setProducts(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getDistanceText = (lat?: any, lng?: any) => {
    if (!location || !lat || !lng) return null;
    const d = calcDistance(location.lat, location.lng, parseFloat(lat), parseFloat(lng));
    return d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`;
  };

  const filteredPharmacies = pharmacies.filter(p => 
    p.nom.toLowerCase().includes(search.toLowerCase()) || 
    p.ville.toLowerCase().includes(search.toLowerCase())
  );

  const renderPharmacie = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('PharmacyProducts', { id: item.id_pharmacie, nom: item.nom })}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.nom}</Text>
        {getDistanceText(item.latitude, item.longitude) && (
          <Text style={styles.distanceBadge}>{getDistanceText(item.latitude, item.longitude)}</Text>
        )}
      </View>
      <Text style={styles.cardText}>{item.ville}, {item.adresse}</Text>
    </TouchableOpacity>
  );

  const renderProduit = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.nomproduit}</Text>
      <Text style={styles.price}>{Number(item.prixunitaire).toLocaleString()} FCFA</Text>
      {item.pharmacie && (
        <View style={styles.pharmaInfo}>
          <Text style={styles.pharmaName}>{item.pharmacie.nom}</Text>
          {getDistanceText(item.pharmacie.latitude, item.pharmacie.longitude) && (
            <Text style={styles.distanceBadge}>{getDistanceText(item.pharmacie.latitude, item.pharmacie.longitude)}</Text>
          )}
        </View>
      )}
      <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('PharmacyProducts', { id: item.pharmacie?.id_pharmacie, nom: item.pharmacie?.nom })}>
        <Text style={styles.actionText}>Visiter la pharmacie</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PharmaCare</Text>
      </View>
      
      <View style={styles.toggleContainer}>
        <TouchableOpacity 
          style={[styles.toggleBtn, searchMode === 'pharmacie' && styles.toggleBtnActive]} 
          onPress={() => {setSearchMode('pharmacie'); setSearch('');}}
        >
          <Text style={[styles.toggleText, searchMode === 'pharmacie' && styles.toggleTextActive]}>Pharmacies</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.toggleBtn, searchMode === 'produit' && styles.toggleBtnActive]} 
          onPress={() => {setSearchMode('produit'); setSearch('');}}
        >
          <Text style={[styles.toggleText, searchMode === 'produit' && styles.toggleTextActive]}>Produits</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder={searchMode === 'pharmacie' ? "Rechercher une pharmacie..." : "Rechercher un produit..."}
        value={search}
        onChangeText={setSearch}
      />

      {loading && searchMode === 'pharmacie' ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={searchMode === 'pharmacie' ? filteredPharmacies : products}
          keyExtractor={(item) => (searchMode === 'pharmacie' ? item.id_pharmacie.toString() : item.id_produit.toString())}
          renderItem={searchMode === 'pharmacie' ? renderPharmacie : renderProduit}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>Aucun résultat.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { color: colors.surface, fontSize: 24, fontWeight: 'bold' },
  toggleContainer: { flexDirection: 'row', padding: 20, paddingBottom: 10, gap: 10 },
  toggleBtn: { flex: 1, padding: 10, borderRadius: 20, alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  toggleBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  toggleText: { color: colors.textMuted, fontWeight: 'bold' },
  toggleTextActive: { color: colors.surface },
  searchInput: { marginHorizontal: 20, backgroundColor: colors.surface, padding: 15, borderRadius: 10, borderWidth: 1, borderColor: colors.border, fontSize: 16 },
  card: { backgroundColor: colors.surface, padding: 15, borderRadius: 10, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  cardText: { color: colors.textMuted },
  distanceBadge: { backgroundColor: colors.primaryLight, color: colors.primary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, fontSize: 12, fontWeight: 'bold', overflow: 'hidden' },
  price: { color: colors.primary, fontWeight: 'bold', fontSize: 16, marginVertical: 5 },
  pharmaInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.background, padding: 10, borderRadius: 8, marginTop: 10 },
  pharmaName: { fontWeight: 'bold', fontSize: 14 },
  actionButton: { backgroundColor: colors.primary, padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  actionText: { color: colors.surface, fontWeight: 'bold' }
});
