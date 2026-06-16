import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ordersAPI } from '../../api/client';
import { colors } from '../../theme/colors';

export default function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadOrders();
    }, [])
  );

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.getClient();
      setOrders(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'EN_ATTENTE': return colors.warning;
      case 'VALIDEE': return colors.info;
      case 'PRET': return colors.primary;
      case 'LIVRE': return colors.primary;
      case 'ANNULEE': return colors.danger;
      default: return colors.secondary;
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>Commande #{item.id_commande}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.statut) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.statut) }]}>
            {item.statut.replace('_', ' ')}
          </Text>
        </View>
      </View>
      
      <View style={styles.cardBody}>
        <Text style={styles.date}>{new Date(item.date_commande).toLocaleDateString('fr-FR')} à {new Date(item.date_commande).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}</Text>
        <Text style={styles.pharmaName}>{item.pharmacie?.nom}</Text>
        <Text style={styles.total}>{Number(item.montant_total).toLocaleString()} FCFA</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Commandes</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id_commande.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: colors.textMuted }}>Vous n'avez passé aucune commande.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { color: colors.surface, fontSize: 24, fontWeight: 'bold' },
  card: { backgroundColor: colors.surface, padding: 15, borderRadius: 10, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 10, marginBottom: 10 },
  orderId: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  cardBody: { gap: 5 },
  date: { color: colors.textMuted, fontSize: 14 },
  pharmaName: { fontWeight: 'bold', color: colors.text, fontSize: 15 },
  total: { color: colors.primary, fontWeight: 'bold', fontSize: 16, marginTop: 5 }
});
