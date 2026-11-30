import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/text';
import { Button, Chip, IconBadge, Note, Row, Small } from '@/components/ui';
import { C, R, S, shadow } from '@/constants/theme';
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
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: S.xl, paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32, gap: S.lg }} keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeInDown.duration(500)} style={{ gap: 6 }}>
          <IconBadge name="sparkles" size={52} />
          <Text style={styles.h1}>¡Qué alegría conocerte!</Text>
          <Small>Cuéntanos lo justo para empezar. Podrás cambiarlo después.</Small>
        </Animated.View>

        <View style={styles.card}>
          <Text style={styles.label}>¿Cómo te llamas?</Text>
          <TextInput
            value={nombre}
            onChangeText={setNombre}
            placeholder="Tu nombre"
            placeholderTextColor={C.inkMuted}
            maxLength={40}
            autoComplete="given-name"
            style={styles.input}
          />

          <Text style={styles.label}>Fecha de nacimiento</Text>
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
              style={[styles.input, styles.dateInput]}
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
              style={[styles.input, styles.dateInput]}
            />
            <TextInput
              ref={anioRef}
              value={anio}
              onChangeText={(t) => setAnio(t.replace(/\D/g, ''))}
              placeholder="AAAA"
              placeholderTextColor={C.inkMuted}
              keyboardType="number-pad"
              maxLength={4}
              style={[styles.input, styles.dateInput, { flex: 1.5 }]}
            />
          </Row>
          {anio.length === 4 && !fecha && <Text style={styles.error}>Esa fecha no existe.</Text>}
          {menor && <Text style={styles.error}>HugzUp es solo para mayores de 18 años.</Text>}

          <Text style={styles.label}>Género (opcional)</Text>
          <Small>Sirve para que otras personas puedan usar el filtro de género al pedir un abrazo.</Small>
          <Row style={{ flexWrap: 'wrap' }}>
            {GENEROS.map((g) => (
              <Chip key={g.id} label={g.label} selected={genero === g.id} onPress={() => setGenero(genero === g.id ? null : g.id)} />
            ))}
          </Row>
        </View>

        <Pressable onPress={() => setAcepto(!acepto)} style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
          <Text style={{ flex: 1, color: C.ink, lineHeight: 20 }}>
            Tengo 18 años o más y acepto los <Text style={{ fontWeight: '700' }}>términos de uso</Text> y la{' '}
            <Text style={{ fontWeight: '700' }}>política de privacidad</Text>.
          </Text>
          <Switch value={acepto} onValueChange={setAcepto} trackColor={{ true: C.coral, false: C.line }} thumbColor={C.white} />
        </Pressable>

        <Note icon="lock-closed">
          Tu ubicación nunca se guarda. Tus chats, recibos de abrazos y recuerdos se quedan solo en tu móvil.
        </Note>

        {error && <Text style={styles.error}>{error}</Text>}
        <Button title={cargando ? 'Creando tu perfil…' : 'Empezar a abrazar'} icon="heart" onPress={guardar} disabled={!listo} />
        <Pressable onPress={cerrarSesion} hitSlop={8} style={{ alignSelf: 'center' }}>
          <Text style={{ color: C.inkSoft, fontWeight: '600' }}>No soy {session?.user.email}. Salir</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.6, marginTop: 10 },
  card: { backgroundColor: C.white, borderRadius: R.lg, padding: S.lg, gap: S.sm, ...shadow },
  label: { fontSize: 15, fontWeight: '800', color: C.ink, marginTop: 6 },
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
  dateInput: { flex: 1, textAlign: 'center' },
  error: { color: C.danger, fontSize: 14, fontWeight: '600' },
});
