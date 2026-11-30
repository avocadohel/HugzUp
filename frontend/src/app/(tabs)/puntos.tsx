import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { PuntosMap } from '@/components/puntos-map';
import { Button, Card, Note, Pill, Row, Screen, Small } from '@/components/ui';
import { C } from '@/constants/theme';
import { PUNTOS, puntoById } from '@/lib/data';
import { isGolden, useNow, useStore } from '@/lib/store';
import { Text } from '@/components/text';

export default function Puntos() {
  const { state } = useStore();
  const now = useNow(10_000);
  const golden = isGolden(state.golden, now);
  const [sel, setSel] = useState<string | null>('sol');
  const p = sel ? puntoById(sel) : undefined;

  return (
    <Screen tabs>
      <Small>
        Lugares públicos y conocidos de cada barrio. Están disponibles todo el día. Eliges uno y la app nunca necesita saber dónde estás.
      </Small>
      <PuntosMap selected={sel} onSelect={setSel} golden={golden} />

      {p && (
        <Card style={{ borderColor: C.coral }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: C.ink }}>{p.name}</Text>
              <Small>{p.barrio}</Small>
            </View>
            {golden && <Pill text="Golden Hour ×2" color={C.gold} bg={C.goldSoft} />}
          </Row>
          <Text style={{ color: C.ink }}>📌 {p.desc}</Text>
          {p.guardian ? (
            <Pill text={`🛡️ Punto con guardián · ${p.guardian}`} color={C.green} bg={C.greenSoft} />
          ) : (
            <Small>Sin guardián en esta franja</Small>
          )}
          {p.sponsor && <Small>Patrocinado por {p.sponsor} ☕</Small>}
          <Button title="Quedar aquí" onPress={() => router.push({ pathname: '/pedir', params: { punto: p.id } })} />
        </Card>
      )}

      <View style={{ gap: 8 }}>
        {PUNTOS.map((pt) => (
          <Card key={pt.id} onPress={() => setSel(pt.id)} style={pt.id === sel ? { borderColor: C.coral } : undefined}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '700', color: C.ink }}>📍 {pt.name}</Text>
              {pt.guardian && <Text>🛡️</Text>}
            </Row>
            <Small>{pt.barrio}</Small>
          </Card>
        ))}
      </View>

      <Note>La lista inicial de Puntos HugzUp en Barcelona está pendiente de decidir. Estos son ejemplos.</Note>
    </Screen>
  );
}
