// src/screens/HomeScreen.js
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import colors from '../theme/colors';
import Screen from '../components/Screen';

const categories = [
  { id: '1', title: 'Konzerte', icon: '🎤' },
  { id: '2', title: 'Sport',    icon: '🏀' },
  { id: '3', title: 'Camping',  icon: '🏕️' },
  { id: '4', title: 'Urlaub',   icon: '✈️' },
  { id: '5', title: 'Events',   icon: '🎉' },
];

// Demo-Empfehlungen (IDs sind Strings – ok; EventDetailScreen hat UUID-Guard)
const recommended = [
  { id: '1', title: 'Open Air Konzert',     date: '12.08.2025', location: 'Berlin',  category: 'Konzerte' },
  { id: '2', title: 'Basketball Turnier',   date: '22.08.2025', location: 'München', category: 'Sport' },
  { id: '3', title: 'Camping Wochenende',   date: '01.09.2025', location: 'Schwarzwald', category: 'Camping' },
];

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');

  // Robuster Wechsel in den Discover-Tab (funktioniert in/außerhalb der Tabs)
  const goToDiscover = (category) => {
    const canNavigateDirect =
      navigation?.getState?.()?.routeNames?.includes?.('Discover');

    if (canNavigateDirect) {
      navigation.navigate('Discover', { category });
    } else {
      navigation.navigate('Tabs', { screen: 'Discover', params: { category } });
    }
  };

  const filteredRecommended = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return recommended;
    return recommended.filter((e) =>
      (e.title || '').toLowerCase().includes(q) ||
      (e.location || '').toLowerCase().includes(q) ||
      (e.category || '').toLowerCase().includes(q)
    );
  }, [search]);

  const renderEvent = ({ item }) => (
    <TouchableOpacity
      style={styles.eventItem}
      onPress={() => navigation.navigate('EventDetail', { event: item })}
    >
      <Text style={styles.eventTitle}>{item.title}</Text>
      <Text style={styles.eventDetails}>
        {item.date} – {item.location}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Screen scroll={false}>
      <FlatList
        style={{ flex: 1 }}
        data={filteredRecommended}
        keyExtractor={(item) => item.id}
        renderItem={renderEvent}
        ListHeaderComponent={
          <>
            <Text style={styles.header}>Willkommen bei ViPa</Text>

            <TextInput
              placeholder="Suche Events..."
              style={styles.searchInput}
              placeholderTextColor={colors.grayDark}
              value={search}
              onChangeText={setSearch}
            />

            <Text style={styles.sectionTitle}>Kategorien</Text>
            <FlatList 
              data={categories}
              horizontal
              keyExtractor={(item) => item.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: 4 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.categoryItem}
                  onPress={() => goToDiscover(item.title)}
                >
                  <Text style={styles.categoryIcon}>{item.icon}</Text>
                  <Text style={styles.categoryText}>{item.title}</Text>
                </TouchableOpacity>
              )}
              style={{ marginBottom: 20 }}
            />

            <Text style={styles.sectionTitle}>Empfohlene Events</Text>
          </>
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
    marginBottom: 20,
    color: colors.text,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
    marginTop: 12,
  },
  categoryItem: {
    backgroundColor: colors.grayLight,
    borderRadius: 10,
    padding: 12,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 92,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryText: {
    marginTop: 4,
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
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
});
