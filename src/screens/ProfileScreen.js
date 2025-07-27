import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import colors from '../theme/colors';
import { supabase } from '../supabase/supabaseClient';
import { deleteLoginCredentials } from '../utils/secureStore'; // ✅ Import hinzugefügt

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
        error: sessionError
      } = await supabase.auth.getUser();

      if (sessionError || !user) {
        console.error('Session Error:', sessionError);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('username, email, role')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('Profile Load Error:', error.message);
      } else {
        setProfile(data);
      }

      setLoading(false);
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    try {
      await deleteLoginCredentials(); // 🧹 gespeicherte Login-Daten löschen
      await supabase.auth.signOut();  // 🔒 Supabase Session beenden
      // Kein navigation.replace nötig!
    } catch (error) {
      console.error('Logout-Fehler:', error.message);
      Alert.alert('Fehler', 'Logout fehlgeschlagen.');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/ViPaLogo.jpg')}
        style={styles.avatar}
        resizeMode="contain"
      />
      <Text style={styles.username}>{profile?.username || 'Benutzername fehlt'}</Text>
      <Text style={styles.email}>{profile?.email}</Text>
      <Text style={styles.role}>Rolle: {profile?.role}</Text>

      <TouchableOpacity 
        style={styles.button}
        onPress={() => navigation.navigate('EditProfile', { profile })}
      >
        <Text style={styles.buttonText}>Profil bearbeiten</Text>
      </TouchableOpacity>

      {profile?.role === 'organizer' && (
        <>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('CreateEvent', { user: profile })}
          >
            <Text style={styles.buttonText}>Neues Event erstellen</Text>
          </TouchableOpacity>
      
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('MyEvents', { user: profile })}
          >
            <Text style={styles.buttonText}>Meine Events</Text>
          </TouchableOpacity>
        </>  
      )}

      <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleLogout}>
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
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    color: colors.grayMedium,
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
