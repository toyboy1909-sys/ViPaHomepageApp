import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import colors from '../theme/colors';

export default function MembershipScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Mitgliedschaftspläne</Text>

      <View style={styles.card}>
        <Text style={styles.planTitle}>Free</Text>
        <Text style={styles.planPrice}>0 € / Monat</Text>
        <Text style={styles.planFeatures}>✔ Veranstaltungen sehen</Text>
        <Text style={styles.planFeatures}>✔ Auf Events reagieren</Text>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Aktiviert</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.planTitle}>Premium</Text>
        <Text style={styles.planPrice}>9,99 € / Monat</Text>
        <Text style={styles.planFeatures}>✔ Alle Free-Features</Text>
        <Text style={styles.planFeatures}>✔ Private Nachrichten</Text>
        <Text style={styles.planFeatures}>✔ Keine Werbung</Text>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Jetzt upgraden</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.planTitle}>Veranstalter</Text>
        <Text style={styles.planPrice}>19,99 € / Monat</Text>
        <Text style={styles.planFeatures}>✔ Premium-Features</Text>
        <Text style={styles.planFeatures}>✔ Events erstellen</Text>
        <Text style={styles.planFeatures}>✔ Teilnehmer-Management</Text>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Jetzt upgraden</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    padding: 16,
    alignItems: 'center',
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.grayLight,
    borderRadius: 12,
    padding: 20,
    width: '100%',
    marginBottom: 20,
    elevation: 3,
  },
  planTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 18,
    color: colors.text,
    marginBottom: 12,
  },
  planFeatures: {
    fontSize: 16,
    color: colors.grayDark,
    marginBottom: 6,
  },
  button: {
    marginTop: 12,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
