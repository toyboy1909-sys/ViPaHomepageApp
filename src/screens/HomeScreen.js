import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import colors from '../theme/colors';

const categories = [
  { id: '1', title: 'Konzerte', icon: '🎤' },
  { id: '2', title: 'Sport', icon: '🏀' },
  { id: '3', title: 'Camping', icon: '🏕️' },
  { id: '4', title: 'Urlaub', icon: '✈️' },
  { id: '5', title: 'Events', icon: '🎉' },
];

const events = [
  { id: '1', title: 'Open Air Konzert', date: '12.08.2025', location: 'Berlin' },
  { id: '2', title: 'Basketball Turnier', date: '22.08.2025', location: 'München' },
  { id: '3', title: 'Camping Wochenende', date: '01.09.2025', location: 'Schwarzwald' },
];

export default function HomeScreen({ navigation }) {
  const renderEvent = ({ item }) => (
    <TouchableOpacity
      style={styles.eventItem}
      onPress={() => navigation.navigate('EventDetail', { event: item })}
    >
      <Text style={styles.eventTitle}>{item.title}</Text>
      <Text style={styles.eventDetails}>{item.date} – {item.location}</Text>
    </TouchableOpacity>    
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}
    >
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={renderEvent}
        ListHeaderComponent={
          <>
            <Text style={styles.header}>Willkommen bei ViPa</Text>

            <TextInput
              placeholder="Suche Events..."
              style={styles.searchInput}
              placeholderTextColor={colors.grayDark}
            />

            <Text style={styles.sectionTitle}>Kategorien</Text>
            <FlatList
              data={categories}
              horizontal
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.categoryItem}
                  onPress={() => navigation.navigate('Discover', { category: item.title })}
                >
                  <Text style={styles.categoryIcon}>{item.icon}</Text>
                  <Text style={styles.categoryText}>{item.title}</Text>
                </TouchableOpacity>
              )}
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 20 }}
            />

            <Text style={styles.sectionTitle}>Empfohlene Events</Text>
          </>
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
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryText: {
    marginTop: 4,
    color: colors.text,
    fontSize: 14,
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
