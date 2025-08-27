import React from 'react';
import { Platform, KeyboardAvoidingView, ScrollView, SafeAreaView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Screen({
  children,
  scroll = true,
  contentContainerStyle,
  style,
  keyboardOffset = 80,
  padBottom = true,     // Tab-Screens: true; Stack-Screens: false
  extraBottom = 84,     // Platz für Tabbar + Floating-Plus
}) {
  const insets = useSafeAreaInsets();
  const bottomPadding = (padBottom ? extraBottom : 0) + (insets?.bottom || 0);

  const ScrollBody = () => (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        { padding: 16, paddingBottom: bottomPadding, flexGrow: 1 }, // <- flexGrow wichtig fürs Scrollen
        contentContainerStyle,
      ]}
    >
      {children}
    </ScrollView>
  );

  const PlainBody = () => (
    <View style={[{ flex: 1, padding: 16, paddingBottom: bottomPadding }, contentContainerStyle]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: '#fff' }, style]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}  // <- Android: 'height' hilft
        keyboardVerticalOffset={keyboardOffset}
      >
        {scroll ? <ScrollBody /> : <PlainBody />}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
