import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Keyboard,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Screen from '../components/Screen';

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  const flatListRef = useRef(null);
  const insets = useSafeAreaInsets();

  // Bild wählen + in Supabase Storage hochladen + Nachricht speichern
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        const imageAsset = result.assets[0];

        const response = await fetch(imageAsset.uri);
        const blob = await response.blob();

        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData?.user) return;

        const uid = userData.user.id;

        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', uid)
          .single();

        if (profileError || !profileData) return;

        const fileName = `chat-${Date.now()}-${uid}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from('chat-images')
          .upload(fileName, blob, { contentType: 'image/jpeg' });

        if (uploadError) {
          console.error('❌ Upload-Fehler:', uploadError);
          Alert.alert('Fehler', 'Bild konnte nicht hochgeladen werden.');
          return;
        }

        const { data: publicUrlData } = supabase
          .storage
          .from('chat-images')
          .getPublicUrl(fileName);

        const publicUrl = publicUrlData?.publicUrl;
        if (!publicUrl) {
          Alert.alert('Fehler', 'Public URL konnte nicht ermittelt werden.');
          return;
        }

        await supabase.from('messages').insert([
          { user_id: uid, username: profileData.username, image_url: publicUrl },
        ]);

        await fetchMessages();
        Alert.alert('✅ Erfolg', 'Bild wurde gesendet.');
      }
    } catch (err) {
      console.error('❌ Fehler im Upload-Prozess:', err);
      Alert.alert('Fehler', 'Ein unerwarteter Fehler ist aufgetreten.');
    }
  };

  useEffect(() => {
    const getCurrentUserId = async () => {
      const { data } = await supabase.auth.getUser();
      if (data?.user?.id) setUserId(data.user.id);
    };
    getCurrentUserId();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMessages(data);
    } else {
      console.error('Fehler beim Abrufen:', error);
    }
    setLoading(false);
  };

  const sendMessage = async () => {
    const text = newMessage.trim();
    if (!text) return;

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData?.user) {
        Alert.alert('Fehler', 'Kein eingeloggter Benutzer gefunden.');
        return;
      }

      const uid = userData.user.id;

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('username, role')
        .eq('id', uid)
        .single();

      if (profileError || !profileData) {
        Alert.alert('Fehler', 'Benutzername konnte nicht geladen werden.');
        return;
      }

      const role = profileData.role;
      const allowedRoles = ['premium', 'organizer'];
      if (!allowedRoles.includes(role)) {
        Alert.alert('Zugriff verweigert', 'Nur Premium-Mitglieder und Veranstalter dürfen schreiben.');
        return;
      }

      const username = profileData.username ?? 'Unbekannt';

      const { error: insertError } = await supabase.from('messages').insert([
        { user_id: uid, username, content: text },
      ]);

      if (insertError) {
        Alert.alert('Fehler', 'Nachricht konnte nicht gesendet werden.');
        return;
      }

      setNewMessage('');
      Keyboard.dismiss();
      fetchMessages();
    } catch (err) {
      console.error('Unerwarteter Fehler:', err);
      Alert.alert('Fehler', 'Etwas ist schiefgelaufen.');
    }
  };

  useEffect(() => {
    fetchMessages();

    const subscription = supabase
      .channel('chat-messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  return (
    // Tab-Screen: wir geben extraBottom (~Tabbar+„+“-Button) mit, damit unten nichts überlappt.
    <Screen scroll={false} extraBottom={84}>
      <FlatList
        ref={flatListRef}
        style={{ flex: 1 }}
        data={messages}
        keyExtractor={(item) => item.id?.toString?.()}
        renderItem={({ item }) => {
          const isOwnMessage = item.user_id === userId;

          return (
            <View style={[styles.message, isOwnMessage ? styles.ownMessage : styles.otherMessage]}>
              {!isOwnMessage && (
                <Text style={styles.username}>
                  {(item.username ?? item.email) + ':'}
                </Text>
              )}

              {item.content ? <Text style={styles.messageText}>{item.content}</Text> : null}

              {item.image_url ? (
                <Image source={{ uri: item.image_url }} style={styles.chatImage} />
              ) : null}

              <Text style={styles.timestamp}>
                {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          );
        }}
        contentContainerStyle={styles.messagesContainer}
      />

      {/* Eingabeleiste: Safe-Area unten beachten, damit NICHT hinter Systemleiste verschwindet */}
      <View style={[styles.inputContainer, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <TextInput
          style={styles.input}
          placeholder="Nachricht schreiben..."
          value={newMessage}
          onChangeText={setNewMessage}
          placeholderTextColor={colors.grayDark}
          multiline
        />

        <TouchableOpacity onPress={sendMessage} style={styles.sendButton} disabled={loading}>
          <Ionicons name="send" size={22} color={colors.buttonText} />
        </TouchableOpacity>

        <TouchableOpacity onPress={pickImage} style={styles.mediaButton}>
          <Ionicons name="image-outline" size={22} color={colors.buttonText} />
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  messagesContainer: { padding: 16, paddingBottom: 8 },
  message: {
    marginBottom: 12,
    padding: 10,
    backgroundColor: colors.grayLight,
    borderRadius: 8,
  },
  username: { fontWeight: 'bold', marginBottom: 4, color: colors.primary },
  ownMessage: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderTopRightRadius: 0,
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: colors.grayLight,
    borderTopLeftRadius: 0,
  },
  messageText: { color: colors.text },
  timestamp: {
    fontSize: 10,
    color: colors.grayDark,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  chatImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginTop: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderColor: colors.grayLight,
    // leicht „über“ der Liste halten
    zIndex: 2,
    elevation: 2,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.grayDark,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    color: colors.text,
    maxHeight: 120,
  },
  sendButton: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  mediaButton: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
});
