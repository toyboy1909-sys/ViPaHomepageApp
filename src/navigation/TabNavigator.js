// src/navigation/TabNavigator.js
import * as React from 'react';
import { View, Platform, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeScreen from '../screens/HomeScreen';
import DiscoverScreen from '../screens/DiscoverScreen';
import ErlebnisErstellenScreen from '../screens/ErlebnisErstellenScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MembershipScreen from '../screens/MembershipScreen';
import colors from '../theme/colors';
import { supabase } from '../supabase/supabaseClient';

const Tab = createBottomTabNavigator();

const isPrivileged = (role) => role === 'premium' || role === 'organizer';

function useUserRole() {
  const [role, setRole] = React.useState('free');
  React.useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        let r = user?.user_metadata?.role || user?.app_metadata?.role || null;
        if (!r && user?.id) {
          const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
          if (data?.role) r = data.role;
        }
        if (isMounted) setRole(r || 'free');
      } catch {
        if (isMounted) setRole('free');
      }
    })();
    return () => { isMounted = false; };
  }, []);
  return role;
}

function CenterActionButton({ children, onPress, accessibilityLabel }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={styles.centerButtonWrap}
    >
      <View style={styles.centerButton}>{children}</View>
    </TouchableOpacity>
  );
}

export default function TabNavigator() {
  const role = useUserRole();
  const insets = useSafeAreaInsets();

  // dynamische Tabbar-Styles (höher setzen, nicht mit Systemleiste kollidieren)
  const tabBarStyle = {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: Math.max(16, insets.bottom + 10), // ⬅️ höher
    height: 64,                                // etwas niedriger
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingBottom: 8,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 12,
    borderTopWidth: 0,
    overflow: 'visible',
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.buttonText,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.grayDark,
        tabBarStyle,
        tabBarLabelStyle: { fontSize: 11, marginBottom: 2 },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          switch (route.name) {
            case 'Home': iconName = focused ? 'home' : 'home-outline'; break;
            case 'Discover': iconName = focused ? 'search' : 'search-outline'; break;
            case 'Erstellen': iconName = focused ? 'add' : 'add'; break; // wird über Button gerendert
            case 'Chat': iconName = focused ? 'chatbubble' : 'chatbubble-outline'; break;
            case 'Profil': iconName = focused ? 'person' : 'person-outline'; break;
            case 'Mitgliedschaft': iconName = focused ? 'star' : 'star-outline'; break;
            default: iconName = 'ellipse';
          }
          const finalSize = focused ? size + 2 : size;
          return <Ionicons name={iconName} size={finalSize} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ tabBarLabel: 'Entdecken', headerTitle: 'Entdecken' }}
      />
      <Tab.Screen
        name="Erstellen"
        component={ErlebnisErstellenScreen}
        options={{
          tabBarLabel: 'Erstellen',
          unmountOnBlur: true,
          tabBarIcon: () => null, // vermeiden, dass doppelt gerendert wird
          tabBarButton: (props) => (
            <CenterActionButton onPress={props.onPress} accessibilityLabel="Neues Erlebnis erstellen">
              <Ionicons name="add" size={28} color={colors.buttonText} />
            </CenterActionButton>
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            if (!isPrivileged(role)) {
              e.preventDefault();
              navigation.navigate('Mitgliedschaft');
            }
          },
        })}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            if (!isPrivileged(role)) {
              e.preventDefault();
              navigation.navigate('Mitgliedschaft');
            }
          },
        })}
      />
      <Tab.Screen name="Profil" component={ProfileScreen} />
      <Tab.Screen name="Mitgliedschaft" component={MembershipScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  centerButtonWrap: {
    top: -18, // ⬅️ weniger Lift, sitzt optisch zentrierter
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 14,
  },
});
