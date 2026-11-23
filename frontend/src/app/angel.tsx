import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button, Card, H2, Note, P, Small } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { fmtDate, fmtTime, useStore } from '@/lib/store';
import { Text } from '@/components/text';

export default function Angel() {
  const { state, dispatch } = useStore();
  const [name, setName] = useState(state.angel?.name ?? '');
  const [contact, setContact] = useState(state.angel?.contact ?? '');
  const [pin, setPin] = useState(state.alarmPin);

  const save = () => {
    if (pin && !/^\d{4}$/.test(pin)) {
      Alert.alert('PIN no válido', 'El PIN de alarma debe tener 4 números.');
      return;
    }
    dispatch({ type: 'setAngel', angel: name.trim() ? { name: name.trim(), contact: contact.trim() } : null, pin });
    router.back();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
      <Card style={{ margin: 16, marginBottom: 0, backgroundColor: C.coralSoft, borderColor: C.coralSoft }}>
        <Text style={{ fontSize: 17, fontWeight: '800', color: C.ink }}>👼 Alguien que te cuida, sin GPS</Text>
        <P>
          Como los Puntos HugzUp son fijos, tu ángel recibe el punto, la hora y los perfiles de las personas con las que quedas. Nunca tu ubicación.
        </P>
      </Card>
      <View style={{ padding: 16, gap: 12 }}>
        <H2>Tu persona de confianza</H2>
        <TextInput value={name} onChangeText={setName} placeholder="Nombre (p. ej. Laura)" placeholderTextColor={C.inkMuted} style={styles.input} />
        <TextInput
          value={contact}
          onChangeText={setContact}
          placeholder="Teléfono o email"
          placeholderTextColor={C.inkMuted}
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <H2>PIN de alarma</H2>
        <Small>
          Al terminar un abrazo te preguntamos «¿todo bien?». Si respondes con este PIN, parecerá una respuesta normal, pero avisará a tu ángel en silencio.
          Sirve si alguien está mirando tu móvil.
        </Small>
        <TextInput
          value={pin}
          onChangeText={setPin}
          placeholder="4 números"
          placeholderTextColor={C.inkMuted}
          keyboardType="number-pad"
          maxLength={4}
          secureTextEntry
          style={styles.input}
        />

        <Button title="Guardar" onPress={save} />

        {state.angelAlerts.length > 0 && (
          <>
            <H2>Avisos enviados a tu ángel (demo)</H2>
            {state.angelAlerts.map((a) => (
              <Card key={a.id}>
                <Small>
                  {fmtDate(a.at)} · {fmtTime(a.at)}
                </Small>
                <Text style={{ color: C.ink }}>{a.text}</Text>
              </Card>
            ))}
          </>
        )}

        <Note>Si quieres compartir tu ubicación en directo, desde el encuentro abrimos la función de tu propio móvil (Google Maps o Buscar), fuera de HugzUp.</Note>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1.5, borderColor: C.line, borderRadius: R.sm, padding: 12, fontSize: 16, color: C.ink, backgroundColor: C.white },
});
