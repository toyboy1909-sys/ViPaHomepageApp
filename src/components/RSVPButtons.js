import { View, Button } from 'react-native';

export default function RSVPButtons({ onRSVP }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Button title="✅ Ich komme" onPress={() => onRSVP('yes')} />
      <Button title="🤔 Vielleicht" onPress={() => onRSVP('maybe')} />
      <Button title="❌ Nein" onPress={() => onRSVP('no')} />
    </View>
  );
}
