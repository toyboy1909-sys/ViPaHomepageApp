import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import colors from '../theme/colors';

export default function ProfileScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/ViPaLogo.jpg')}
        style={styles.avatar}
        resizeMode="contain"
      />
      <Text style={styles.username}>Harun TOY</Text>
      <Text style={styles.email}>harun@example.com</Text>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Profil bearbeiten</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.logoutButton]}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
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
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 6,
  },
  email: {
    fontSize: 16,
    color: colors.grayDark,
    marginBottom: 20,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginVertical: 8,
  },
  logoutButton: {
    backgroundColor: colors.error,
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
