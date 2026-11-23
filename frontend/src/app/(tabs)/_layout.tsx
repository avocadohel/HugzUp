import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router/tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IconName } from '@/components/ui';
import { C } from '@/constants/theme';
import { useStore } from '@/lib/store';

const icon = (on: IconName, off: IconName) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return (
      <View
        style={{
          width: 48,
          height: 32,
          borderRadius: 16,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: focused ? C.coralSoft : 'transparent',
        }}>
        <Ionicons name={focused ? on : off} size={22} color={focused ? C.coralDark : C.inkMuted} />
      </View>
    );
  };

export default function TabsLayout() {
  const { state } = useStore();
  const insets = useSafeAreaInsets();
  const activeChats = state.chats.length;
  const font = 'PlusJakartaSans_700Bold';

  return (
    <Tabs
      screenListeners={{ tabPress: () => Haptics.selectionAsync().catch(() => {}) }}
      screenOptions={{
        tabBarActiveTintColor: C.coralDark,
        tabBarInactiveTintColor: C.inkMuted,
        tabBarLabelStyle: { fontFamily: font, fontSize: 11, marginTop: 2 },
        tabBarStyle: {
          position: 'absolute',
          left: 0,
          right: 0,
          marginHorizontal: 14,
          bottom: Math.max(insets.bottom, 12),
          height: 70,
          paddingTop: 8,
          paddingBottom: 8,
          borderRadius: 26,
          backgroundColor: C.white,
          borderTopWidth: 0,
          shadowColor: '#4A2620',
          shadowOpacity: 0.14,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 10 },
          elevation: 14,
        },
        tabBarItemStyle: { paddingTop: 0 },
        headerStyle: { backgroundColor: C.bg },
        headerTitleStyle: { color: C.ink, fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 17 },
        headerShadowVisible: false,
      }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio', headerShown: false, tabBarIcon: icon('heart', 'heart-outline') }} />
      <Tabs.Screen name="puntos" options={{ title: 'Puntos', headerTitle: 'Puntos HugzUp', tabBarIcon: icon('location', 'location-outline') }} />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarIcon: icon('chatbubbles', 'chatbubbles-outline'),
          tabBarBadge: activeChats || undefined,
          tabBarBadgeStyle: { backgroundColor: C.coral, fontFamily: font, fontSize: 10 },
        }}
      />
      <Tabs.Screen name="recuerdos" options={{ title: 'Mis abrazos', tabBarIcon: icon('book', 'book-outline') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Mi cielo', headerShown: false, tabBarIcon: icon('sparkles', 'sparkles-outline') }} />
    </Tabs>
  );
}
