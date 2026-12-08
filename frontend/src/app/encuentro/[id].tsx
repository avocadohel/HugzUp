import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Modal, Platform, Pressable, StyleSheet, Switch, TextInput, Vibration, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Receipt } from '@/components/receipt';
import { Avatar, Button, Card, H2, Note, P, Pill, Row, Screen, Small, StarsInput } from '@/components/ui';
import { C, R, S } from '@/constants/theme';
import { HUGZ_PER_HUG, POINTS_PER_HUG, hugTypeById, personById, puntoById } from '@/lib/data';
import { fmtTime, useStore } from '@/lib/store';
import { Text } from '@/components/text';

export default function EncuentroScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const enc = state.encuentros.find((e) => e.id === id);

  const [rating, setRating] = useState(5);
  const [keep, setKeep] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [aval, setAval] = useState(true);
  const [rateOpen, setRateOpen] = useState(false);
  const [check, setCheck] = useState<'ask' | 'ok' | null>(null);
  const [pin, setPin] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');

  if (!enc) {
    return (
      <Screen>
        <P>Este encuentro ya no existe.</P>
      </Screen>
    );
  }
  const punto = puntoById(enc.puntoId)!;
  const type = hugTypeById(enc.type);
  const recibo = state.recibos.find((r) => r.encuentroId === enc.id);
  const names = enc.people.map((p) => personById(p)?.name).join(' y ');

  // ----- Pantalla de color del encuentro -----
  if (enc.status === 'en_punto' || enc.status === 'encontrados') {
    const found = enc.status === 'encontrados';
    return (
      <View style={{ flex: 1, backgroundColor: enc.color.hex }}>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={{ flex: 1, padding: S.xl, justifyContent: 'space-between' }}>
          <View style={{ gap: 6 }}>
            <Text style={styles.colorSmall}>{punto.name}</Text>
            <Text style={styles.colorSmall}>{fmtTime(enc.time)} · {type.emoji} {type.label}</Text>
          </View>

          <View style={{ alignItems: 'center', gap: 12 }}>
            {found ? (
              <>
                <Text style={{ fontSize: 72 }}>🫂</Text>
                <Text style={styles.colorBig}>¡Os habéis encontrado!</Text>
                <Text style={styles.colorSmall}>Disfrutad del abrazo. Sin prisas, sin vibraciones.</Text>
              </>
            ) : (
              <>
                <Text style={styles.colorHuge}>{enc.color.name.toUpperCase()}</Text>
                <Text style={styles.colorBig}>Levanta el móvil</Text>
                <Text style={[styles.colorSmall, { textAlign: 'center' }]}>
                  Busca a {names} con la pantalla de este mismo color.
                </Text>
              </>
            )}
          </View>

          <View style={{ gap: 10 }}>
            {found ? (
              <Button variant="dark" title="Abrazo hecho ✓" onPress={() => setRateOpen(true)} />
            ) : (
              <Button
                variant="dark"
                title="Simular detección por Bluetooth"
                onPress={() => {
                  Vibration.vibrate(Platform.OS === 'android' ? 400 : undefined);
                  dispatch({ type: 'setStatus', id: enc.id, status: 'encontrados' });
                }}
              />
            )}
            <Row style={{ justifyContent: 'center', gap: 16 }}>
              {punto.guardian && <SafetyLink label="🛡️ Llamar al guardián" onPress={() => callGuardian(punto.guardian!)} light />}
              <SafetyLink label="⚠️ Falta de respeto" onPress={() => setReportOpen(true)} light />
              <SafetyLink label="Salir" onPress={() => dispatch({ type: 'setStatus', id: enc.id, status: 'pendiente' })} light />
            </Row>
          </View>
        </SafeAreaView>

        <RateModal
          open={rateOpen}
          names={enc.people}
          golden={enc.golden}
          rating={rating}
          setRating={setRating}
          keep={keep}
          setKeep={setKeep}
          photo={photo}
          setPhoto={setPhoto}
          aval={aval}
          setAval={setAval}
          onClose={() => setRateOpen(false)}
          onSubmit={() => {
            setRateOpen(false);
            dispatch({ type: 'completeHug', id: enc.id, rating, keep, photo, aval });
            setCheck('ask');
          }}
        />
        <ReportModal
          open={reportOpen}
          text={reportText}
          setText={setReportText}
          onClose={() => setReportOpen(false)}
          onSend={() => {
            dispatch({ type: 'report', text: reportText || 'Sin descripción', encuentroId: enc.id });
            setReportOpen(false);
            setReportText('');
            Alert.alert('Denuncia enviada', 'Hemos recibido tu denuncia y una copia de la conversación desde tu móvil. La revisaremos enseguida.');
          }}
        />
      </View>
    );
  }

  function callGuardian(name: string) {
    Alert.alert(`Avisando a ${name}`, `${name} es guardián de ${punto.name} en esta franja y ya sabe dónde estás, sin GPS. Llegará en unos minutos.`);
  }

  // ----- Pendiente o cerrado -----
  return (
    <Screen>
      {enc.status === 'cerrado' && check === 'ask' && (
        <Card style={{ borderColor: C.coral, backgroundColor: C.coralSoft }}>
          <H2>¿Todo bien?</H2>
          <Small>Si no respondes, avisaremos a tu ángel de la guarda con el punto, la hora y los perfiles.</Small>
          <Row>
            <Button
              title="Todo bien 💛"
              style={{ flex: 1 }}
              onPress={() => setCheck('ok')}
            />
            <Button
              variant="secondary"
              title="He llegado bien"
              style={{ flex: 1 }}
              onPress={() => {
                if (state.angel) dispatch({ type: 'angelAlert', text: `${state.name} ha llegado bien. Seguimiento terminado.` });
                setCheck('ok');
              }}
            />
          </Row>
          {state.alarmPin ? (
            <>
              <Small>O responde con tu PIN:</Small>
              <Row>
                <TextInput
                  value={pin}
                  onChangeText={setPin}
                  placeholder="PIN"
                  keyboardType="number-pad"
                  secureTextEntry
                  style={[styles.input, { flex: 1 }]}
                />
                <Button
                  small
                  title="Enviar"
                  onPress={() => {
                    if (pin === state.alarmPin) {
                      // Parece una respuesta normal, pero avisa al ángel en silencio.
                      dispatch({ type: 'angelAlert', text: `🚨 PIN de alarma usado tras el abrazo en ${punto.name} (${fmtTime(enc.time)}) con ${names}.` });
                    }
                    setPin('');
                    setCheck('ok');
                  }}
                />
              </Row>
            </>
          ) : null}
          <Pressable
            onPress={() => {
              if (state.angel) {
                dispatch({ type: 'angelAlert', text: `Sin respuesta tras el abrazo en ${punto.name} a las ${fmtTime(enc.time)} con ${names}.` });
                Alert.alert('Demo', `No has respondido: hemos avisado a ${state.angel.name} con el punto, la hora y los perfiles.`);
              } else {
                Alert.alert('Demo', 'No tienes ángel de la guarda configurado, así que no se avisa a nadie.');
              }
              setCheck('ok');
            }}>
            <Small style={{ textDecorationLine: 'underline' }}>(Demo) Simular que no respondo</Small>
          </Pressable>
        </Card>
      )}

      {enc.status === 'cerrado' && recibo ? (
        <>
          {check === 'ok' && (
            <Card style={{ backgroundColor: C.greenSoft, borderColor: C.greenSoft }}>
              <Text style={{ fontWeight: '800', color: C.green }}>Gracias por cuidarte 💚</Text>
            </Card>
          )}
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 48 }}>🌟</Text>
            <H2>¡Abrazo hecho!</H2>
            <P muted>
              +{POINTS_PER_HUG * (enc.golden ? 2 : 1)} puntos · +{HUGZ_PER_HUG} Hugz{enc.golden ? ' · Insignia dorada ✨' : ''}
            </P>
          </View>
          <Receipt
            names={names}
            punto={punto.name}
            time={recibo.time}
            type={`${type.emoji} ${type.label}`}
            rating={recibo.rating}
            photo={recibo.photo}
            golden={recibo.golden}
          />
          <Note>Este recibo se guarda solo en tu móvil. Si pasa algo, la prueba la tienes tú. HugzUp no guarda registros de todos.</Note>
          <Button title="Volver al inicio" onPress={() => router.navigate('/')} />
        </>
      ) : (
        <>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>
                {type.emoji} Abrazo {type.label.toLowerCase()}
              </H2>
              {enc.golden && <Pill text="Golden ×2" color={C.gold} bg={C.goldSoft} />}
            </Row>
            <P>
              🕐 {fmtTime(enc.time)} · 📍 {punto.name}
            </P>
            <Small>📌 {punto.desc}</Small>
            {punto.guardian && <Pill text={`🛡️ Punto con guardián · ${punto.guardian}`} color={C.green} bg={C.greenSoft} />}
            <Row style={{ marginTop: 6 }}>
              <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: enc.color.hex }} />
              <Text style={{ fontWeight: '700', color: C.ink }}>Vuestro color: {enc.color.name}</Text>
            </Row>
          </Card>

          <H2>Con quién</H2>
          {enc.people.map((pid) => {
            const p = personById(pid)!;
            return (
              <Card key={pid}>
                <Row>
                  <Avatar id={pid} size={44} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', color: C.ink }}>
                      {p.name} · ★ {p.rating}
                    </Text>
                    <Small>
                      {p.distance <= 1 ? 'Te conoce' : `A ${p.distance} abrazos de ti${p.via ? `, a través de ${p.via}` : ''}`} · {p.avales} avales
                    </Small>
                    {p.via && <Small>✨ Os une {p.via}</Small>}
                  </View>
                </Row>
              </Card>
            );
          })}

          {state.angel ? (
            <Note>👼 {state.angel.name} sabe el punto, la hora y los perfiles. No hace falta compartir tu ubicación.</Note>
          ) : (
            <Card onPress={() => router.push('/angel')} style={{ borderStyle: 'dashed' }}>
              <Text style={{ fontWeight: '700', color: C.ink }}>👼 Configura tu ángel de la guarda</Text>
              <Small>Recibirá el punto, la hora y los perfiles, sin GPS.</Small>
            </Card>
          )}

          <Button title="Ya estoy en el punto" onPress={() => dispatch({ type: 'setStatus', id: enc.id, status: 'en_punto' })} />
          <Button variant="secondary" title="Abrir chat" onPress={() => router.push({ pathname: '/chat/[id]', params: { id: `c_${enc.id}` } })} />

          <H2>Seguridad</H2>
          <Row style={{ flexWrap: 'wrap' }}>
            {punto.guardian && <Button small variant="ghost" title="🛡️ Llamar al guardián" onPress={() => callGuardian(punto.guardian!)} />}
            <Button
              small
              variant="ghost"
              title="📡 Compartir ubicación"
              onPress={() =>
                Alert.alert(
                  'Fuera de HugzUp',
                  'Para compartir tu ubicación en directo abrimos la función de tu móvil (Google Maps o Buscar). HugzUp nunca ve tu ubicación.',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Abrir mapas', onPress: () => Linking.openURL(Platform.OS === 'ios' ? 'maps://' : 'https://maps.google.com') },
                  ],
                )
              }
            />
            <Button small variant="danger" title="⚠️ Falta de respeto" onPress={() => setReportOpen(true)} />
          </Row>
          <Small>Solo mayores de 18 años, solo lugares públicos. No presentarse resta puntos.</Small>
        </>
      )}

      <ReportModal
        open={reportOpen}
        text={reportText}
        setText={setReportText}
        onClose={() => setReportOpen(false)}
        onSend={() => {
          dispatch({ type: 'report', text: reportText || 'Sin descripción', encuentroId: enc.id });
          setReportOpen(false);
          setReportText('');
          Alert.alert('Denuncia enviada', 'Hemos recibido tu denuncia y una copia de la conversación desde tu móvil. La revisaremos enseguida.');
        }}
      />
    </Screen>
  );
}

