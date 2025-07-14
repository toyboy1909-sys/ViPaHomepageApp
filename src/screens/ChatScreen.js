import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';
import supabase from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const fetchMessages = async () => {
    let { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error) setMessages(data);
  };

  const sendMessage = async () => {
    if (newMessage.trim() === '') return;

    const user = supabase.auth.getUser();
    const username = 'DemoUser'; // <- Hier kannst du deinen eingeloggten Benutzernamen einsetzen

    await supabase.from('messages').insert([
      {
        user_id: user.id,
        username,
        content: newMessage
      }
    ]);
    setNewMessage('');
    fetchMessages();
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.message}>
            <Text style={styles.username}>{item.username}:</Text>
            <Text>{item.content}</Text>
          </View>
        )}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nachricht schreiben..."
          value={newMessage}
          onChangeText={setNewMessage}
        />
        <Button title="Senden" onPress={sendMessage} color={colors.primary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.background },
  message: {
    marginBottom: 12,
    padding: 8,
    backgroundColor: colors.grayLight,
    borderRadius: 8
  },
  username: { fontWeight: 'bold', marginBottom: 4, color: colors.primary },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.grayDark,
    borderRadius: 8,
    padding: 8,
    marginRight: 8
  }
});
