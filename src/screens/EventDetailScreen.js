// ⬇️ Alle Imports bleiben gleich – ggf. noch 'Linking' ergänzen
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Modal,
  TextInput,
  Linking,
} from 'react-native';
import colors from '../theme/colors';
import RSVPButtons from '../components/RSVPButtons';
import { supabase } from '../supabase/supabaseClient';

export default function EventDetailScreen({ route }) {
  const { event } = route.params;

  const [rsvpCounts, setRsvpCounts] = useState({ yes: 0, maybe: 0, no: 0 });
  const [canRate, setCanRate] = useState(false);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const [pointsHistory, setPointsHistory] = useState([]);

  useEffect(() => {
    fetchRsvpCounts();
    checkIfUserCanRate();
    fetchUserPointHistory();
  }, []);

  const fetchRsvpCounts = async () => {
    const { data, error } = await supabase
      .from('rsvp')
      .select('status')
      .eq('event_id', event.id);

    if (error) return console.error('RSVP-Zahlen Fehler:', error);

    const counts = { yes: 0, maybe: 0, no: 0 };
    data.forEach(entry => {
      if (entry.status in counts) counts[entry.status]++;
    });

    setRsvpCounts(counts);
  };

  const checkIfUserCanRate = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'premium') return;

    const { data: rsvp } = await supabase
      .from('rsvp')
      .select('status')
      .eq('user_id', user.id)
      .eq('event_id', event.id)
      .single();

    if (rsvp?.status === 'yes') setCanRate(true);
  };

  const fetchUserPointHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('points_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (!error) setPointsHistory(data);
  };

  const handleRSVP = async (status) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('rsvp')
      .upsert([{ user_id: user.id, event_id: event.id, status }], {
        onConflict: ['user_id', 'event_id'],
      });

    if (error) {
      console.error('RSVP fehlgeschlagen:', error);
      return;
    }

    if (status === 'yes') {
      await supabase.rpc('add_user_points', {
        input_user_id: user.id,
        input_points: 10,
      });
    }

    fetchRsvpCounts();
    checkIfUserCanRate();
    fetchUserPointHistory();
  };

  const submitRating = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: existingRating } = await supabase
      .from('ratings')
      .select('id')
      .eq('from_user_id', user.id)
      .eq('to_user_id', event.organizer_id)
      .maybeSingle();

    if (existingRating) {
      Alert.alert('Hinweis', 'Du hast dieses Event bereits bewertet.');
      return;
    }

    const { error } = await supabase.from('ratings').insert([{
      to_user_id: event.organizer_id,
      from_user_id: user.id,
      event_id: event.id,
      rating: stars,
      comment: comment,
    }]);

    if (error) {
      Alert.alert('Fehler', 'Bewertung konnte nicht gespeichert werden.');
      return;
    }

    await supabase.rpc('add_user_points', {
      input_user_id: user.id,
      input_points: 5,
    });

    Alert.alert('Danke!', 'Deine Bewertung wurde gespeichert.');
    setRatingModalVisible(false);
    fetchUserPointHistory();
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: colors.primary, padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>
          {event?.title || 'Event'}
        </Text>
        <Text style={{ fontSize: 14, color: 'white' }}>
          {event?.date} – {event?.location}
        </Text>
      </View>

      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <ScrollView contentContainerStyle={styles.container}>
          {event?.image_url && (
            <Image source={{ uri: event.image_url }} style={styles.image} />
          )}

          <Text style={styles.category}>Kategorie: {event?.category}</Text>

          <Text style={styles.participants}>
            🙋‍♂️ {rsvpCounts.yes} kommen • 🤔 {rsvpCounts.maybe} vielleicht • ❌ {rsvpCounts.no} abgesagt
          </Text>

          <Text style={styles.description}>
            {event?.description || 'Keine Beschreibung vorhanden.'}
          </Text>

          {event?.address && (
            <Text style={styles.info}>📍 Adresse: {event.address}</Text>
          )}

          {event?.map_url && (
            <TouchableOpacity onPress={() => Linking.openURL(event.map_url)}>
              <Text style={[styles.info, { color: colors.link }]}>🗺️ Karte öffnen</Text>
            </TouchableOpacity>
          )}

          {event?.video_url && (
            <TouchableOpacity onPress={() => Linking.openURL(event.video_url)}>
              <Text style={[styles.info, { color: colors.link }]}>🎥 Video ansehen</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 20 }} />

          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              if (event.is_paid_event && event.ticket_url) {
                Linking.openURL(event.ticket_url);
              } else {
                Alert.alert('🎉 Teilnahme bestätigt!', 'Du bist offiziell angemeldet.');
                handleRSVP('yes');
              }
            }}
          >
            <Text style={styles.buttonText}>Ich nehme teil</Text>
          </TouchableOpacity>

          <View style={{ height: 10 }} />
          <RSVPButtons onRSVP={handleRSVP} />
          <View style={{ height: 10 }} />

          {canRate && (
            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#444' }]}
              onPress={() => setRatingModalVisible(true)}>
              <Text style={styles.buttonText}>Veranstalter bewerten</Text>
            </TouchableOpacity>
          )}

          {pointsHistory.length > 0 && (
            <View style={{ marginTop: 30 }}>
              <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: colors.primary }}>
                🎯 Deine letzten Punkte-Aktivitäten:
              </Text>
              {pointsHistory.map((item, index) => (
                <Text key={index} style={{ color: colors.text }}>
                  {new Date(item.created_at).toLocaleDateString()} – {item.points} Punkte ({item.reason || 'ohne Grund'})
                </Text>
              ))}
            </View>
          )}
        </ScrollView>

        <Modal visible={ratingModalVisible} transparent animationType="slide">
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.title}>Bewertung abgeben</Text>
              <TextInput
                placeholder="1–5 Sterne"
                keyboardType="numeric"
                maxLength={1}
                value={String(stars)}
                onChangeText={(val) => setStars(Number(val))}
                style={styles.input}
              />
              <TextInput
                placeholder="Kommentar (optional)"
                value={comment}
                onChangeText={setComment}
                style={styles.input}
                multiline
              />
              <TouchableOpacity style={styles.button} onPress={submitRating}>
                <Text style={styles.buttonText}>Absenden</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setRatingModalVisible(false)}>
                <Text style={{ color: 'red', marginTop: 10 }}>Abbrechen</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  category: {
    fontSize: 14,
    color: colors.primary,
    marginBottom: 10,
  },
  participants: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 12,
  },
  info: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 6,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginVertical: 10,
    borderRadius: 8,
  },
});
