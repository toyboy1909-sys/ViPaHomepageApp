import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { supabase } from '../supabase/supabase'; // passe ggf. den Pfad an
import colors from '../theme/colors';

export default function ErlebnisErstellenScreen() {
  const [titel, setTitel] = useState('');
  const [beschreibung, setBeschreibung] = useState('');
  const [ort, setOrt] = useState('');
  const [datum, setDatum] = useState('');
  const [bildUrl, setBildUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSpeichern = async () => {
    setLoading(true);

    // Session holen
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError || !session) {
      Alert.alert('Fehler', 'Du bist nicht eingeloggt.');
      setLoading(false);
      return;
    }

    const user_id = session.user.id;

    const { error } = await supabase.from('erlebnisse').insert({
      titel,
      beschreibung,
      ort,
      datum,
      bild_url: bildUrl,
      user_id,
    });

    setLoading(false);

    if (error) {
      Alert.alert('Fehler', 'Beim Speichern ist ein Fehler aufgetreten.');
      console.error(error);
    } else {
      Alert.alert('Erfolg', 'Erlebnis erfolgreich gespeichert!');
      setTitel('');
      setBeschreibung('');
      setOrt('');
      setDatum('');
      setBildUrl('');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Erlebnis erstellen</Text>

      <TextInput placeholder="Titel" value={titel} onChangeText={setTitel} style={styles.input} />
      <TextInput placeholder="Beschreibung" value={beschreibung} onChangeText={setBeschreibung} style={styles.input} multiline />
      <TextInput placeholder="Ort" value={ort} onChangeText={setOrt} style={styles.input} />
      <TextInput placeholder="Datum (YYYY-MM-DD)" value={datum} onChangeText={setDatum} style={styles.input} />
      <TextInput placeholder="Bild-URL" value={bildUrl} onChangeText={setBildUrl} style={styles.input} />

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <Button title="Erlebnis speichern" onPress={handleSpeichern} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: colors.background,
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border || '#ccc',
    padding: 10,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: colors.input || '#fff',
    color: colors.text,
  },
});
