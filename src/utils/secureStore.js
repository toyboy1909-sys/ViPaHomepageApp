import * as SecureStore from 'expo-secure-store';

// 🔐 Speichern
export async function saveLoginCredentials(email, password) {
  try {
    await SecureStore.setItemAsync('user_email', email);
    await SecureStore.setItemAsync('user_password', password);
    console.log('✅ Login-Daten gespeichert');
  } catch (error) {
    console.error('❌ Fehler beim Speichern:', error);
  }
}

// 🗑️ Löschen
export async function deleteLoginCredentials() {
  try {
    await SecureStore.deleteItemAsync('user_email');
    await SecureStore.deleteItemAsync('user_password');
    console.log('🧹 Login-Daten gelöscht');
  } catch (error) {
    console.error('❌ Fehler beim Löschen:', error);
  }
}

// 📦 Laden
export async function loadLoginCredentials() {
  try {
    const email = await SecureStore.getItemAsync('user_email');
    const password = await SecureStore.getItemAsync('user_password');
    return { email, password };
  } catch (error) {
    console.error('❌ Fehler beim Laden:', error);
    return { email: '', password: '' };
  }
}

