import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef();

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
    if (newMessage.trim() === '') return;

    try {
      // 1️⃣ Aktuellen User holen
      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError || !userData?.user) {
        Alert.alert('Fehler', 'Kein eingeloggter Benutzer gefunden.');
        return;
      }

      const userId = userData.user.id;

      // 2️⃣ Benutzername aus Profile-Tabelle holen
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('username,role')
        .eq('id', userId)
        .single();

      console.log('👤 Chat-Profil:', profileData); // <- HIER siehst du im Debug, was Supabase liefert

      if (profileError || !profileData) {
        Alert.alert('Fehler', 'Benutzername konnte nicht geladen werden.');
        return;
      }

      const username = profileData.username ?? profileData.email ?? 'Unbekannt'; //Fallback
      const role = profileData.role;

      const allowedRoles = ['free', 'premium', 'organizer'];
      if (!allowedRoles.includes(role)) {
        Alert.alert('Zugriff verweigert', 'Nur registrierte Nutzer dürfen Nachrichten senden.');
        return;
      }

      // 3️⃣ Nachricht speichern
      const { error: insertError } = await supabase.from('messages').insert([
        {
          user_id: userId,
          username,
          content: newMessage
        }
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
  }, []);

  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={80}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id?.toString()}
        renderItem={({ item }) => (
          <View style={styles.message}>
            <Text style={styles.username}>
              {(item.username ?? item.email) + ':'}
            </Text>
            <Text>{item.content}</Text>
          </View>
        )}
        contentContainerStyle={styles.messagesContainer}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nachricht schreiben..."
          value={newMessage}
          onChangeText={setNewMessage}
          placeholderTextColor={colors.grayDark}
          multiline
        />
        <TouchableOpacity onPress={sendMessage} style={styles.sendButton} disabled={loading}>
          <Ionicons name="send" size={24} color={colors.buttonText} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  messagesContainer: { padding: 16, paddingBottom: 80 },
  message: {
    marginBottom: 12,
    padding: 10,
    backgroundColor: colors.grayLight,
    borderRadius: 8
  },
  username: { fontWeight: 'bold', marginBottom: 4, color: colors.primary },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderColor: colors.grayLight,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.grayDark,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    color: colors.text,
    maxHeight: 120,
  },
  sendButton: {
    backgroundColor: colors.primary,
    padding: 10,
    borderRadius: 50,
  },
});
