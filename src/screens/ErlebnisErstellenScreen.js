import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme/colors';

export default function ErlebnisErstellenScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Erlebnis erstellen Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    color: colors.text,
    fontWeight: 'bold',
  },
});
