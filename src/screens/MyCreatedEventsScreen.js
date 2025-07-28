import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { supabase } from '../supabase/supabaseClient';
import { getCurrentUser } from '../utils/getCurrentUser';
import colors from '../theme/colors';

export default function MyCreatedEventsScreen({ navigation }) {
  const [myEvents, setMyEvents] = useState([]);

  useEffect(() => {
    loadMyEvents();
  }, []);

  const loadMyEvents = async () => {
    const user = await getCurrentUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('created_by', user.id)
      .order('date', { ascending: true });

    if (!error && data) {
      setMyEvents(data);
    } else {
      console.error('Fehler beim Laden:', error?.message);
    }
  };

  const handleDelete = async (id) => {
    Alert.alert('Event löschen?', 'Willst du dieses Event wirklich löschen?', [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Löschen',
        style: 'destructive',
        onPress: async () => {
          const user = await getCurrentUser();
          if (!user) return;
          const { error } = await supabase
            .from('events')
            .delete()
            .eq('id', id)
            .eq('created_by', user.id);

          if (!error) {
            setMyEvents((prev) => prev.filter((ev) => ev.id !== id));
          } else {
            Alert.alert('Fehler beim Löschen:', error.message);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Meine Events</Text>
      <FlatList
        data={myEvents}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.eventItem}>
            <TouchableOpacity
              onPress={() => navigation.navigate('EventDetail', { event: item })}
            >
              <Text style={styles.eventTitle}>{item.title}</Text>
              <Text style={styles.eventDetails}>{item.date} – {item.location}</Text>
            </TouchableOpacity>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate('EditEvent', { event: item })}
              >
                <Text style={styles.editText}>Bearbeiten</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item.id)}
              >
                <Text style={styles.deleteText}>Löschen</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
    flex: 1,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
  },
  eventItem: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  eventDetails: {
    fontSize: 14,
    color: colors.grayDark,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  editButton: {
    backgroundColor: colors.primary,
    padding: 8,
    borderRadius: 8,
  },
  editText: {
    color: colors.buttonText,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: 'red',
    padding: 8,
    borderRadius: 8,
  },
  deleteText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
