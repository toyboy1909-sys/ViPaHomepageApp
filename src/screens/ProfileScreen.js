import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import colors from '../theme/colors';
import { supabase } from '../supabase/supabaseClient';
import { deleteLoginCredentials } from '../utils/secureStore';
import Screen from '../components/Screen';

export default function ProfileScreen({ navigation }) {
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [averageRating, setAverageRating] = useState(null);
  const [ratingCount, setRatingCount] = useState(0);

  const [points, setPoints] = useState(0);
  const [pointsHistory, setPointsHistory] = useState([]);

  const [myEvents, setMyEvents] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const { data: auth, error } = await supabase.auth.getUser();
        if (error) console.warn('Session Error:', error.message);
        const user = auth?.user || null;
        setAuthUser(user);

        if (user?.id) {
          await Promise.all([
            fetchProfile(user.id),
            fetchRatings(user.id),
            fetchPoints(user.id),
            fetchPointsHistory(user.id),
            fetchMyEvents(user.id),
          ]);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const fetchProfile = async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('username, email, role')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Profil konnte nicht geladen werden:', error.message);
      setProfile(null);
    } else {
      setProfile(data || null);
    }
  };

  const fetchRatings = async (userId) => {
    const { data, error } = await supabase
      .from('ratings')
      .select('rating')
      .eq('to_user_id', userId);

    if (error) {
      console.error('Fehler beim Laden der Bewertungen:', error.message);
      return;
    }
    if (Array.isArray(data) && data.length) {
      const sum = data.reduce((acc, curr) => acc + Number(curr.rating || 0), 0);
      setAverageRating((sum / data.length).toFixed(1));
      setRatingCount(data.length);
    } else {
      setAverageRating(null);
      setRatingCount(0);
    }
  };

  const fetchPoints = async (userId) => {
    const { data, error } = await supabase
      .from('user_points')
      .select('points')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Fehler beim Laden der Punkte:', error.message);
    }
    setPoints(Number(data?.points || 0));
  };

  const fetchPointsHistory = async (userId) => {
    const { data, error } = await supabase
      .from('points_history')
      .select('points, reason, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Fehler beim Laden der Punkte-Historie:', error.message);
      setPointsHistory([]);
    } else {
      setPointsHistory(Array.isArray(data) ? data : []);
    }
  };

  const fetchMyEvents = async (userId) => {
    // Events, die der Nutzer zugesagt hat
    const { data, error } = await supabase
      .from('rsvp')
      .select('event_id, events (id, title, date, location)')
      .eq('user_id', userId)
      .eq('status', 'yes');

    if (error) {
      console.error('Fehler beim Laden meiner Events:', error.message);
      setMyEvents([]);
      return;
    }

    const list = (data || [])
      .map((row) => row?.events)
      .filter(Boolean);
    setMyEvents(list);
  };

  const canCreate = useMemo(() => {
    const role = profile?.role;
    return role === 'organizer' || role === 'premium'; // Organizer & Premium dürfen erstellen
  }, [profile?.role]);

  const handleLogout = async () => {
    try {
      await deleteLoginCredentials?.(); // falls Funktion existiert
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Logout-Fehler:', error.message);
      Alert.alert('Fehler', 'Logout fehlgeschlagen.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const displayEmail = profile?.email || authUser?.email || '';

  return (
    <Screen>
      <View style={{ alignItems: 'center' }}>
        <Image
          source={require('../../assets/ViPaLogo.jpg')}
          style={styles.avatar}
          resizeMode="contain"
        />
        <Text style={styles.username}>
          {profile?.username || 'Benutzername fehlt'}
        </Text>
        <Text style={styles.email}>{displayEmail}</Text>
        <Text style={styles.role}>Rolle: {profile?.role || '—'}</Text>

        {averageRating && (
          <Text style={styles.rating}>
            ⭐ {averageRating} ({ratingCount} Bewertungen)
          </Text>
        )}
        <Text style={styles.points}>👑 {points} Punkte</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('EditProfile', { profile })}
      >
        <Text style={styles.buttonText}>Profil bearbeiten</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          if (canCreate) {
            navigation.navigate('CreateEvent'); // User wird im Screen notfalls selbst geholt
          } else {
            navigation.navigate('Mitgliedschaft');
          }
        }}
      >
        <Text style={styles.buttonText}>Neues Event erstellen</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('MyEvents', { user: profile })}
      >
        <Text style={styles.buttonText}>Meine Events</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>

      {/* Punkteverlauf */}
      <Text style={[styles.points, { marginTop: 20 }]}>🧾 Punkteverlauf</Text>
      {pointsHistory.length === 0 ? (
        <Text style={{ color: colors.grayDark }}>Noch keine Punkteaktivitäten.</Text>
      ) : (
        pointsHistory.map((item, idx) => (
          <Text key={idx} style={{ color: colors.text, marginVertical: 2 }}>
            • {item.points > 0 ? '+' : ''}{item.points} – {item.reason || '—'} ({new Date(item.created_at).toLocaleDateString()})
          </Text>
        ))
      )}

      {/* Bestätigte Events */}
      {myEvents.length > 0 && (
        <View style={{ marginTop: 30, width: '100%' }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: colors.primary }}>
            ✅ Deine bestätigten Events:
          </Text>
          {myEvents.map((ev, index) => (
            <TouchableOpacity
              key={ev?.id || index}
              onPress={() => navigation.navigate('EventDetail', { event: ev })} // ✅ korrekter Routenname
              style={{
                backgroundColor: colors.grayLight,
                padding: 12,
                borderRadius: 8,
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>
                {ev?.title || 'Event'}
              </Text>
              <Text style={{ color: colors.grayDark }}>
                {(ev?.date || '').toString()} – {ev?.location || 'Ort folgt'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* kleiner Spacer (Screen addiert zusätzlich Tabbar-Höhe) */}
      <View style={{ height: 8 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
    flex: 1,
  },
  avatar: {
    width: 120,
    height: 120,
    marginBottom: 16,
    borderRadius: 60,
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: colors.grayDark,
    marginBottom: 4,
    textAlign: 'center',
  },
  role: {
    fontSize: 16,
    color: colors.grayDark,
    marginBottom: 4,
    textAlign: 'center',
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  points: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffaa00',
    marginBottom: 12,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginTop: 12,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: 'red',
  },
});
