// src/screens/CreateEventScreen.js
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import Screen from '../components/Screen';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function CreateEventScreen({ navigation, route }) {
  const passedUser = route?.params?.user || null;
  const editingEvent = route?.params?.event || null; // wenn gesetzt => Bearbeiten-Modus

  const [user, setUser] = useState(passedUser);
  const [loading, setLoading] = useState(false);

  // Felder – ggf. mit vorhandenen Werten vorfüllen (Bearbeiten)
  const [title, setTitle] = useState(editingEvent?.title || '');
  const [date, setDate] = useState(editingEvent?.date || ''); // ISO yyyy-mm-dd empfohlen
  const [location, setLocation] = useState(editingEvent?.location || '');
  const [category, setCategory] = useState(editingEvent?.category || '');
  const [imageUrl, setImageUrl] = useState(editingEvent?.image_url || '');
  const [description, setDescription] = useState(editingEvent?.description || '');

  const isEditing = useMemo(() => !!editingEvent?.id, [editingEvent]);

  // Nutzer ermitteln, wenn nicht via params übergeben
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (user) return;
      const { data, error } = await supabase.auth.getUser();
      if (!mounted) return;
      if (error) {
        console.warn('auth.getUser error:', error.message);
        return;
      }
      setUser(data?.user ?? null);
    })();
    return () => { mounted = false; };
  }, [user]);

  const validate = () => {
    if (!title || !date || !location || !category) {
      Alert.alert('Fehler', 'Bitte fülle alle Pflichtfelder (Titel, Datum, Ort, Kategorie) aus.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (!user?.id) {
      Alert.alert('Fehler', 'Kein eingeloggter Nutzer gefunden.');
      return;
    }

    setLoading(true);
    try {
      if (isEditing) {
        // UPDATE
        const { error } = await supabase
          .from('events')
          .update({
            title,
            date,
            location,
            category,
            image_url: imageUrl || null,
            description,
          })
          .eq('id', editingEvent.id);

        if (error) throw error;

        Alert.alert('Gespeichert', 'Event wurde aktualisiert.');
        navigation.goBack();
      } else {
        // INSERT
        const payload = {
          title,
          date,
          location,
          category,
          image_url: imageUrl || null,
          description,
          created_by: user.email ?? null,
          organizer_id: user.id, // falls Spalte vorhanden
        };

        const { data, error } = await supabase.from('events').insert([payload]).select().single();
        if (error) throw error;

        // Punkte nur bei NEUEM Event vergeben
        const { error: pointsError } = await supabase.rpc('add_user_points', {
          input_user_id: user.id,
          input_points: 15,
        });
        if (pointsError) {
          console.warn('Punkte RPC fehlgeschlagen:', pointsError.message);
        }

        Alert.alert('Erfolg', 'Event wurde erstellt!');
        navigation.goBack();
      }
    } catch (err) {
      Alert.alert('Fehler', err?.message || 'Unbekannter Fehler beim Speichern.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen padBottom={false}>
      <Text style={styles.header}>{isEditing ? 'Event bearbeiten' : 'Neues Event erstellen'}</Text>

      <TextInput
        placeholder="Titel *"
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        placeholder="Datum (z. B. 2025-09-15) *"
        style={styles.input}
        value={date}
        onChangeText={setDate}
      />

      <TextInput
        placeholder="Ort *"
        style={styles.input}
        value={location}
        onChangeText={setLocation}
      />

      <TextInput
        placeholder="Kategorie (z. B. Konzerte) *"
        style={styles.input}
        value={category}
        onChangeText={setCategory}
      />

      <TextInput
        placeholder="Bild-URL (optional)"
        style={styles.input}
        value={imageUrl}
        onChangeText={setImageUrl}
      />

      <TextInput
        placeholder="Beschreibung (optional)"
        style={[styles.input, styles.multiline]}
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.7 }]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text style={styles.buttonText}>{isEditing ? 'Änderungen speichern' : 'Event speichern'}</Text>
        )}
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 16,
  },
  input: {
    backgroundColor: colors.grayLight,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    color: colors.text,
  },
  multiline: {
    height: 120,
    textAlignVertical: 'top',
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
    fontWeight: '700',
  },
});
