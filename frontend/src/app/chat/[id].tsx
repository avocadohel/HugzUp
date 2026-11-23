import { Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, P, Screen } from '@/components/ui';
import { C, R, S } from '@/constants/theme';
import { personById } from '@/lib/data';
import { fmtLeft, fmtTime, uid, useNow, useStore } from '@/lib/store';
import { Text } from '@/components/text';

const REPLIES = ['¡Genial! 😊', 'Allí estaré 🙌', '¡Qué ganas!', 'Llevo una chaqueta amarilla, por si acaso', '¡Perfecto! Hasta ahora 💛'];

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const now = useNow(30_000);
  const [text, setText] = useState('');
  const list = useRef<FlatList>(null);
  const chat = state.chats.find((c) => c.id === id);

  if (!chat) {
    return (
      <Screen>
        <P>Este chat ya se ha borrado. Los chats desaparecen 24 h después del abrazo, salvo que decidáis seguir en contacto.</P>
      </Screen>
    );
  }

  const names = chat.people.map((p) => personById(p)?.name).join(', ');

  const send = () => {
    const t = text.trim();
    if (!t) return;
    dispatch({ type: 'sendMessage', chatId: chat.id, msg: { id: uid('m'), from: 'me', text: t, at: Date.now() } });
    setText('');
    // Respuesta simulada para la demo.
    const from = chat.people[Math.floor(Math.random() * chat.people.length)];
    setTimeout(() => {
      dispatch({
        type: 'sendMessage',
        chatId: chat.id,
        msg: { id: uid('m'), from, text: REPLIES[Math.floor(Math.random() * REPLIES.length)], at: Date.now() },
      });
    }, 1500);
  };

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: C.bg }}>
      <Stack.Screen options={{ title: names }} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            {chat.keep
              ? '💛 Seguís en contacto. El chat se queda en vuestros móviles.'
              : `🔒 En tu móvil · se borra en ${fmtLeft(chat.expiresAt - now)} · sin compartir el teléfono`}
          </Text>
        </View>
        <FlatList
          ref={list}
          data={chat.messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: S.lg, gap: 8 }}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => {
            const mine = item.from === 'me';
            return (
              <View style={{ flexDirection: 'row', justifyContent: mine ? 'flex-end' : 'flex-start', gap: 6, alignItems: 'flex-end' }}>
                {!mine && <Avatar id={item.from} size={26} />}
                <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                  {!mine && chat.people.length > 1 && <Text style={styles.author}>{personById(item.from)?.name}</Text>}
                  <Text style={{ color: mine ? C.white : C.ink, fontSize: 15 }}>{item.text}</Text>
                  <Text style={[styles.time, mine && { color: 'rgba(255,255,255,0.75)' }]}>{fmtTime(item.at)}</Text>
                </View>
              </View>
            );
          }}
        />
        <View style={styles.inputRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Escribe un mensaje…"
            placeholderTextColor={C.inkMuted}
            style={styles.input}
            onSubmitEditing={send}
            returnKeyType="send"
          />
          <Pressable onPress={send} style={styles.send}>
            <Text style={{ color: C.white, fontWeight: '800', fontSize: 18 }}>➤</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: C.coralSoft, paddingVertical: 8, paddingHorizontal: S.lg },
  bannerText: { color: C.coralDark, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  bubble: { maxWidth: '78%', paddingVertical: 8, paddingHorizontal: 12, borderRadius: R.md },
  mine: { backgroundColor: C.coral, borderBottomRightRadius: 4 },
  theirs: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderBottomLeftRadius: 4 },
  author: { fontSize: 11, fontWeight: '800', color: C.coralDark, marginBottom: 2 },
  time: { fontSize: 10, color: C.inkMuted, alignSelf: 'flex-end', marginTop: 2 },
  inputRow: { flexDirection: 'row', gap: 8, padding: S.md, borderTopWidth: 1, borderColor: C.line, backgroundColor: C.white },
  input: { flex: 1, backgroundColor: C.bg, borderRadius: R.pill, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.line },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' },
});
