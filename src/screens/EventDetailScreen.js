import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import colors from '../theme/colors';

export default function EventDetailScreen({ route, navigation }) {
  const { event } = route.params || {
    event: {
      title: 'Open Air Festival 2025',
      date: '15.08.2025',
      location: 'Berlin',
      description:
        'Erlebe ein unvergessliches Festival mit Top-Acts und coolen Vibes. Foodtrucks, Chill-Areas und mehr!',
      image: 'https://via.placeholder.com/400x200.png?text=Event+Bild',
    },
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={{ uri: event.image }} style={styles.image} />

      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.dateLocation}>
        {event.date} – {event.location}
      </Text>

      <Text style={styles.description}>{event.description}</Text>

      <TouchableOpacity style={styles.button} onPress={() => alert('Teilgenommen!')}>
        <Text style={styles.buttonText}>Teilnehmen</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    padding: 16,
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
