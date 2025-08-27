import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';
import Screen from '../components/Screen';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !username) {
      Alert.alert('Fehler', 'Bitte Email, Passwort und Benutzername eingeben!');
      return;
    }

    try {
      setLoading(true);

      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        Alert.alert('Fehler bei der Registrierung', signUpError.message);
        return;
      }

      let userId = signUpData?.user?.id;

      // Falls keine Session/User direkt zurückkommt (E-Mail-Bestätigung aktiv)
      if (!userId) {
        const { data: sessionData } = await supabase.auth.getSession();
        userId = sessionData?.session?.user?.id || null;
      }

      // Profil anlegen (wenn ID bekannt)
      if (userId) {
        const { error: insertError } = await supabase.from('profiles').insert({
          id: userId,
          email,
          username,
          role: 'free',
        });
        if (insertError) {
          console.error('Insert error:', insertError);
          Alert.alert(
            'Profil-Fehler',
            'Registrierung war erfolgreich, aber dein Profil konnte nicht gespeichert werden.'
          );
        }
      }

      Alert.alert(
        'Registrierung erfolgreich!',
        'Bitte bestätige deine E-Mail und logge dich danach ein.'
      );
      navigation.replace('Login');
    } catch (err) {
      console.error('Registrierungsfehler:', err);
      Alert.alert('Fehler', 'Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen padBottom={false} contentContainerStyle={styles.innerContainer}>
      <Text style={styles.header}>Registrieren</Text>

      <TextInput
        placeholder="Benutzername"
        value={username}
        onChangeText={setUsername}
        style={styles.input}
        autoCapitalize="none"
        placeholderTextColor={colors.grayDark}
        returnKeyType="next"
      />

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        placeholderTextColor={colors.grayDark}
        returnKeyType="next"
      />

      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Passwort"
          value={password}
          onChangeText={setPassword}
          style={styles.passwordInput}
          secureTextEntry={!showPassword}
          placeholderTextColor={colors.grayDark}
          textContentType="password"
          autoComplete="password"
          returnKeyType="done"
          onSubmitEditing={handleRegister}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={24} color={colors.grayDark} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Bitte warten...' : 'Konto erstellen'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Schon ein Konto? Einloggen</Text>
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
