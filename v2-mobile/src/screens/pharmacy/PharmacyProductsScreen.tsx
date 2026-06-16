import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { productsAPI } from '../../api/client'; // Need to add addItem to api/client.ts later, or use panierAPI
import { colors } from '../../theme/colors';

// Mock panier API since we haven't added it to client.ts yet
import { apiClient } from '../../api/client';
const panierAPI = {
  addItem: (pharmacieId: number, id_produit: number, quantite: number) => apiClient.post(`/panier/${pharmacieId}/items`, { id_produit, quantite }),
};

export default function PharmacyProductsScreen({ route, navigation }: any) {
  const { id, nom } = route.params;
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await productsAPI.getAll(id);
      setProducts(res.data);
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', 'Impossible de charger les produits');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId: number) => {
    try {
      await panierAPI.addItem(id, productId, 1);
      Alert.alert('Succès', 'Produit ajouté au panier');
    } catch (e) {
      Alert.alert('Erreur', 'Impossible d\'ajouter au panier');
    }
  };

  const renderProduit = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{item.nomproduit}</Text>
        <Text style={styles.price}>{Number(item.prixunitaire).toLocaleString()} FCFA</Text>
        <Text style={styles.stock}>En stock: {item.quantite_stock}</Text>
      </View>
      <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item.id_produit)}>
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{nom}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id_produit.toString()}
          renderItem={renderProduit}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>Aucun produit disponible.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
  backButton: { marginRight: 15 },
  backText: { color: colors.surface, fontSize: 24, fontWeight: 'bold' },
  headerTitle: { color: colors.surface, fontSize: 20, fontWeight: 'bold', flex: 1 },
  card: { backgroundColor: colors.surface, padding: 15, borderRadius: 10, marginBottom: 15, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  price: { color: colors.primary, fontWeight: 'bold', fontSize: 16, marginVertical: 5 },
  stock: { color: colors.textMuted, fontSize: 12 },
  addButton: { backgroundColor: colors.primaryLight, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  addButtonText: { color: colors.primary, fontSize: 24, fontWeight: 'bold', marginTop: -2 }
});
