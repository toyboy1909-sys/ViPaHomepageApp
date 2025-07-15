import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !username) {
      Alert.alert('Fehler', 'Bitte Email, Passwort und Benutzername eingeben!');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password
      });

      if (error) {
        Alert.alert('Fehler bei der Registrierung', error.message);
        return;
      }

      if (!data || !data.user) {
        Alert.alert('Registrierung fehlgeschlagen', 'Bitte überprüfe deine Daten.');
        return;
      }

      // ✅ Speichere Benutzername und Email in "profiles" Tabelle
      const userId = data.user.id;
      const insertError = await supabase
        .from('profiles')
        .insert([{ id: userId, Benutzername: username, Avatar_URL: '', email }]);

      if (insertError && insertError.error) {
        console.error('Insert Profile Error:', insertError.error);
      }

      Alert.alert(
        'Registrierung erfolgreich!',
        'Bitte bestätige deine E-Mail und logge dich danach ein.'
      );
      navigation.replace('Login');
    } catch (e) {
      console.error('Registrierungs-Fehler:', e);
      Alert.alert('Fehler', 'Es ist ein unerwarteter Fehler aufgetreten.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.innerContainer}>
        <Text style={styles.header}>Registrieren</Text>

        <TextInput
          placeholder="Benutzername"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
          placeholderTextColor={colors.grayDark}
        />

        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholderTextColor={colors.grayDark}
        />

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Passwort"
            value={password}
            onChangeText={setPassword}
            style={styles.passwordInput}
            secureTextEntry={!showPassword}
            placeholderTextColor={colors.grayDark}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-off' : 'eye'}
              size={24}
              color={colors.grayDark}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Bitte warten...' : 'Konto erstellen'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>Schon ein Konto? Einloggen</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  innerContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    backgroundColor: colors.grayLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    color: colors.text,
  },
  passwordContainer: {
    flexDirection: 'row',
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    color: colors.accent,
    textAlign: 'center',
    marginTop: 8,
  },
});
