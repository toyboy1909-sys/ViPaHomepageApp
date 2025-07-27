import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function CreateEventScreen({ navigation, route }) {
  const { user } = route.params;

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async () => {
    if (!title || !date || !location || !category) {
      Alert.alert('Fehler', 'Bitte fülle alle Pflichtfelder aus.');
      return;
    }

    const { error } = await supabase.from('events').insert([
      {
        title,
        date,
        location,
        category,
        image_url: imageUrl,
        description,
        created_by: user.email,
        organizer_id: user.id, // Falls du organizer_id speicherst (optional)
      },
    ]);

    if (error) {
      Alert.alert('Fehler beim Speichern', error.message);
    } else {
      // Punkte vergeben: +15
      const { error: pointsError } = await supabase.rpc('add_user_points', {
        input_user_id: user.id,
        input_points: 15,
      });

      if (pointsError) {
        console.error('Punkte konnten nicht gespeichert werden:', pointsError.message);
      }

      Alert.alert('Erfolg', 'Event wurde erstellt!');
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Neues Event erstellen</Text>

        <TextInput
          placeholder="Titel *"
          style={styles.input}
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          placeholder="Datum (z. B. 2025-09-15) *"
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
          placeholder="Kategorie (z. B. Konzerte) *"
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
          style={[styles.input, { height: 100 }]}
          multiline
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Event speichern</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
  },
  input: {
    backgroundColor: colors.grayLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
