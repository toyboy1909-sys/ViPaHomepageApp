import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';

export default function CreatePostScreen({ navigation }) {
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState(null);
  const [mediaType, setMediaType] = useState('image');
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setMediaUrl(result.assets[0].uri);
      setMediaType(result.assets[0].type === 'video' ? 'video' : 'image');
    }
  };

  const handleSubmit = async () => {
    if (!mediaUrl) {
      Alert.alert('Fehler', 'Bitte wähle ein Bild oder Video aus.');
      return;
    }

    setUploading(true);

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      Alert.alert('Fehler', 'Benutzer nicht gefunden.');
      setUploading(false);
      return;
    }

    const { error } = await supabase.from('posts').insert([
      {
        user_id: user.id,
        media_url: mediaUrl,
        media_type: mediaType,
        caption,
      },
    ]);

    if (error) {
      Alert.alert('Fehler beim Speichern', error.message);
    } else {
      // Punkte +5 vergeben
      await supabase.rpc('add_user_points', {
        input_user_id: user.id,
        input_points: 5,
      });

      Alert.alert('Erfolg', 'Beitrag wurde gepostet!');
      navigation.goBack();
    }

    setUploading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Neuen Beitrag erstellen</Text>

      <TouchableOpacity style={styles.mediaPicker} onPress={pickImage}>
        {mediaUrl ? (
          <Image source={{ uri: mediaUrl }} style={styles.preview} />
        ) : (
          <Text style={styles.mediaText}>Bild oder Video auswählen</Text>
        )}
      </TouchableOpacity>

      <TextInput
        placeholder="Beschreibung mit #hashtags"
        style={styles.input}
        value={caption}
        onChangeText={setCaption}
        multiline
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={uploading}>
        <Text style={styles.buttonText}>{uploading ? 'Speichern...' : 'Posten'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
  },
  mediaPicker: {
    backgroundColor: colors.grayLight,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderRadius: 10,
  },
  mediaText: {
    color: colors.text,
  },
  preview: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  input: {
    backgroundColor: colors.grayLight,
    padding: 12,
    borderRadius: 8,
    color: colors.text,
    height: 100,
    marginBottom: 16,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
