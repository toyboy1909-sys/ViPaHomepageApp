import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function MyEventsScreen({ route, navigation }) {
  const { user } = route.params;
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyEvents = async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('created_by', user.email)
        .order('date', { ascending: true });

      if (error) {
        console.error('Fehler beim Laden:', error.message);
      } else {
        setMyEvents(data);
      }

      setLoading(false);
    };

    fetchMyEvents();
  }, []);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text>Meine Events werden geladen...</Text>
      </View>
    );
  }

  if (myEvents.length === 0) {
    return (
      <View style={styles.empty}>
        <Text>Du hast noch keine Events erstellt.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={myEvents}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.container}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('EventDetail', { event: item })}
        >
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={styles.image} />
          ) : null}
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.details}>{item.date} – {item.location}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    padding: 16,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  details: {
    fontSize: 14,
    color: colors.grayDark,
    marginTop: 4,
  },
});
