import { StyleSheet, View } from 'react-native';

import { Row } from '@/components/ui';
import { C, R, S } from '@/constants/theme';
import { fmtDate, fmtTime } from '@/lib/store';
import { Text } from '@/components/text';

/** Recibo del abrazo: la prueba de cada encuentro, guardada solo en el móvil. */
export function Receipt({
  names,
  punto,
  time,
  type,
  rating,
  photo,
  golden,
}: {
  names: string;
  punto: string;
  time: number;
  type: string;
  rating: number;
  photo: boolean;
  golden?: boolean;
}) {
  return (
    <View style={styles.receipt}>
      <Text style={styles.title}>RECIBO DEL ABRAZO</Text>
      <View style={styles.dash} />
      <Line k="Con" v={names} />
      <Line k="Punto" v={punto} />
      <Line k="Fecha" v={`${fmtDate(time)} · ${fmtTime(time)}`} />
      <Line k="Tipo" v={type} />
      <Line k="Valoración" v={'★'.repeat(rating)} />
      {golden && <Line k="Golden Hour" v="✨ Insignia dorada" />}
      {photo && <Line k="Foto juntas" v="📷 en tu galería" />}
      <View style={styles.dash} />
      <Text style={{ textAlign: 'center', color: C.inkMuted, fontSize: 12 }}>Guardado solo en este móvil</Text>
    </View>
  );
}

function Line({ k, v }: { k: string; v: string }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Text style={{ color: C.inkSoft }}>{k}</Text>
      <Text style={{ color: C.ink, fontWeight: '700', flexShrink: 1, textAlign: 'right' }}>{v}</Text>
    </Row>
  );
}

const styles = StyleSheet.create({
  receipt: { backgroundColor: C.white, borderRadius: R.sm, padding: S.lg, gap: 8, borderWidth: 1, borderColor: C.line, borderStyle: 'dashed' },
  title: { textAlign: 'center', fontWeight: '900', letterSpacing: 2, color: C.coralDark },
  dash: { borderBottomWidth: 1, borderColor: C.line, borderStyle: 'dashed', marginVertical: 4 },
});
