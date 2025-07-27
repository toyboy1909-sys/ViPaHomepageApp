import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import colors from '../theme/colors';
import { supabase } from '../supabase/supabaseClient';

const categories = [
  { id: '1', title: 'Alle' },
  { id: '2', title: 'Konzerte' },
  { id: '3', title: 'Sport' },
  { id: '4', title: 'Camping' },
  { id: '5', title: 'Urlaub' },
];

export default function DiscoverScreen({ navigation }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Alle');

  useEffect(() => {
    const fetchEvents = async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('date', { ascending: true });

      if (error) {
        console.error('Fehler beim Laden der Events:', error.message);
      } else {
        setEvents(data);
      }

      setLoading(false);
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) => {
    const matchCategory =
      selectedCategory === 'Alle' || event.category === selectedCategory;
    const matchSearch = event.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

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
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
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

        {filteredEvents.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.eventItem}
            onPress={() => {
              navigation.navigate('EventDetail', { event: item });
            }}
          >
            {item.image_url ? (
              <Image
                source={{ uri: item.image_url }}
                style={styles.eventImage}
                resizeMode="cover"
              />
            ) : null}
            <Text style={styles.eventTitle}>{item.title}</Text>
            <Text style={styles.eventDetails}>
              {item.date} – {item.location}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 40,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 10,
  },
});
