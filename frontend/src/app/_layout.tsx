import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_400Regular_Italic,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_600SemiBold_Italic,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { C } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/lib/auth';
import { StoreProvider } from '@/lib/store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_400Regular_Italic,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_600SemiBold_Italic,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!loaded && !error) return null;

  return (
    <AuthProvider>
      <StoreProvider>
        <AppStack />
      </StoreProvider>
    </AuthProvider>
  );
}

function AppStack() {
  const { mode, loading, session, perfil } = useAuth();

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;

  // Modo demo: sin Supabase, se entra directamente con datos de ejemplo.
  const dentro = mode === 'demo' || (!!session && !!perfil);
  const sinSesion = mode === 'real' && !session;
  const sinPerfil = mode === 'real' && !!session && !perfil;

  const font = 'PlusJakartaSans_800ExtraBold';
  return (
    <>
      <StatusBar style={dentro ? 'dark' : sinSesion ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.bg },
          headerTintColor: C.ink,
          headerTitleStyle: { color: C.ink, fontFamily: font, fontSize: 17 },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: C.bg },
        }}>
        <Stack.Protected guard={dentro} redirectTo={sinPerfil ? '/registro' : '/bienvenida'}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="pedir" options={{ title: 'Pedir un abrazo', presentation: 'modal' }} />
          <Stack.Screen name="especiales" options={{ title: 'Abrazos especiales' }} />
          <Stack.Screen name="angel" options={{ title: 'Ángel de la guarda' }} />
          <Stack.Screen name="encuentro/[id]" options={{ title: 'Tu abrazo' }} />
          <Stack.Screen name="chat/[id]" options={{ title: 'Chat' }} />
          <Stack.Screen name="recuerdos/[id]" options={{ title: 'Mis abrazos' }} />
        </Stack.Protected>
        <Stack.Protected guard={sinSesion} redirectTo={sinPerfil ? '/registro' : '/'}>
          <Stack.Screen name="bienvenida" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={sinPerfil} redirectTo={sinSesion ? '/bienvenida' : '/'}>
          <Stack.Screen name="registro" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
