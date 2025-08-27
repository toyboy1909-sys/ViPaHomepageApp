import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../components/Screen';

export default function ErlebnisErstellenScreen({ navigation }) {
  const [titel, setTitel] = useState('');
  const [beschreibung, setBeschreibung] = useState('');
  const [ort, setOrt] = useState('');
  const [datum, setDatum] = useState('');         // z.B. 2025-08-15
  const [bildUrl, setBildUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const [rolle, setRolle] = useState(null);       // 'free' | 'premium' | 'organizer' | null (lädt)
  const [userId, setUserId] = useState(null);

  // Rolle & User laden, wenn Screen fokussiert
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          const { data: auth } = await supabase.auth.getUser();
          const user = auth?.user || null;
          if (!active) return;

          if (!user?.id) {
            setUserId(null);
            setRolle('free');
            return;
          }

          setUserId(user.id);

          const { data } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle();

          const r = data?.role || 'free';
          setRolle(r);
          console.log('🧾 NEU GELADENE ROLLE:', r);
        } catch (e) {
          console.warn('Role Load Error:', e?.message);
          setRolle('free');
        }
      })();
      return () => { active = false; };
    }, [])
  );

  const isPrivileged = rolle === 'premium' || rolle === 'organizer';

  const validate = () => {
    if (!titel || !beschreibung || !ort || !datum) {
      Alert.alert('Fehler', 'Bitte alle Pflichtfelder ausfüllen.');
      return false;
    }
    // Optional: ganz grob prüfen, ob Datum yyyy-mm-dd ähnelt
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(datum).trim())) {
      Alert.alert('Hinweis', 'Bitte Datum im Format YYYY-MM-DD angeben (z. B. 2025-08-15).');
      return false;
    }
    return true;
  };

  const handleSpeichern = async () => {
    if (!isPrivileged) {
      Alert.alert('Hinweis', 'Nur Premium oder Veranstalter dürfen erstellen.');
      navigation.navigate('Mitgliedschaft');
      return;
    }
    if (!validate()) return;
    if (!userId) {
      Alert.alert('Fehler', 'Kein Benutzer gefunden.');
      return;
    }

    setLoading(true);
    try {
      // ⚠️ Deine Tabelle heißt hier bewusst 'erlebnisse' (nicht 'events')
      const { error } = await supabase.from('erlebnisse').insert([{
        titel,
        beschreibung,
        ort,
        datum,
        bild_url: bildUrl || null,
        user_id: userId,
      }]);

      if (error) throw error;

      // Punkte geben (+15) – weich ignorieren, falls RPC nicht existiert
      const { error: pointsErr } = await supabase.rpc('add_user_points', {
        input_user_id: userId,
        input_points: 15,
      });
      if (pointsErr) console.warn('add_user_points fehlgeschlagen:', pointsErr.message);

      Alert.alert('Erfolg', 'Erlebnis wurde gespeichert.');
      // Formular zurücksetzen
      setTitel(''); setBeschreibung(''); setOrt(''); setDatum(''); setBildUrl('');
      // Optional: zu „Meine erstellten Erlebnisse/Events“ springen
      // navigation.navigate('MyCreatedEvents');
    } catch (e) {
      console.error('Insert Fehler:', e?.message);
      Alert.alert('Fehler', e?.message || 'Speichern fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  };

  // Ladeanzeige, solange Rolle noch nicht ermittelt
  if (rolle === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Gate für Free-User
  if (!isPrivileged) {
    return (
      <View style={styles.centered}>
        <Text style={styles.warning}>
          Nur Premium-Mitglieder oder Veranstalter dürfen Erlebnisse erstellen.
        </Text>
        <TouchableOpacity style={styles.gotoMembership} onPress={() => navigation.navigate('Mitgliedschaft')}>
          <Text style={styles.gotoMembershipText}>Mitgliedschaft ansehen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Tab-Screen: `Screen` ohne padBottom-Flag (Standard true → Platz für Tabbar/+)
  return (
    <Screen contentContainerStyle={styles.container} keyboardOffset={100}>
      <Text style={styles.heading}>Erlebnis erstellen</Text>

      <TextInput
        style={styles.input}
        placeholder="Titel *"
        value={titel}
        onChangeText={setTitel}
        placeholderTextColor={colors.grayDark}
      />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Beschreibung *"
        value={beschreibung}
        onChangeText={setBeschreibung}
        placeholderTextColor={colors.grayDark}
        multiline
      />
      <TextInput
        style={styles.input}
        placeholder="Ort *"
        value={ort}
        onChangeText={setOrt}
        placeholderTextColor={colors.grayDark}
      />
      <TextInput
        style={styles.input}
        placeholder="Datum (YYYY-MM-DD) *"
        value={datum}
        onChangeText={setDatum}
        placeholderTextColor={colors.grayDark}
      />
      <TextInput
        style={styles.input}
        placeholder="Bild-URL (optional)"
        value={bildUrl}
        onChangeText={setBildUrl}
        placeholderTextColor={colors.grayDark}
      />

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.7 }]}
        onPress={handleSpeichern}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color={colors.buttonText} />
          : <Text style={styles.buttonText}>Speichern</Text>}
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: colors.background,
    flexGrow: 1,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.grayLight,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    color: colors.text,
  },
  multiline: {
    height: 120,
    textAlignVertical: 'top',
  },
  warning: {
    fontSize: 16,
    color: '#ff3b30',
    textAlign: 'center',
    padding: 24,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  gotoMembership: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 12,
  },
  gotoMembershipText: {
    color: colors.buttonText,
    fontWeight: '800',
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
