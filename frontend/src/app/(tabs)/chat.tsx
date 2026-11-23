import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Card, Note, P, Pill, Row, Screen, Small } from '@/components/ui';
import { C } from '@/constants/theme';
import { personById } from '@/lib/data';
import { fmtLeft, useNow, useStore } from '@/lib/store';
import { Text } from '@/components/text';

export default function ChatList() {
  const { state } = useStore();
  const now = useNow(30_000);

  return (
    <Screen tabs>
      <Note>Las conversaciones viven en tu móvil, como en WhatsApp. El servidor solo entrega los mensajes y no guarda nada.</Note>
      {state.chats.length === 0 && (
        <View style={{ alignItems: 'center', paddingVertical: 40, gap: 8 }}>
          <Text style={{ fontSize: 40 }}>💬</Text>
          <P muted>Cuando tengas un abrazo, podréis hablar aquí.</P>
        </View>
      )}
      {state.chats.map((c) => {
        const last = c.messages[c.messages.length - 1];
        const names = c.people.map((p) => personById(p)?.name).join(', ');
        return (
          <Card key={c.id} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: c.id } })}>
            <Row>
              <View style={{ flexDirection: 'row' }}>
                {c.people.map((p, i) => (
                  <View key={p} style={{ marginLeft: i ? -12 : 0 }}>
                    <Avatar id={p} size={40} ring={C.white} />
                  </View>
                ))}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontWeight: '800', color: C.ink }}>{names}</Text>
                <Small style={{ color: C.inkSoft }} >
                  {last ? (last.from === 'me' ? 'Tú: ' : '') + last.text : 'Sin mensajes'}
                </Small>
              </View>
            </Row>
            {c.keep ? (
              <Pill text="💛 Seguís en contacto" />
            ) : (
              <Pill text={`⏳ Se borra en ${fmtLeft(c.expiresAt - now)}`} color={C.inkSoft} bg="#F4F1EF" />
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
