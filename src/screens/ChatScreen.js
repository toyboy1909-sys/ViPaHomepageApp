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
    let { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) setMessages(data);
    setLoading(false);
  };

  const sendMessage = async () => {
    if (newMessage.trim() === '') return;

    const { data: userData } = await supabase.auth.getUser();
    const user_id = userData?.user?.id;
    const username = userData?.user?.email || 'DemoUser';

    if (!user_id) {
      alert('Du musst eingeloggt sein!');
      return;
    }

    await supabase.from('messages').insert([
      {
        user_id,
        username,
        content: newMessage.trim()
      }
    ]);

    setNewMessage('');
    Keyboard.dismiss();
    fetchMessages();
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
            <Text style={styles.username}>{item.username}:</Text>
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
        <TouchableOpacity onPress={sendMessage} style={styles.sendButton}>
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
