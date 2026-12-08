import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/text';
import { Button, Icon, Small } from '@/components/ui';
import { C, G, R, S, shadow } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { mensajeError } from '@/lib/supabase';

export default function Bienvenida() {
  const { enviarCodigo, verificarCodigo } = useAuth();
  const insets = useSafeAreaInsets();
  const [paso, setPaso] = useState<'email' | 'codigo'>('email');
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const pedirCodigo = async () => {
    setError(null);
    setCargando(true);
    try {
      await enviarCodigo(email);
      setPaso('codigo');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  const entrar = async () => {
    setError(null);
    setCargando(true);
    try {
      await verificarCodigo(email, codigo);
      // La navegación cambia sola: a registro (si no hay perfil) o a la app.
    } catch (e) {
      setError(mensajeError(e));
      setCargando(false);
    }
  };

  return (
    <LinearGradient colors={G.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <View style={styles.blobA} />
      <View style={styles.blobB} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', padding: S.xl, paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }}
          keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeIn.duration(700)} style={{ alignItems: 'center', gap: 10 }}>
            <View style={styles.logoMark}>
              <Icon name="heart" size={40} color={C.coral} />
            </View>
            <Text style={styles.logo}>HugzUp</Text>
            <Text style={styles.tagline}>Conexión y amor para hacer el mundo un poco más feliz</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.card}>
            {paso === 'email' ? (
              <>
                <Text style={styles.title}>Entra o crea tu cuenta</Text>
                <Small>Te enviaremos un código a tu email. Sin contraseñas.</Small>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="tu@email.com"
                  placeholderTextColor={C.inkMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  style={styles.input}
                  onSubmitEditing={() => emailValido && pedirCodigo()}
                  returnKeyType="send"
                />
                {error && <Text style={styles.error}>{error}</Text>}
                <Button title={cargando ? 'Enviando…' : 'Enviar código'} icon="mail" onPress={pedirCodigo} disabled={!emailValido || cargando} />
              </>
            ) : (
              <>
                <Text style={styles.title}>Revisa tu email</Text>
                <Small>
                  Hemos enviado un código a <Text style={{ fontWeight: '700', color: C.ink }}>{email.trim()}</Text>. Puede tardar un minuto; mira también en spam.
                </Small>
                <TextInput
                  value={codigo}
                  onChangeText={(t) => setCodigo(t.replace(/\D/g, ''))}
                  placeholder="Código"
                  placeholderTextColor={C.inkMuted}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                  maxLength={8}
                  style={[styles.input, styles.codeInput]}
                  onSubmitEditing={() => codigo.length >= 6 && entrar()}
                />
                {error && <Text style={styles.error}>{error}</Text>}
                {cargando ? (
                  <ActivityIndicator color={C.coral} style={{ paddingVertical: 14 }} />
                ) : (
                  <Button title="Entrar" icon="arrow-forward" onPress={entrar} disabled={codigo.length < 6} />
                )}
                <Pressable
                  onPress={() => {
                    setPaso('email');
                    setCodigo('');
                    setError(null);
                  }}
                  hitSlop={8}
                  style={{ alignSelf: 'center' }}>
                  <Text style={{ color: C.coralDark, fontWeight: '700' }}>Cambiar email o pedir otro código</Text>
                </Pressable>
              </>
            )}
          </Animated.View>

          <Text style={styles.legal}>Solo para mayores de 18 años. Al continuar aceptas los términos de uso y la política de privacidad.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  blobA: { position: 'absolute', width: 320, height: 320, borderRadius: 160, backgroundColor: 'rgba(255,255,255,0.12)', top: -110, right: -90 },
  blobB: { position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(255,255,255,0.08)', bottom: 80, left: -100 },
  logoMark: { width: 84, height: 84, borderRadius: 28, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...shadow, shadowOpacity: 0.2 },
  logo: { fontSize: 40, fontWeight: '800', color: C.white, letterSpacing: -1.2 },
  tagline: { fontSize: 15, color: 'rgba(255,255,255,0.92)', textAlign: 'center', fontStyle: 'italic', maxWidth: 280 },
  card: { backgroundColor: C.white, borderRadius: R.xl, padding: S.xl, gap: S.md, marginVertical: S.xl, ...shadow, shadowOpacity: 0.18 },
  title: { fontSize: 22, fontWeight: '800', color: C.ink, letterSpacing: -0.4 },
  input: {
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: R.sm,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    color: C.ink,
    backgroundColor: C.bg,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  codeInput: { fontSize: 26, letterSpacing: 8, textAlign: 'center', fontFamily: 'PlusJakartaSans_700Bold' },
  error: { color: C.danger, fontSize: 14, fontWeight: '600' },
  legal: { color: 'rgba(255,255,255,0.85)', fontSize: 12, textAlign: 'center', lineHeight: 17 },
});
