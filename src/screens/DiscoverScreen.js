// src/screens/DiscoverScreen.js
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Image,
} from 'react-native';
import colors from '../theme/colors';
import { supabase } from '../supabase/supabaseClient';
import Screen from '../components/Screen';

export default function DiscoverScreen({ route, navigation }) {
  const initialCategory = route?.params?.category || 'Alle';

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const categories = [
    { id: '1', title: 'Alle' },
    { id: '2', title: 'Konzerte' },
    { id: '3', title: 'Sport' },
    { id: '4', title: 'Camping' },
    { id: '5', title: 'Urlaub' },
    { id: '6', title: 'Events' },
  ];

  // Falls man erneut mit neuer Kategorie auf diesen Screen navigiert
  useEffect(() => {
    const cat = route?.params?.category;
    if (cat && cat !== selectedCategory) setSelectedCategory(cat);
  }, [route?.params?.category]);

  const fetchEvents = useCallback(async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });

    if (error) {
      console.error('Fehler beim Laden der Events:', error?.message);
      setEvents([]);
    } else {
      setEvents(Array.isArray(data) ? data : []);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchEvents();
      setLoading(false);
    })();
  }, [fetchEvents]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchEvents();
    setRefreshing(false);
  }, [fetchEvents]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((event) => {
      const matchCategory =
        selectedCategory === 'Alle' ||
        (event?.category || '').toLowerCase() === selectedCategory.toLowerCase();

      const title = (event?.title || '').toLowerCase();
      const matchSearch = !q || title.includes(q);

      return matchCategory && matchSearch;
    });
  }, [events, selectedCategory, searchQuery]);

  const renderEvent = ({ item }) => (
    <TouchableOpacity
      style={styles.eventItem}
      onPress={() => navigation.navigate('EventDetail', { event: item })}
    >
      {item?.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.eventImage} />
      ) : null}

      <Text style={styles.eventTitle} numberOfLines={1}>
        {item?.title || 'Ohne Titel'}
      </Text>
      <Text style={styles.eventDetails}>
        {(item?.date || '').toString()} – {item?.location || 'Ort folgt'}
      </Text>

      {item?.category ? (
        <View style={styles.tag}>
          <Text style={styles.tagText}>{item.category}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 10, color: colors.text }}>Lade Events...</Text>
      </View>
    );
  }

  return (
    <Screen scroll={false} style={{ backgroundColor: colors.background }}>
      <FlatList
        style={{ flex: 1 }}
        data={filteredEvents}
        keyExtractor={(item, idx) =>
          item?.id?.toString?.() ?? `${item?.title ?? 'event'}-${idx}`
        }
        renderItem={renderEvent}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <View style={{ padding: 24 }}>
            <Text style={{ color: colors.text }}>
              Keine Ergebnisse. Ändere Suche oder Kategorie.
            </Text>
          </View>
        }
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <Text style={styles.header}>Entdecken</Text>

            <TextInput
              placeholder="Suche Events..."
              style={styles.searchInput}
              placeholderTextColor={colors.grayDark}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryButton,
                    selectedCategory === item.title && styles.categoryButtonActive,
                  ]}
                  onPress={() => setSelectedCategory(item.title)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === item.title && styles.categoryTextActive,
                    ]}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              )}
              style={styles.categoriesList}
            />

            <Text style={styles.sectionTitle}>Ergebnisse</Text>
          </View>
        }
        contentContainerStyle={styles.container}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
  },
  headerContainer: {
    marginBottom: 16,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    color: colors.primary,
  },
  searchInput: {
    backgroundColor: colors.grayLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    color: colors.text,
  },
  categoriesList: {
    marginBottom: 16,
  },
  categoryButton: {
    backgroundColor: colors.grayLight,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 12,
  },
  categoryButtonActive: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    color: colors.text,
  },
  categoryTextActive: {
    color: colors.buttonText,
    fontWeight: 'bold',
  },
  eventItem: {
    backgroundColor: colors.grayLight,
    borderRadius: 10,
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
  eventImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 10,
  },
  tag: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: colors.background,
  },
  tagText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
