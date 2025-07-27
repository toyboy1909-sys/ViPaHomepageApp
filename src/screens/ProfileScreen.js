import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
} from 'react-native';
import colors from '../theme/colors';
import { supabase } from '../supabase/supabaseClient';
import { deleteLoginCredentials } from '../utils/secureStore';

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(null);
  const [ratingCount, setRatingCount] = useState(0);
  const [points, setPoints] = useState(0);
  const [pointsHistory, setPointsHistory] = useState([]);
  const [myEvents, setMyEvents] = useState([]);

  useEffect(() => {
    fetchProfile();
    fetchRatings();
    fetchPoints();
    fetchPointsHistory();
    fetchMyEvents();
  }, []);

  const fetchProfile = async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      console.error('Session Error:', error);
      setLoading(false);
      return;
    }

    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('username, email, role')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('Profil konnte nicht geladen werden:', profileError.message);
    } else {
      setProfile(data);
    }

    setLoading(false);
  };

  const fetchRatings = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('ratings')
      .select('rating')
      .eq('to_user_id', user.id);

    if (error) {
      console.error('Fehler beim Laden der Bewertungen:', error.message);
      return;
    }

    if (data.length > 0) {
      const sum = data.reduce((acc, curr) => acc + curr.rating, 0);
      setAverageRating((sum / data.length).toFixed(1));
      setRatingCount(data.length);
    }
  };

  const fetchPoints = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('user_points')
      .select('points')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Fehler beim Laden der Punkte:', error.message);
    } else {
      setPoints(data?.points || 0);
    }
  };

  const fetchPointsHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('points_history')
      .select('points, reason, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Fehler beim Laden der Punkte-Historie:', error.message);
    } else {
      setPointsHistory(data || []);
    }
  };

  const fetchMyEvents = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('rsvp')
      .select('event_id, events (id, title, date, location)')
      .eq('user_id', user.id)
      .eq('status', 'yes');

    if (error) {
      console.error('Fehler beim Laden meiner Events:', error.message);
      return;
    }

    const events = data.map(entry => entry.events);
    setMyEvents(events);
  };

  const handleLogout = async () => {
    try {
      await deleteLoginCredentials();
      await supabase.auth.signOut();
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

      {averageRating && (
        <Text style={styles.rating}>
          ⭐ {averageRating} ({ratingCount} Bewertungen)
        </Text>
      )}

      <Text style={styles.points}>👑 {points} Punkte</Text>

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

      {/* ✅ Punkte-Historie */}
      <Text style={[styles.points, { marginTop: 20 }]}>🧾 Punkteverlauf</Text>
      <FlatList
        data={pointsHistory}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <Text style={{ color: colors.text, marginVertical: 2 }}>
            • {item.points > 0 ? '+' : ''}{item.points} – {item.reason} ({new Date(item.created_at).toLocaleDateString()})
          </Text>
        )}
      />

      {myEvents.length > 0 && (
        <View style={{ marginTop: 30 }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: colors.primary }}>
            ✅ Deine bestätigten Events:
          </Text>
          {myEvents.map((event, index) => (
            <TouchableOpacity
              key={event.id || index}
              onPress={() => navigation.navigate('EventDetailScreen', { event })}
              style={{
                backgroundColor: colors.grayLight,
                padding: 12,
                borderRadius: 8,
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>{event.title}</Text>
              <Text style={{ color: colors.grayDark }}>{event.date} – {event.location}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
    flex: 1,
    alignItems: 'center',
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
  },
  email: {
    fontSize: 16,
    color: colors.grayDark,
    marginBottom: 4,
  },
  role: {
    fontSize: 16,
    color: colors.grayDark,
    marginBottom: 4,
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
    borderRadius: 8,
    marginTop: 12,
    width: '80%',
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
