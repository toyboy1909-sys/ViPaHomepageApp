import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';
import { useFocusEffect } from '@react-navigation/native';

export default function ErlebnisErstellenScreen() {
  const [titel, setTitel] = useState('');
  const [beschreibung, setBeschreibung] = useState('');
  const [ort, setOrt] = useState('');
  const [datum, setDatum] = useState('');
  const [bildUrl, setBildUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [rolle, setRolle] = useState(null);
  const [userId, setUserId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      const fetchRolle = async () => {
        const {
          data: { user },
          error: sessionError,
        } = await supabase.auth.getUser();

        console.log('👤 USER:', user);

        if (sessionError || !user) {
          console.error('Session Error:', sessionError);
          return;
        }

        setUserId(user.id);

        const { data, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Role Load Error:', error.message);
        } else {
          console.log('🧾 NEU GELADENE ROLLE:', data?.role);
          setRolle(data.role);
        }
      };

      fetchRolle();
    }, [])
  );

  const handleSpeichern = async () => {
    if (rolle !== 'premium' && rolle !== 'organizer') {
      Alert.alert('Fehler', 'Nur Premium-Mitglieder oder Veranstalter können Erlebnisse erstellen.');
      return;
    }

    if (!titel || !beschreibung || !ort || !datum) {
      Alert.alert('Fehler', 'Bitte alle Pflichtfelder ausfüllen.');
      return;
    }

    setLoading(true);

    const { error } = await supabase.from('erlebnisse').insert([
      {
        titel,
        beschreibung,
        ort,
        datum,
        bild_url: bildUrl,
        user_id: userId,
      },
    ]);

    setLoading(false);

    if (error) {
      console.error('Insert Fehler:', error.message);
      Alert.alert('Fehler', 'Speichern fehlgeschlagen.');
    } else {
      Alert.alert('Erfolg', 'Erlebnis wurde gespeichert.');
      setTitel('');
      setBeschreibung('');
      setOrt('');
      setDatum('');
      setBildUrl('');
    }
  };

  if (rolle === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (rolle !== 'premium' && rolle !== 'organizer') {
    return (
      <View style={styles.centered}>
        <Text style={styles.warning}>
          Nur Premium-Mitglieder oder Veranstalter dürfen Erlebnisse erstellen.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Erlebnis erstellen</Text>

        <TextInput
          style={styles.input}
          placeholder="Titel"
          value={titel}
          onChangeText={setTitel}
        />
        <TextInput
          style={[styles.input, { height: 100 }]}
          placeholder="Beschreibung"
          value={beschreibung}
          onChangeText={setBeschreibung}
          multiline
        />
        <TextInput
          style={styles.input}
          placeholder="Ort"
          value={ort}
          onChangeText={setOrt}
        />
        <TextInput
          style={styles.input}
          placeholder="Datum (Format: 2025-08-15)"
          value={datum}
          onChangeText={setDatum}
        />
        <TextInput
          style={styles.input}
          placeholder="Bild-URL (optional)"
          value={bildUrl}
          onChangeText={setBildUrl}
        />

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <Button title="Speichern" onPress={handleSpeichern} color={colors.primary} />
        )}

        {/* 👇 Füge DAS hinzu */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </KeyboardAvoidingView>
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
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  warning: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    padding: 40,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});
