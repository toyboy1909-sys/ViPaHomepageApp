import React, { useEffect, useState, useCallback } from 'react';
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
import Screen from '../components/Screen';

export default function MyEventsScreen({ route, navigation }) {
  const passedUser = route?.params?.user || null;

  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);

      // User ermitteln
      let userId = passedUser?.id || null;
      let email = passedUser?.email || null;

      if (!userId || !email) {
        const { data: auth } = await supabase.auth.getUser();
        userId = userId || auth?.user?.id || null;
        email  = email  || auth?.user?.email || null;
      }

      // Events laden – bevorzugt über organizer_id, sonst Fallback über created_by (E-Mail)
      let query = supabase.from('events').select('*').order('date', { ascending: true });

      if (userId) {
        query = query.eq('organizer_id', userId);
      } else if (email) {
        query = query.eq('created_by', email);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Fehler beim Laden meiner Events:', error.message);
        setMyEvents([]);
      } else {
        setMyEvents(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  }, [passedUser?.id, passedUser?.email]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const keyExtractor = (item, idx) =>
    item?.id?.toString?.() ?? `${item?.title ?? 'event'}-${idx}`;

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('EventDetail', { event: item })}
    >
      {item?.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.image} />
      ) : null}
      <Text style={styles.title}>{item?.title || 'Event'}</Text>
      <Text style={styles.details}>
        {(item?.date || '').toString()} – {item?.location || 'Ort folgt'}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 8, color: colors.text }}>Meine Events werden geladen...</Text>
      </View>
    );
  }

  return (
    // Stack-Screen => padBottom={false} (keine Tabbar unterhalb)
    <Screen scroll={false} padBottom={false}>
      <FlatList
        data={myEvents}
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
  card: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  image: { width: '100%', height: 160, borderRadius: 8, marginBottom: 8 },
  title: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  details: { fontSize: 14, color: colors.grayDark, marginTop: 4 },
});
