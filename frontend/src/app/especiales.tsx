import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Button, Card, Note, P, Pill, Row, Screen, Small } from '@/components/ui';
import { C } from '@/constants/theme';
import { HUGZ_PER_HUG, PEOPLE, SPECIAL_HUG_COST } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Text } from '@/components/text';

export default function Especiales() {
  const { state } = useStore();
  const top = PEOPLE.filter((p) => p.level === 'Oro').sort((a, b) => b.rating - a.rating);
  const enough = state.hugz >= SPECIAL_HUG_COST;

  return (
    <Screen>
      <Card style={{ backgroundColor: C.coralSoft, borderColor: C.coralSoft }}>
        <Text style={{ fontSize: 17, fontWeight: '800', color: C.ink }}>El abrazo es la moneda</Text>
        <P>
          Los abrazos especiales con los abrazadores mejor valorados se pagan con <Text style={{ fontWeight: '800' }}>Hugz</Text>, que solo se ganan
          abrazando (+{HUGZ_PER_HUG} por abrazo).
        </P>
        <Text style={{ fontStyle: 'italic', color: C.coralDark }}>En HugzUp no puedes comprar cariño, tienes que darlo primero.</Text>
        <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
          <Small>Tu saldo</Small>
          <Text style={{ fontWeight: '900', fontSize: 18, color: C.coralDark }}>{state.hugz} Hugz</Text>
        </Row>
      </Card>

      {top.map((p) => (
        <Card key={p.id}>
          <Row>
            <Avatar id={p.id} size={52} ring={C.gold} />
            <View style={{ flex: 1, gap: 2 }}>
              <Row>
                <Text style={{ fontWeight: '800', fontSize: 16, color: C.ink }}>{p.name}</Text>
                <Pill text="Oro" color={C.gold} bg={C.goldSoft} />
              </Row>
              <Small>
                ★ {p.rating} · {p.avales} avales
              </Small>
              <Small>{p.bio}</Small>
            </View>
          </Row>
          <Button
            variant={enough ? 'gold' : 'ghost'}
            small
            title={enough ? `Pedir abrazo · ${SPECIAL_HUG_COST} Hugz` : `Te faltan ${SPECIAL_HUG_COST - state.hugz} Hugz`}
            disabled={!enough}
            onPress={() => router.push({ pathname: '/pedir', params: { especial: p.id } })}
          />
        </Card>
      ))}

      <Note>
        Cuántos Hugz cuesta un abrazo especial está pendiente de decidir (aquí, {SPECIAL_HUG_COST}). Los Hugz no se pueden comprar con euros.
      </Note>
    </Screen>
  );
}
