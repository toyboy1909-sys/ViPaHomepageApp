// src/screens/EditEventScreen.js
import React, { useEffect, useMemo, useState } from 'react';
import { Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import Screen from '../components/Screen';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function EditEventScreen({ navigation, route }) {
  const incomingEvent = route?.params?.event || null;     // bevorzugt direktes Event-Objekt
  const eventId = route?.params?.eventId || incomingEvent?.id || null;

  const [loading, setLoading] = useState(!incomingEvent);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState(incomingEvent?.title || '');
  const [date, setDate] = useState(incomingEvent?.date || '');
  const [location, setLocation] = useState(incomingEvent?.location || '');
  const [category, setCategory] = useState(incomingEvent?.category || '');
  const [imageUrl, setImageUrl] = useState(incomingEvent?.image_url || '');
  const [description, setDescription] = useState(incomingEvent?.description || '');

  useEffect(() => {
    // Falls nur die ID kam: Event aus DB laden
    (async () => {
      if (incomingEvent || !eventId) { setLoading(false); return; }
      const { data, error } = await supabase.from('events').select('*').eq('id', eventId).maybeSingle();
      if (error) {
        Alert.alert('Fehler', 'Event konnte nicht geladen werden.');
      } else if (data) {
        setTitle(data.title || '');
        setDate(data.date || '');
        setLocation(data.location || '');
        setCategory(data.category || '');
        setImageUrl(data.image_url || '');
        setDescription(data.description || '');
      }
      setLoading(false);
    })();
  }, [eventId, incomingEvent]);

  const validate = () => {
    if (!title || !date || !location || !category) {
      Alert.alert('Fehler', 'Bitte fülle alle Pflichtfelder aus.');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    if (!eventId) {
      Alert.alert('Fehler', 'Keine Event-ID gefunden.');
      return;
    }
    setSaving(true);
    try {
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
        .eq('id', eventId);

      if (error) throw error;

      Alert.alert('Gespeichert', 'Event wurde aktualisiert.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Fehler', e?.message || 'Update fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Screen padBottom={false}>
        <ActivityIndicator size="large" color={colors.primary} />
      </Screen>
    );
  }

  return (
    <Screen padBottom={false}>
      <Text style={styles.header}>Event bearbeiten</Text>

      <TextInput placeholder="Titel *" style={styles.input} value={title} onChangeText={setTitle} />
      <TextInput placeholder="Datum (z. B. 2025-09-15) *" style={styles.input} value={date} onChangeText={setDate} />
      <TextInput placeholder="Ort *" style={styles.input} value={location} onChangeText={setLocation} />
      <TextInput placeholder="Kategorie (z. B. Konzerte) *" style={styles.input} value={category} onChangeText={setCategory} />
      <TextInput placeholder="Bild-URL (optional)" style={styles.input} value={imageUrl} onChangeText={setImageUrl} />
      <TextInput
        placeholder="Beschreibung (optional)"
        style={[styles.input, styles.multiline]}
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity style={[styles.button, saving && { opacity: 0.7 }]} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color={colors.buttonText} /> : <Text style={styles.buttonText}>Änderungen speichern</Text>}
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 22, fontWeight: '700', color: colors.primary, marginBottom: 16 },
  input: { backgroundColor: colors.grayLight, padding: 12, borderRadius: 10, marginBottom: 12, color: colors.text },
  multiline: { height: 120, textAlignVertical: 'top' },
  button: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  buttonText: { color: colors.buttonText, fontSize: 16, fontWeight: '700' },
});
