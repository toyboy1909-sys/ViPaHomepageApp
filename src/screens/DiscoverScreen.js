import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity } from 'react-native';
import colors from '../theme/colors';

const categories = [
  { id: '1', title: 'Alle' },
  { id: '2', title: 'Konzerte' },
  { id: '3', title: 'Sport' },
  { id: '4', title: 'Camping' },
  { id: '5', title: 'Urlaub' },
];

const events = [
  { id: '1', title: 'Open Air Konzert', date: '12.08.2025', location: 'Berlin', category: 'Konzerte' },
  { id: '2', title: 'Basketball Turnier', date: '22.08.2025', location: 'München', category: 'Sport' },
  { id: '3', title: 'Camping Wochenende', date: '01.09.2025', location: 'Schwarzwald', category: 'Camping' },
  { id: '4', title: 'Strandurlaub', date: '15.09.2025', location: 'Mallorca', category: 'Urlaub' },
];

export default function DiscoverScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Alle');

  const filteredEvents = events.filter(event => {
    const matchCategory = selectedCategory === 'Alle' || event.category === selectedCategory;
    const matchSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <View style={styles.container}>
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
              selectedCategory === item.title && styles.categoryButtonActive
            ]}
            onPress={() => setSelectedCategory(item.title)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === item.title && styles.categoryTextActive
              ]}
            >
              {item.title}
            </Text>
          </TouchableOpacity>
        )}
        style={styles.categoriesList}
      />

      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.eventItem}
            onPress={() =>
              navigation.navigate('EventDetail', { event: item })
            }
          >
            <Text style={styles.eventTitle}>{item.title}</Text>
            <Text style={styles.eventDetails}>
              {item.date} – {item.location}
            </Text>
          </TouchableOpacity>

        )}
        style={styles.eventsList}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingTop: 40,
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
  eventsList: {
    flex: 1,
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
});
