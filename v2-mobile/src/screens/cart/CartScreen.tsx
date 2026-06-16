import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { usePharmacie } from '../../context/PharmacieContext';
import { panierAPI, ordersAPI } from '../../api/client';
import { colors } from '../../theme/colors';

export default function CartScreen({ navigation }: any) {
  const { pharmacieActive } = usePharmacie();
  const [panier, setPanier] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      if (pharmacieActive) {
        loadPanier();
      } else {
        setLoading(false);
      }
    }, [pharmacieActive])
  );

  const loadPanier = async () => {
    setLoading(true);
    try {
      const res = await panierAPI.get(pharmacieActive!.id_pharmacie);
      setPanier(res.data);
    } catch (e) {
      console.error(e);
      setPanier(null);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: number, currentQty: number, change: number) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;
    try {
      await panierAPI.updateItem(pharmacieActive!.id_pharmacie, productId, newQty);
      loadPanier();
    } catch (e) {
      Alert.alert('Erreur', 'Impossible de modifier la quantité');
    }
  };

  const removeItem = async (productId: number) => {
    try {
      await panierAPI.removeItem(pharmacieActive!.id_pharmacie, productId);
      loadPanier();
    } catch (e) {
      Alert.alert('Erreur', 'Impossible de supprimer le produit');
    }
  };

  const checkout = () => {
    if (!panier || panier.panier_produit.length === 0) return;
    navigation.navigate('Checkout');
  };

  if (!pharmacieActive) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
        <Text style={{ textAlign: 'center', color: colors.textMuted, fontSize: 16 }}>
          Veuillez sélectionner une pharmacie depuis l'accueil pour voir votre panier.
        </Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{item.produit.nomproduit}</Text>
        <Text style={styles.price}>{Number(item.produit.prixunitaire).toLocaleString()} FCFA</Text>
        <Text style={styles.totalItemPrice}>Total: {Number(item.produit.prixunitaire * item.quantite).toLocaleString()} FCFA</Text>
      </View>
      <View style={styles.actions}>
        <View style={styles.qtyControls}>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id_produit, item.quantite, -1)}>
            <Text style={styles.qtyBtnText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.qtyText}>{item.quantite}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id_produit, item.quantite, 1)}>
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.removeBtn} onPress={() => removeItem(item.id_produit)}>
           <Text style={styles.removeBtnText}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mon Panier</Text>
        <Text style={styles.headerSubtitle}>{pharmacieActive.nom}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
      ) : !panier || !panier.panier_produit || panier.panier_produit.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.textMuted, fontSize: 16 }}>Votre panier est vide.</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={panier.panier_produit}
            keyExtractor={(item) => item.id_produit.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ padding: 20 }}
          />
          <View style={styles.footer}>
             <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total à payer</Text>
                <Text style={styles.totalValue}>
                   {Number(panier.panier_produit.reduce((acc: number, item: any) => acc + (item.produit.prixunitaire * item.quantite), 0)).toLocaleString()} FCFA
                </Text>
             </View>
             <TouchableOpacity style={styles.checkoutBtn} onPress={checkout}>
                <Text style={styles.checkoutBtnText}>Commander</Text>
             </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { color: colors.surface, fontSize: 24, fontWeight: 'bold' },
  headerSubtitle: { color: colors.primaryLight, fontSize: 14, marginTop: 5 },
  card: { backgroundColor: colors.surface, padding: 15, borderRadius: 10, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  cardInfo: { marginBottom: 10 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  price: { color: colors.textMuted, fontSize: 14, marginVertical: 2 },
  totalItemPrice: { color: colors.primary, fontWeight: 'bold', fontSize: 14 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  qtyControls: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background, borderRadius: 20, overflow: 'hidden' },
  qtyBtn: { paddingHorizontal: 15, paddingVertical: 5, backgroundColor: colors.primaryLight },
  qtyBtnText: { fontSize: 18, fontWeight: 'bold', color: colors.primary },
  qtyText: { paddingHorizontal: 15, fontSize: 16, fontWeight: 'bold' },
  removeBtn: { padding: 5 },
  removeBtnText: { color: colors.danger, fontSize: 14 },
  footer: { backgroundColor: colors.surface, padding: 20, borderTopWidth: 1, borderTopColor: colors.border, paddingBottom: 30 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  totalLabel: { fontSize: 16, color: colors.textMuted },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: colors.primary },
  checkoutBtn: { backgroundColor: colors.primary, padding: 15, borderRadius: 10, alignItems: 'center' },
  checkoutBtnText: { color: colors.surface, fontSize: 16, fontWeight: 'bold' }
});
