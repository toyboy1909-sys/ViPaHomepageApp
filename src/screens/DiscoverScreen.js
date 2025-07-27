import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import colors from '../theme/colors';
import { supabase } from '../supabase/supabaseClient';

export default function DiscoverScreen({ route, navigation }) {
  const { category } = route.params || {};
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(category || 'Alle');

  const categories = [
    { id: '1', title: 'Alle' },
    { id: '2', title: 'Konzerte' },
    { id: '3', title: 'Sport' },
    { id: '4', title: 'Camping' },
    { id: '5', title: 'Urlaub' },
    { id: '6', title: 'Events' },
  ];

  useEffect(() => {
    const fetchEvents = async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('date', { ascending: true });

      if (!error && data) {
        setEvents(data);
      } else {
        console.error('Fehler beim Laden der Events:', error?.message);
      }

      setLoading(false);
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) => {
    const matchCategory = selectedCategory === 'Alle' || event.category === selectedCategory;
    const matchSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const renderEvent = ({ item }) => (
    <TouchableOpacity
      style={styles.eventItem}
      onPress={() => navigation.navigate('EventDetail', { event: item })}
    >
      {item.image_url && (
        <Image source={{ uri: item.image_url }} style={styles.eventImage} />
      )}
      <Text style={styles.eventTitle}>{item.title}</Text>
      <Text style={styles.eventDetails}>
        {item.date} – {item.location}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 10 }}>Lade Events...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}
    >
      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderEvent}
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
    </KeyboardAvoidingView>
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
  eventImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