function SafetyLink({ label, onPress, light }: { label: string; onPress: () => void; light?: boolean }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={{ color: light ? C.white : C.inkSoft, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

function RateModal(props: {
  open: boolean;
  names: string[];
  golden: boolean;
  rating: number;
  setRating: (n: number) => void;
  keep: boolean;
  setKeep: (b: boolean) => void;
  photo: boolean;
  setPhoto: (b: boolean) => void;
  aval: boolean;
  setAval: (b: boolean) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const names = props.names.map((p) => personById(p)?.name).join(' y ');
  return (
    <Modal visible={props.open} animationType="slide" transparent onRequestClose={props.onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <H2>¿Qué tal el abrazo con {names}?</H2>
          <StarsInput value={props.rating} onChange={props.setRating} />
          <Toggle label={`Avalar a ${names}`} value={props.aval} onChange={props.setAval} />
          <Toggle label="Guardar una foto juntas (si todas queréis)" value={props.photo} onChange={props.setPhoto} />
          <Toggle label="Seguir en contacto (si todas queréis)" value={props.keep} onChange={props.setKeep} />
          <Small>Si no seguís en contacto, el chat se borra a las 24 h.</Small>
          <Button title="Confirmar abrazo" onPress={props.onSubmit} />
          <Button variant="ghost" title="Cancelar" onPress={props.onClose} />
        </View>
      </View>
    </Modal>
  );
}

function ReportModal({
  open,
  text,
  setText,
  onClose,
  onSend,
}: {
  open: boolean;
  text: string;
  setText: (s: string) => void;
  onClose: () => void;
  onSend: () => void;
}) {
  return (
    <Modal visible={open} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <H2>Denunciar una falta de respeto</H2>
          <Small>Explica qué ha pasado. La persona perderá puntos y quedará bloqueada. Enviaremos una copia del chat desde tu móvil.</Small>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="¿Qué ha pasado?"
            multiline
            style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]}
          />
          <Button variant="danger" title="Enviar denuncia" onPress={onSend} />
          <Button variant="ghost" title="Cancelar" onPress={onClose} />
          <Small>Si estás en peligro, llama al 112.</Small>
        </View>
      </View>
    </Modal>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (b: boolean) => void }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Text style={{ color: C.ink, flex: 1 }}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: C.coral, false: C.line }} thumbColor={C.white} />
    </Row>
  );
}

const styles = StyleSheet.create({
  colorHuge: { fontSize: 52, fontWeight: '900', color: C.white, letterSpacing: 2 },
  colorBig: { fontSize: 26, fontWeight: '900', color: C.white, textAlign: 'center' },
  colorSmall: { fontSize: 16, color: C.white, fontWeight: '600', opacity: 0.95 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: R.lg, borderTopRightRadius: R.lg, padding: S.xl, gap: S.md, paddingBottom: 40 },
  input: { borderWidth: 1.5, borderColor: C.line, borderRadius: R.sm, padding: 12, fontSize: 16, color: C.ink, backgroundColor: C.white },
});
