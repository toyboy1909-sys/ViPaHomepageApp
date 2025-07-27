import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import colors from '../theme/colors';

export default function EventDetailScreen({ route }) {
  const { event } = route.params;

  const handleJoin = () => {
    Alert.alert('Teilnahme bestätigt!', 'Du hast dich erfolgreich für das Event angemeldet.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        {event?.image_url ? (
          <Image source={{ uri: event.image_url }} style={styles.image} />
        ) : null}

        <Text style={styles.title}>{event?.title || 'Titel fehlt'}</Text>

        <Text style={styles.dateLocation}>
          {event?.date || 'Datum fehlt'} – {event?.location || 'Ort fehlt'}
        </Text>

        <Text style={styles.category}>Kategorie: {event?.category || 'Nicht angegeben'}</Text>

        <Text style={styles.description}>
          {event?.description ? event.description : 'Keine Beschreibung vorhanden.'}
        </Text>

        <TouchableOpacity style={styles.button} onPress={handleJoin}>
          <Text style={styles.buttonText}>Teilnehmen</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },
  dateLocation: {
    fontSize: 16,
    color: colors.grayDark,
    marginBottom: 8,
  },
  category: {
    fontSize: 14,
    color: colors.primary,
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 24,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
