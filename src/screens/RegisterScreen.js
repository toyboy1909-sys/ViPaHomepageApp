import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert('Fehler', 'Bitte Email und Passwort eingeben!');
      return;
    }

    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        Alert.alert('Fehler bei der Registrierung', signUpError.message);
        return;
      }

      const user = signUpData.user;

      // Fallback: Falls user direkt nicht da, Session holen
      let userId = user?.id;
      if (!userId) {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
          Alert.alert('Fehler', 'Registrierung erfolgreich, aber Nutzer-ID konnte nicht ermittelt werden.');
          return;
        }
        userId = sessionData.session.user.id;
      }

      // Profil in Tabelle speichern
      const { error: insertError } = await supabase.from('profiles').insert({
        id: userId, // muss mit der Spalte `id` in deiner profiles-Tabelle übereinstimmen
        email: email,
      });

      if (insertError) {
        Alert.alert('Profil-Fehler', 'Registrierung erfolgreich, aber Profil konnte nicht gespeichert werden.');
        console.error('Insert error:', insertError);
      }

      Alert.alert(
        'Registrierung erfolgreich!',
        'Bitte bestätige deine E-Mail und logge dich danach ein.'
      );
      navigation.replace('Login');
    } catch (err) {
      console.error('Registrierungsfehler:', err);
      Alert.alert('Fehler', 'Es ist ein unerwarteter Fehler aufgetreten.');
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

        <TouchableOpacity style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>Konto erstellen</Text>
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
