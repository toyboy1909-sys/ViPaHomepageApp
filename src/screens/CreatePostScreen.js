import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import { supabase } from '../supabase/supabaseClient';
import colors from '../theme/colors';
import Screen from '../components/Screen';

export default function CreatePostScreen({ navigation }) {
  const [caption, setCaption] = useState('');
  const [mediaUri, setMediaUri] = useState(null);
  const [mediaType, setMediaType] = useState('image'); // 'image' | 'video'
  const [uploading, setUploading] = useState(false);

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Berechtigung benötigt', 'Bitte erlaube den Zugriff auf deine Mediathek.');
      return false;
    }
    return true;
  };

  const pickMedia = async () => {
    const ok = await requestPermission();
    if (!ok) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 0.8,
      videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setMediaUri(asset.uri);
      setMediaType(asset.type === 'video' ? 'video' : 'image');
    }
  };

  const uploadToStorage = async (uri, userId) => {
    // Bucket-Name anpassen, falls bei dir anders (erstelle z.B. 'posts')
    const bucket = 'posts';
    // Dateiendung grob aus URI ableiten
    const ext = (uri.split('.').pop() || (mediaType === 'video' ? 'mp4' : 'jpg')).toLowerCase();
    const path = `${userId}/${Date.now()}.${ext}`;
    const contentType = mediaType === 'video' ? `video/${ext}` : `image/${ext}`;

    // Datei holen und als ArrayBuffer hochladen
    const res = await fetch(uri);
    const blob = await res.blob();
    const arrayBuffer = await blob.arrayBuffer();

    const { error: upErr } = await supabase
      .storage
      .from(bucket)
      .upload(path, arrayBuffer, { contentType, upsert: false });

    if (upErr) throw upErr;

    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
    return pub.publicUrl;
  };

  const handleSubmit = async () => {
    if (!mediaUri) {
      Alert.alert('Fehler', 'Bitte wähle ein Bild oder Video aus.');
      return;
    }

    setUploading(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth?.user;
      if (!user?.id) {
        Alert.alert('Fehler', 'Benutzer nicht gefunden.');
        return;
      }

      // Datei zu Supabase Storage hochladen → öffentliche URL bekommen
      const publicUrl = await uploadToStorage(mediaUri, user.id);

      // Post in DB anlegen
      const { error } = await supabase.from('posts').insert([{
        user_id: user.id,
        media_url: publicUrl,
        media_type: mediaType,
        caption: caption?.trim() || null,
      }]);

      if (error) throw error;

      // Punkte +5
      const { error: pointsErr } = await supabase.rpc('add_user_points', {
        input_user_id: user.id,
        input_points: 5,
      });
      if (pointsErr) console.warn('add_user_points fehlgeschlagen:', pointsErr.message);

      Alert.alert('Erfolg', 'Beitrag wurde gepostet!');
      navigation.goBack();
    } catch (e) {
      console.error('Post-Fehler:', e?.message);
      Alert.alert('Fehler', e?.message || 'Upload fehlgeschlagen.');
    } finally {
      setUploading(false);
    }
  };

  return (
    // Stack-Screen: kein Extra-Tab-Padding
    <Screen padBottom={false} contentContainerStyle={styles.container}>
      <Text style={styles.header}>Neuen Beitrag erstellen</Text>

      <TouchableOpacity style={styles.mediaPicker} onPress={pickMedia} disabled={uploading}>
        {mediaUri ? (
          mediaType === 'image' ? (
            <Image source={{ uri: mediaUri }} style={styles.preview} />
          ) : (
            <Video
              source={{ uri: mediaUri }}
              style={styles.preview}
              useNativeControls
              resizeMode="cover"
            />
          )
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
        placeholderTextColor={colors.grayDark}
      />

      <TouchableOpacity
        style={[styles.button, uploading && { opacity: 0.7 }]}
        onPress={handleSubmit}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color={colors.buttonText} />
        ) : (
          <Text style={styles.buttonText}>Posten</Text>
        )}
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.background,
    flexGrow: 1,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
  },
  mediaPicker: {
    backgroundColor: colors.grayLight,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderRadius: 10,
    overflow: 'hidden',
  },
  mediaText: { color: colors.text },
  preview: { width: '100%', height: '100%' },
  input: {
    backgroundColor: colors.grayLight,
    padding: 12,
    borderRadius: 8,
    color: colors.text,
    height: 100,
    marginBottom: 16,
    textAlignVertical: 'top',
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
