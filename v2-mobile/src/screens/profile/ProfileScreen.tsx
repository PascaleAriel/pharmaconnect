import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mon Profil</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.prenom?.[0] || ''}{user?.nom?.[0] || ''}
            </Text>
          </View>
          <Text style={styles.name}>{user?.prenom} {user?.nom}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Téléphone</Text>
            <Text style={styles.infoValue}>{user?.telephone || 'Non renseigné'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Adresse</Text>
            <Text style={styles.infoValue}>{user?.adresse || 'Non renseignée'}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { color: colors.surface, fontSize: 24, fontWeight: 'bold' },
  content: { flex: 1, padding: 20 },
  avatarContainer: { alignItems: 'center', marginBottom: 30 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  avatarText: { fontSize: 36, fontWeight: 'bold', color: colors.primary },
  name: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  email: { fontSize: 16, color: colors.textMuted, marginTop: 5 },
  infoSection: { backgroundColor: colors.surface, borderRadius: 15, padding: 15, marginBottom: 30, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  infoRow: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: colors.border },
  infoLabel: { fontSize: 14, color: colors.textMuted, marginBottom: 5 },
  infoValue: { fontSize: 16, color: colors.text },
  logoutButton: { backgroundColor: colors.danger + '20', padding: 15, borderRadius: 10, alignItems: 'center' },
  logoutText: { color: colors.danger, fontSize: 16, fontWeight: 'bold' }
});
