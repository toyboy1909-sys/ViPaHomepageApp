// src/screens/EventDetailScreen.js
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Linking,
} from 'react-native';
import colors from '../theme/colors';
import RSVPButtons from '../components/RSVPButtons';
import { supabase } from '../supabase/supabaseClient';
import Screen from '../components/Screen';

// ✅ Guard: Nur echte UUIDs zulassen (sonst keine Supabase-Queries)
const isUUID = (v) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(v || '')
  );

export default function EventDetailScreen({ route }) {
  const event = route?.params?.event || {};

  const [rsvpCounts, setRsvpCounts] = useState({ yes: 0, maybe: 0, no: 0 });
  const [canRate, setCanRate] = useState(false);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const [pointsHistory, setPointsHistory] = useState([]);

  const fetchRsvpCounts = useCallback(async () => {
    if (!isUUID(event?.id)) return; // ⬅️ Demo-IDs (z.B. "1","2") überspringen
    const { data, error } = await supabase
      .from('rsvp')
      .select('status')
      .eq('event_id', event.id);

    if (error) {
      console.error('RSVP-Zahlen Fehler:', error);
      return;
    }
    const counts = { yes: 0, maybe: 0, no: 0 };
    for (const entry of data) {
      if (entry.status in counts) counts[entry.status]++;
    }
    setRsvpCounts(counts);
  }, [event?.id]);

  const checkIfUserCanRate = useCallback(async () => {
    if (!isUUID(event?.id) || !event?.organizer_id) {
      setCanRate(false);
      return;
    }

    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user?.id) return;

    // Rolle prüfen (nur premium darf bewerten)
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.role !== 'premium') {
      setCanRate(false);
      return;
    }

    // Teilnahme prüfen (RSVP yes)
    const { data: rsvp } = await supabase
      .from('rsvp')
      .select('status')
      .eq('user_id', user.id)
      .eq('event_id', event.id)
      .maybeSingle();

    setCanRate(rsvp?.status === 'yes');
  }, [event?.id, event?.organizer_id]);

  const fetchUserPointHistory = useCallback(async () => {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user?.id) return;

    const { data, error } = await supabase
      .from('points_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (!error && Array.isArray(data)) setPointsHistory(data);
  }, []);

  useEffect(() => {
    fetchRsvpCounts();
    checkIfUserCanRate();
    fetchUserPointHistory();
  }, [fetchRsvpCounts, checkIfUserCanRate, fetchUserPointHistory]);

  const handleRSVP = async (status) => {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user?.id) return;

    if (!isUUID(event?.id)) {
      Alert.alert('Hinweis', 'Dieses Event ist ein Demo-Eintrag ohne gültige ID.');
      return;
    }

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
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user?.id) return;

    if (!isUUID(event?.id) || !event?.organizer_id) {
      Alert.alert('Hinweis', 'Bewerten ist für Demo-Events nicht möglich.');
      return;
    }

    // Doppelte Bewertungen verhindern
    const { data: existingRating } = await supabase
      .from('ratings')
      .select('id')
      .eq('from_user_id', user.id)
      .eq('to_user_id', event.organizer_id)
      .eq('event_id', event.id)
      .maybeSingle();

    if (existingRating) {
      Alert.alert('Hinweis', 'Du hast dieses Event bereits bewertet.');
      return;
    }

    const { error } = await supabase.from('ratings').insert([
      {
        to_user_id: event.organizer_id,
        from_user_id: user.id,
        event_id: event.id,
        rating: Number(stars) || 5,
        comment: comment?.trim() || null,
      },
    ]);

    if (error) {
      Alert.alert('Fehler', 'Bewertung konnte nicht gespeichert werden.');
      return;
    }

    const { error: pointsErr } = await supabase.rpc('add_user_points', {
      input_user_id: user.id,
      input_points: 5,
    });
    if (pointsErr) console.warn('add_user_points fehlgeschlagen:', pointsErr.message);

    Alert.alert('Danke!', 'Deine Bewertung wurde gespeichert.');
    setRatingModalVisible(false);
    fetchUserPointHistory();
  };

  const openLink = (url) => {
    if (!url) return;
    try {
      Linking.openURL(url);
    } catch {
      Alert.alert('Fehler', 'Link konnte nicht geöffnet werden.');
    }
  };

  return (
    <>
      <View style={{ backgroundColor: colors.primary, padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>
          {event?.title || 'Event'}
        </Text>
        <Text style={{ fontSize: 14, color: 'white' }}>
          {event?.date} – {event?.location}
        </Text>
      </View>

      <Screen padBottom={false}>
        {event?.image_url ? (
          <Image source={{ uri: event.image_url }} style={styles.image} />
        ) : null}

        {event?.category ? (
          <Text style={styles.category}>Kategorie: {event.category}</Text>
        ) : null}

        <Text style={styles.participants}>
          🙋‍♂️ {rsvpCounts.yes} kommen • 🤔 {rsvpCounts.maybe} vielleicht • ❌ {rsvpCounts.no} abgesagt
        </Text>

        <Text style={styles.description}>
          {event?.description || 'Keine Beschreibung vorhanden.'}
        </Text>

        {event?.address ? <Text style={styles.info}>📍 Adresse: {event.address}</Text> : null}

        {event?.map_url ? (
          <TouchableOpacity onPress={() => openLink(event.map_url)}>
            <Text style={[styles.info, { color: colors.link }]}>🗺️ Karte öffnen</Text>
          </TouchableOpacity>
        ) : null}

        {event?.video_url ? (
          <TouchableOpacity onPress={() => openLink(event.video_url)}>
            <Text style={[styles.info, { color: colors.link }]}>🎥 Video ansehen</Text>
          </TouchableOpacity>
        ) : null}

        <View style={{ height: 20 }} />

        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            if (event?.is_paid_event && event?.ticket_url) {
              openLink(event.ticket_url);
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
            onPress={() => setRatingModalVisible(true)}
          >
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

        {/* Modal */}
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
                style={[styles.input, { height: 100 }]}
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
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 200, borderRadius: 12, marginBottom: 16 },
  category: { fontSize: 14, color: colors.primary, marginBottom: 10 },
  participants: { fontSize: 16, fontWeight: 'bold', color: colors.primary, marginBottom: 8 },
  description: { fontSize: 16, color: colors.text, marginBottom: 12 },
  info: { fontSize: 14, color: colors.text, marginBottom: 6 },
  button: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  buttonText: { color: colors.buttonText, fontSize: 18, fontWeight: 'bold' },
  modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 },
  modalContent: { backgroundColor: 'white', borderRadius: 12, padding: 20 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 8, color: colors.primary },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginVertical: 10, borderRadius: 8 },
});
