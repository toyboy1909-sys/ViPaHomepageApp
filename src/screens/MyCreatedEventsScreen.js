// src/screens/MyCreatedEventsScreen.js
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';
import Screen from '../components/Screen';

export default function MyCreatedEventsScreen({ route, navigation }) {
  const passedUser = route?.params?.user || null;

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let userId = passedUser?.id || null;
      let email = passedUser?.email || null;

      if (!userId || !email) {
        const { data: auth } = await supabase.auth.getUser();
        userId = userId || auth?.user?.id || null;
        email  = email  || auth?.user?.email || null;
      }

      let query = supabase.from('events').select('*').order('date', { ascending: true });
      if (userId) query = query.eq('organizer_id', userId);
      else if (email) query = query.eq('created_by', email);

      const { data, error } = await query;
      if (error) {
        console.error('Fehler beim Laden der eigenen Events:', error.message);
        setEvents([]);
      } else {
        setEvents(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  }, [passedUser?.id, passedUser?.email]);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const keyExtractor = (item, idx) => item?.id?.toString?.() ?? `${item?.title ?? 'event'}-${idx}`;

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {item?.image_url ? <Image source={{ uri: item.image_url }} style={styles.image} /> : null}
      <Text style={styles.title}>{item?.title || 'Event'}</Text>
      <Text style={styles.details}>
        {(item?.date || '').toString()} – {item?.location || 'Ort folgt'}
      </Text>

      <View style={styles.row}>
        <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate('EventDetail', { event: item })}>
          <Text style={styles.btnText}>Ansehen</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnDark]}
          // Du kannst auch zu EditEventScreen navigieren, wenn du ihn im Stack registrierst:
          // onPress={() => navigation.navigate('EditEvent', { event: item })}
          onPress={() => navigation.navigate('CreateEvent', { event: item })}
        >
          <Text style={styles.btnText}>Bearbeiten</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 8, color: colors.text }}>Deine erstellten Events werden geladen...</Text>
      </View>
    );
  }

  return (
    <Screen scroll={false} padBottom={false}>
      <FlatList
        data={events}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        refreshing={refreshing}
        onRefresh={onRefresh}
        contentContainerStyle={styles.container}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: colors.grayDark }}>Du hast noch keine Events erstellt.</Text>
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  empty: { padding: 24, alignItems: 'center' },
  container: { padding: 16, backgroundColor: colors.background, flexGrow: 1 },
  card: { backgroundColor: colors.grayLight, borderRadius: 10, padding: 12, marginBottom: 12 },
  image: { width: '100%', height: 160, borderRadius: 8, marginBottom: 8 },
  title: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  details: { fontSize: 14, color: colors.grayDark, marginTop: 4 },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  btn: { flex: 1, backgroundColor: colors.primary, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  btnDark: { backgroundColor: '#444' },
  btnText: { color: colors.buttonText, fontWeight: '700' },
});
