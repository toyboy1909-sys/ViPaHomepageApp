// src/screens/MembershipScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';
import Screen from '../components/Screen';

export default function MembershipScreen({ navigation }) {
  const [authUser, setAuthUser] = useState(null);
  const [role, setRole] = useState('free');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const user = auth?.user || null;
        setAuthUser(user);
        if (!user?.id) return;
        const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
        setRole(data?.role || 'free');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const upgradeTo = async (newRole) => {
    if (!authUser?.id) return;
    setUpdating(true);
    try {
      const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', authUser.id);
      if (error) throw error;
      setRole(newRole);
      Alert.alert('Erfolg', `Dein Account ist jetzt: ${newRole}`);
      // Optional: zurückspringen oder Tab wechseln
      // navigation.goBack();
    } catch (e) {
      Alert.alert('Fehler', e?.message || 'Upgrade fehlgeschlagen.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { flex: 1, backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Screen>
      <Text style={styles.header}>Mitgliedschaft</Text>
      <Text style={styles.sub}>Aktuelle Rolle: <Text style={{ fontWeight: '800' }}>{role}</Text></Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Free</Text>
        <Text style={styles.li}>• Events entdecken & teilnehmen</Text>
        <Text style={styles.li}>• Punkte sammeln (teilweise)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Premium</Text>
        <Text style={styles.li}>• Alles aus Free</Text>
        <Text style={styles.li}>• Events erstellen</Text>
        <Text style={styles.li}>• Veranstalter bewerten</Text>
        <TouchableOpacity
          style={[styles.button, updating && { opacity: 0.7 }]}
          disabled={updating || role === 'premium' || role === 'organizer'}
          onPress={() => upgradeTo('premium')}
        >
          {updating ? <ActivityIndicator color={colors.buttonText} /> : <Text style={styles.btnText}>
            {role === 'premium' || role === 'organizer' ? 'Bereits aktiv' : 'Jetzt Premium aktivieren'}
          </Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Organizer</Text>
        <Text style={styles.li}>• Premium-Features +</Text>
        <Text style={styles.li}>• Profi-Tools für Veranstalter</Text>
        <TouchableOpacity
          style={[styles.buttonAlt, updating && { opacity: 0.7 }]}
          disabled={updating || role === 'organizer'}
          onPress={() => upgradeTo('organizer')}
        >
          {updating ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Organizer (Demo aktivieren)</Text>}
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 24, fontWeight: '800', color: colors.primary, marginBottom: 8 },
  sub: { fontSize: 14, color: colors.grayDark, marginBottom: 12 },
  card: {
    backgroundColor: colors.grayLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 6 },
  li: { color: colors.text, marginBottom: 4 },
  button: { backgroundColor: colors.primary, paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonAlt: { backgroundColor: '#444', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: colors.buttonText, fontWeight: '800' },
});
