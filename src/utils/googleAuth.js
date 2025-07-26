import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useEffect } from 'react';
import * as AuthSession from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

const CLIENT_ID = '546080049664-lg1v2gbhfj4dcssk1lj3q70hihvd4ktb.apps.googleusercontent.com';

export function useGoogleAuth() {
  const redirectUri = AuthSession.makeRedirectUri({
    useProxy: true,
  });

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: CLIENT_ID,
    redirectUri,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      console.log('🔐 Google Login erfolgreich:', authentication);
      // Hier kannst du später Supabase-Social-Login integrieren
    }
  }, [response]);

  return { promptAsync };
}
