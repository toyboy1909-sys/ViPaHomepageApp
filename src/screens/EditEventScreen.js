import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { supabase } from '../supabase/supabaseClient';
import { getCurrentUser } from '../utils/getCurrentUser';
import colors from '../theme/colors';

export default function EditEventScreen({ route, navigation }) {
  const { event } = route.params;

  const [title, setTitle] = useState(event.title || '');
  const [location, setLocation] = useState(event.location || '');
  const [date, setDate] = useState(event.date || '');
  const [category, setCategory] = useState(event.category || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title || !location || !date || !category) {
      Alert.alert('Bitte alle Felder ausfüllen');
      return;
    }

    const user = await getCurrentUser();
    if (!user) return;

    setLoading(true);

    const { error } = await supabase
      .from('events')
      .update({
        title,
        location,
        date,
        category,
      })
      .eq('id', event.id)
      .eq('created_by', user.id);

    setLoading(false);

    if (error) {
      Alert.alert('Fehler beim Speichern:', error.message);
    } else {
      Alert.alert('Event wurde aktualisiert');
      navigation.goBack();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Titel</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} />

      <Text style={styles.label}>Ort</Text>
      <TextInput style={styles.input} value={location} onChangeText={setLocation} />

      <Text style={styles.label}>Datum</Text>
      <TextInput
        style={styles.input}
        value={date}
        onChangeText={setDate}
        placeholder="YYYY-MM-DD"
      />

      <Text style={styles.label}>Kategorie</Text>
      <TextInput style={styles.input} value={category} onChangeText={setCategory} />

      <TouchableOpacity
        style={[styles.button, loading && { backgroundColor: colors.grayDark }]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Speichern...' : 'Änderungen speichern'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
  },
  label: {
    fontSize: 16,
    color: colors.text,
    marginTop: 12,
  },
  input: {
    backgroundColor: colors.grayLight,
    padding: 10,
    borderRadius: 8,
    color: colors.text,
    marginTop: 4,
  },
  button: {
    marginTop: 20,
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: colors.buttonText,
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
