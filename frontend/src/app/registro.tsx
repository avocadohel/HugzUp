import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { Text } from '@/components/text';
import { Button, Chip, Icon, IconBadge, Note, Row, Small } from '@/components/ui';
import { C, G, R, S, shadow } from '@/constants/theme';
import { edad, useAuth } from '@/lib/auth';
import type { Perfil } from '@/lib/supabase';
import { mensajeError } from '@/lib/supabase';

const GENEROS: { id: NonNullable<Perfil['genero']>; label: string }[] = [
  { id: 'mujer', label: 'Mujer' },
  { id: 'hombre', label: 'Hombre' },
  { id: 'no_binario', label: 'No binario' },
  { id: 'prefiero_no_decir', label: 'Prefiero no decirlo' },
];

/** Devuelve la fecha en formato AAAA-MM-DD si es una fecha real, o null. */
function fechaValida(d: string, m: string, y: string) {
  const dd = Number(d);
  const mm = Number(m);
  const yy = Number(y);
  if (!dd || !mm || y.length !== 4 || yy < 1900) return null;
  const f = new Date(yy, mm - 1, dd);
  if (f.getFullYear() !== yy || f.getMonth() !== mm - 1 || f.getDate() !== dd) return null;
  return `${yy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}

export default function Registro() {
  const { crearPerfil, cerrarSesion, session } = useAuth();
  const insets = useSafeAreaInsets();
  const [nombre, setNombre] = useState('');
  const [dia, setDia] = useState('');
  const [mes, setMes] = useState('');
  const [anio, setAnio] = useState('');
  const [genero, setGenero] = useState<Perfil['genero']>(null);
  const [acepto, setAcepto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mesRef = useRef<ComponentRef<typeof TextInput>>(null);
  const anioRef = useRef<ComponentRef<typeof TextInput>>(null);

  const fecha = fechaValida(dia, mes, anio);
  const años = fecha ? edad(fecha) : null;
  const menor = años !== null && años < 18;
  const listo = nombre.trim().length > 0 && !!fecha && !menor && acepto && !cargando;

  const enviando = useRef(false);
  const guardar = async () => {
    if (!fecha || enviando.current) return;
    enviando.current = true;
    setError(null);
    setCargando(true);
    try {
      await crearPerfil({ nombre, fecha_nacimiento: fecha, genero });
    } catch (e) {
      setError(mensajeError(e));
      setCargando(false);
    } finally {
      enviando.current = false;
    }
  };

  return (
    <LinearGradient colors={[C.bg, '#fafafa']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: S.xl, paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32, gap: S.lg }} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.duration(500)} style={{ gap: 6 }}>
            <IconBadge name="sparkles" size={52} />
            <Text style={styles.h1}>¡Qué alegría conocerte!</Text>
            <Small>Solo lo esencial. Puedes completar después.</Small>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Icon name="person" size={18} color={C.coral} />
              <Text style={styles.label}>¿Cómo te llamas?</Text>
            </View>
            <TextInput
              value={nombre}
              onChangeText={setNombre}
              placeholder="Tu nombre"
              placeholderTextColor={C.inkMuted}
              maxLength={40}
              autoComplete="given-name"
              style={[styles.input, nombre.trim().length > 0 && styles.inputValid]}
            />
            {nombre.trim().length > 0 && (
              <Animated.View entering={FadeInRight.duration(300)} style={{ position: 'absolute', right: 16, top: 52 }}>
                <Icon name="checkmark-circle" size={20} color={C.success} />
              </Animated.View>
            )}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Icon name="calendar" size={18} color={C.coral} />
              <Text style={styles.label}>Fecha de nacimiento</Text>
            </View>
            <Row>
              <TextInput
                value={dia}
                onChangeText={(t) => {
                  const v = t.replace(/\D/g, '');
                  setDia(v);
                  if (v.length === 2) mesRef.current?.focus();
                }}
                placeholder="DD"
                placeholderTextColor={C.inkMuted}
                keyboardType="number-pad"
                maxLength={2}
                style={[styles.input, styles.dateInput, dia.length === 2 && styles.inputValid]}
              />
              <TextInput
                ref={mesRef}
                value={mes}
                onChangeText={(t) => {
                  const v = t.replace(/\D/g, '');
                  setMes(v);
                  if (v.length === 2) anioRef.current?.focus();
                }}
                placeholder="MM"
                placeholderTextColor={C.inkMuted}
                keyboardType="number-pad"
                maxLength={2}
                style={[styles.input, styles.dateInput, mes.length === 2 && styles.inputValid]}
              />
              <TextInput
                ref={anioRef}
                value={anio}
                onChangeText={(t) => setAnio(t.replace(/\D/g, ''))}
                placeholder="AAAA"
                placeholderTextColor={C.inkMuted}
                keyboardType="number-pad"
                maxLength={4}
                style={[styles.input, styles.dateInput, { flex: 1.5 }, anio.length === 4 && styles.inputValid]}
              />
            </Row>
            {fecha && años !== null && (
              <Animated.View entering={FadeInRight.duration(300)} style={[styles.ageDisplay, menor && { backgroundColor: '#ffe0e0' }]}>
                <Text style={[styles.ageText, menor && { color: C.danger }]}>
                  {menor ? `${años} años · No permitido` : `${años} años · ✓`}
                </Text>
              </Animated.View>
            )}
            {anio.length === 4 && !fecha && <Text style={styles.error}>Esa fecha no existe.</Text>}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(500)} style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Icon name="person-outline" size={18} color={C.coral} />
              <Text style={styles.label}>Género</Text>
              <Text style={{ color: C.inkMuted, fontSize: 13, fontWeight: '500' }}>(opcional)</Text>
            </View>
            <Small style={{ marginBottom: 10 }}>Para filtros al pedir abrazo.</Small>
            <Row style={{ flexWrap: 'wrap' }}>
              {GENEROS.map((g) => (
                <Chip key={g.id} label={g.label} selected={genero === g.id} onPress={() => setGenero(genero === g.id ? null : g.id)} />
              ))}
            </Row>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(400).duration(500)}>
            <Pressable onPress={() => setAcepto(!acepto)} style={[styles.card, { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14 }]}>
              <Switch value={acepto} onValueChange={setAcepto} trackColor={{ true: C.coral, false: C.line }} thumbColor={C.white} style={{ marginTop: 2 }} />
              <Text style={{ flex: 1, color: C.ink, lineHeight: 20, fontSize: 14 }}>
                Tengo 18 años o más y acepto los <Text style={{ fontWeight: '700' }}>términos de uso</Text> y la{' '}
                <Text style={{ fontWeight: '700' }}>política de privacidad</Text>.
              </Text>
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500).duration(500)}>
            <Note icon="lock-closed">Tu ubicación nunca se guarda. Todo se queda en tu móvil.</Note>
          </Animated.View>

          {error && (
            <Animated.View entering={FadeInDown.duration(300)}>
              <Text style={styles.error}>{error}</Text>
            </Animated.View>
          )}

          <Animated.View entering={FadeInDown.delay(550).duration(500)}>
            <Button title={cargando ? 'Creando tu perfil…' : 'Empezar a abrazar'} icon="heart" onPress={guardar} disabled={!listo} />
          </Animated.View>

          <Pressable onPress={cerrarSesion} hitSlop={8} style={{ alignSelf: 'center' }}>
            <Text style={{ color: C.inkSoft, fontWeight: '600', fontSize: 13 }}>No soy {session?.user.email}. Salir</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.6, marginTop: 10 },
  card: { backgroundColor: C.white, borderRadius: R.lg, padding: S.lg, gap: S.sm, ...shadow },
  label: { fontSize: 15, fontWeight: '700', color: C.ink },
  input: {
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: R.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: C.ink,
    backgroundColor: C.bg,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  inputValid: {
    borderColor: '#4ade80',
    backgroundColor: '#f0fdf4',
  },
  dateInput: { flex: 1, textAlign: 'center' },
  ageDisplay: {
    backgroundColor: '#f0fdf4',
    borderRadius: R.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 8,
  },
  ageText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#22c55e',
  },
  error: { color: C.danger, fontSize: 14, fontWeight: '600' },
});
