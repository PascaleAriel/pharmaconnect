import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, Dimensions } from 'react-native';
import { usePharmacie } from '../../context/PharmacieContext';
import { panierAPI, ordersAPI } from '../../api/client';
import { colors } from '../../theme/colors';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default function CheckoutScreen({ navigation }: any) {
  const { pharmacieActive } = usePharmacie();
  const [panier, setPanier] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Configuration
  const [deliveryMode, setDeliveryMode] = useState('retrait');
  const [payment, setPayment] = useState('Espèces');
  const [mobileMoneyNumber, setMobileMoneyNumber] = useState('');

  // Delivery details
  const [address, setAddress] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    loadData();
    getLocation();
  }, []);

  const loadData = async () => {
    try {
      const res = await panierAPI.get(pharmacieActive!.id_pharmacie);
      setPanier(res.data);
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', 'Impossible de charger le panier');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const getLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'La géolocalisation est nécessaire pour la livraison.');
      return;
    }
    let loc = await Location.getCurrentPositionAsync({});
    setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
  };

  useEffect(() => {
    if (location && pharmacieActive?.latitude && pharmacieActive?.longitude) {
      setDistance(calculateDistance(Number(pharmacieActive.latitude), Number(pharmacieActive.longitude), location.lat, location.lng));
    }
  }, [location, pharmacieActive]);

  const items = panier?.panier_produit || [];
  const subtotal = items.reduce((s: number, i: any) => s + Number(i.produit?.prixunitaire || 0) * i.quantite, 0);
  const calculatedFee = distance > 0 ? Math.max(500, Math.ceil(distance) * 200) : 0;
  const deliveryFee = deliveryMode === 'livraison' && subtotal < 15000 ? calculatedFee : 0;
  const total = subtotal + deliveryFee;
  const hasOrdonnance = items.some((i: any) => i.produit?.ordonnance_requise);

  const handleSubmitOrder = async () => {
    if (['Orange Money', 'MTN MoMo'].includes(payment) && !mobileMoneyNumber) {
      Alert.alert('Erreur', 'Veuillez saisir votre numéro de téléphone.');
      return;
    }
    
    setSubmitting(true);
    
    if (['Orange Money', 'MTN MoMo'].includes(payment)) {
      // Simuler le traitement du paiement mobile
      await new Promise(r => setTimeout(r, 2500));
    }

    try {
      const orderData = {
        id_pharmacie: pharmacieActive!.id_pharmacie,
        items: items.map((i: any) => ({ id_produit: i.produit.id_produit, quantite: i.quantite })),
        methode_paiement: payment,
        modelivraison: deliveryMode === 'livraison' ? 'livraison' : 'retrait en pharmacie',
        latitude: location?.lat,
        longitude: location?.lng,
        adresse_detaillee: addressDetail,
        notes_livraison: deliveryNotes,
      };
      await ordersAPI.create(orderData);
      await panierAPI.clear(pharmacieActive!.id_pharmacie);
      
      Alert.alert('Commande confirmée ! 🎉', 'Votre commande a été enregistrée avec succès.', [
         { text: 'OK', onPress: () => navigation.navigate('Commandes') }
      ]);
    } catch (err: any) {
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur lors de la commande');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      {/* Progress */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>Étape {step} sur 3</Text>
      </View>

      {/* Step 1: Delivery Mode */}
      {step === 1 && (
        <View>
          <Text style={styles.title}>Mode de réception</Text>
          
          <TouchableOpacity 
            style={[styles.optionCard, deliveryMode === 'retrait' && styles.optionCardActive]} 
            onPress={() => setDeliveryMode('retrait')}
          >
            <Ionicons name="business" size={32} color={deliveryMode === 'retrait' ? colors.primary : colors.textMuted} />
            <Text style={styles.optionTitle}>Retrait en pharmacie</Text>
            <Text style={styles.optionSub}>Récupérez votre commande directement à {pharmacieActive?.nom}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.optionCard, deliveryMode === 'livraison' && styles.optionCardActive]} 
            onPress={() => setDeliveryMode('livraison')}
          >
            <Ionicons name="bicycle" size={32} color={deliveryMode === 'livraison' ? colors.primary : colors.textMuted} />
            <Text style={styles.optionTitle}>Livraison à domicile</Text>
            <Text style={styles.optionSub}>Faites-vous livrer. {subtotal >= 15000 ? 'Gratuit !' : 'Frais calculés selon la distance.'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnPrimary} onPress={() => setStep(2)}>
            <Text style={styles.btnPrimaryText}>Continuer</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Step 2: Delivery Details & Cart Summary */}
      {step === 2 && (
        <View>
          {deliveryMode === 'livraison' && (
            <View style={styles.section}>
              <Text style={styles.title}>Détails de livraison</Text>
              
              <View style={styles.mapContainer}>
                {location ? (
                  <MapView
                    style={styles.map}
                    initialRegion={{
                      latitude: location.lat,
                      longitude: location.lng,
                      latitudeDelta: 0.05,
                      longitudeDelta: 0.05,
                    }}
                    onPress={(e) => setLocation({lat: e.nativeEvent.coordinate.latitude, lng: e.nativeEvent.coordinate.longitude})}
                  >
                    <Marker coordinate={{latitude: location.lat, longitude: location.lng}} />
                    {pharmacieActive?.latitude && (
                       <Marker 
                         coordinate={{latitude: Number(pharmacieActive.latitude), longitude: Number(pharmacieActive.longitude)}} 
                         pinColor={colors.primary}
                         title={pharmacieActive.nom}
                       />
                    )}
                  </MapView>
                ) : (
                  <View style={[styles.map, {justifyContent: 'center', alignItems:'center'}]}><ActivityIndicator /></View>
                )}
                {distance > 0 && (
                   <View style={[styles.distanceBadge, distance > 30 && {backgroundColor: colors.danger}]}>
                     <Text style={{color: 'white', fontWeight: 'bold'}}>
                       {distance > 30 ? `Hors zone (${distance.toFixed(1)} km)` : `Distance: ${distance.toFixed(1)} km | Frais: ${deliveryFee} FCFA`}
                     </Text>
                   </View>
                )}
              </View>

              <TextInput style={styles.input} placeholder="Quartier, rue..." value={address} onChangeText={setAddress} />
              <TextInput style={styles.input} placeholder="Précisions (bâtiment...)" value={addressDetail} onChangeText={setAddressDetail} />
              <TextInput style={styles.input} placeholder="Notes pour le livreur" value={deliveryNotes} onChangeText={setDeliveryNotes} />
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.title}>Récapitulatif</Text>
            {items.map((item: any) => (
              <View key={item.id_produit} style={styles.summaryRow}>
                <Text style={styles.summaryText}>{item.quantite}x {item.produit.nomproduit}</Text>
                <Text style={styles.summaryPrice}>{(item.quantite * item.produit.prixunitaire).toLocaleString()} FCFA</Text>
              </View>
            ))}
            {deliveryFee > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>Frais de livraison</Text>
                <Text style={styles.summaryPrice}>{deliveryFee.toLocaleString()} FCFA</Text>
              </View>
            )}
            <View style={[styles.summaryRow, { borderTopWidth: 1, paddingTop: 10, marginTop: 10, borderColor: colors.border }]}>
              <Text style={[styles.summaryText, { fontWeight: 'bold' }]}>Total</Text>
              <Text style={[styles.summaryPrice, { fontWeight: 'bold', fontSize: 18, color: colors.primary }]}>{total.toLocaleString()} FCFA</Text>
            </View>
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.btnSecondary} onPress={() => setStep(1)}><Text style={styles.btnSecondaryText}>Retour</Text></TouchableOpacity>
            <TouchableOpacity 
              style={[styles.btnPrimary, {flex: 1, marginLeft: 10}, (deliveryMode === 'livraison' && (!location || distance > 30)) && {opacity: 0.5}]} 
              onPress={() => setStep(3)}
              disabled={deliveryMode === 'livraison' && (!location || distance > 30)}
            >
              <Text style={styles.btnPrimaryText}>Vers le paiement</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Step 3: Payment */}
      {step === 3 && (
        <View>
          <Text style={styles.title}>Paiement</Text>

          <TouchableOpacity style={[styles.paymentCard, payment === 'Espèces' && styles.paymentCardActive]} onPress={() => setPayment('Espèces')}>
            <Ionicons name="cash" size={24} color={payment === 'Espèces' ? colors.primary : colors.textMuted} />
            <Text style={styles.paymentText}>Espèces à la réception</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.paymentCard, payment === 'Orange Money' && styles.paymentCardActive]} onPress={() => setPayment('Orange Money')}>
            <Ionicons name="phone-portrait" size={24} color={payment === 'Orange Money' ? '#ff6600' : colors.textMuted} />
            <Text style={styles.paymentText}>Orange Money</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.paymentCard, payment === 'MTN MoMo' && styles.paymentCardActive]} onPress={() => setPayment('MTN MoMo')}>
            <Ionicons name="phone-portrait" size={24} color={payment === 'MTN MoMo' ? '#ffcc00' : colors.textMuted} />
            <Text style={styles.paymentText}>MTN Mobile Money</Text>
          </TouchableOpacity>

          {['Orange Money', 'MTN MoMo'].includes(payment) && (
            <View style={styles.mobileMoneyInput}>
              <Text style={styles.inputLabel}>Numéro {payment}</Text>
              <TextInput 
                style={styles.input} 
                placeholder="6xx xxx xxx" 
                keyboardType="phone-pad"
                value={mobileMoneyNumber}
                onChangeText={setMobileMoneyNumber}
              />
              <Text style={styles.hint}>Une demande de confirmation sera envoyée sur ce numéro.</Text>
            </View>
          )}

          {hasOrdonnance && (
            <View style={styles.warningBox}>
              <Ionicons name="warning" size={24} color={colors.warning} />
              <Text style={styles.warningText}>Votre commande nécessite une ordonnance. Veuillez la présenter à la livraison ou au comptoir.</Text>
            </View>
          )}

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.btnSecondary} onPress={() => setStep(2)} disabled={submitting}><Text style={styles.btnSecondaryText}>Retour</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.btnPrimary, {flex: 1, marginLeft: 10}]} onPress={handleSubmitOrder} disabled={submitting}>
              {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.btnPrimaryText}>Confirmer et Payer</Text>}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  progressContainer: { marginBottom: 20, alignItems: 'center' },
  progressText: { color: colors.textMuted, fontWeight: 'bold' },
  title: { fontSize: 22, fontWeight: 'bold', color: colors.text, marginBottom: 20 },
  section: { marginBottom: 30 },
  optionCard: { backgroundColor: colors.surface, padding: 20, borderRadius: 15, marginBottom: 15, borderWidth: 2, borderColor: 'transparent', alignItems: 'center' },
  optionCardActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  optionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginTop: 10 },
  optionSub: { color: colors.textMuted, textAlign: 'center', marginTop: 5 },
  btnPrimary: { backgroundColor: colors.primary, padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnPrimaryText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  btnSecondary: { backgroundColor: colors.surface, padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: colors.border },
  btnSecondaryText: { color: colors.text, fontWeight: 'bold', fontSize: 16 },
  btnRow: { flexDirection: 'row', marginTop: 20 },
  mapContainer: { height: 200, borderRadius: 15, overflow: 'hidden', marginBottom: 15, position: 'relative' },
  map: { width: '100%', height: '100%' },
  distanceBadge: { position: 'absolute', bottom: 10, left: 10, right: 10, backgroundColor: colors.primary, padding: 10, borderRadius: 10, alignItems: 'center' },
  input: { backgroundColor: colors.surface, padding: 15, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 10, fontSize: 16 },
  inputLabel: { fontWeight: 'bold', color: colors.text, marginBottom: 5 },
  hint: { fontSize: 12, color: colors.textMuted, marginTop: 5 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  summaryText: { color: colors.text, fontSize: 16 },
  summaryPrice: { color: colors.text, fontSize: 16, fontWeight: 'bold' },
  paymentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 15, borderRadius: 10, marginBottom: 10, borderWidth: 2, borderColor: 'transparent' },
  paymentCardActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  paymentText: { fontSize: 16, fontWeight: 'bold', marginLeft: 15 },
  mobileMoneyInput: { backgroundColor: colors.surface, padding: 15, borderRadius: 10, marginTop: 10 },
  warningBox: { flexDirection: 'row', backgroundColor: colors.warning + '20', padding: 15, borderRadius: 10, marginTop: 20, alignItems: 'center' },
  warningText: { flex: 1, color: '#856404', marginLeft: 10, fontSize: 14 }
});
