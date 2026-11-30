import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, TextInput, View } from 'react-native';

import { Button, Card, Chip, H2, P, Row, Screen, Small } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { uid, useStore, type MemoryKind } from '@/lib/store';
import { Text } from '@/components/text';

const KINDS: { id: MemoryKind; label: string; emoji: string }[] = [
  { id: 'nota', label: 'Nota', emoji: '📝' },
  { id: 'carta', label: 'Carta', emoji: '💌' },
  { id: 'fecha', label: 'Fecha especial', emoji: '📅' },
  { id: 'foto', label: 'Foto / vídeo', emoji: '📷' },
  { id: 'audio', label: 'Audio', emoji: '🎙️' },
];
const kindInfo = (k: MemoryKind) => KINDS.find((x) => x.id === k)!;

export default function FolderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const folder = state.folders.find((f) => f.id === id);
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<MemoryKind>('nota');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [date, setDate] = useState('');

  if (!folder) {
    return (
      <Screen>
        <P>Esta carpeta no existe.</P>
      </Screen>
    );
  }

  const save = () => {
    dispatch({
      type: 'addMemory',
      folderId: folder.id,
      item: {
        id: uid('i'),
        kind,
        title: title.trim() || kindInfo(kind).label,
        text: kind === 'foto' || kind === 'audio' ? text.trim() || 'Enlace al archivo de tu galería' : text.trim(),
        date: kind === 'fecha' ? date.trim() : undefined,
      },
    });
    setTitle('');
    setText('');
    setDate('');
    setAdding(false);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: folder.name }} />
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text style={{ fontSize: 56 }}>{folder.emoji}</Text>
        <H2>{folder.name}</H2>
        {!!folder.relation && <Small>{folder.relation}</Small>}
      </View>

      {adding ? (
        <Card style={{ borderColor: C.coral }}>
          <Row style={{ flexWrap: 'wrap' }}>
            {KINDS.map((k) => (
              <Chip key={k.id} label={`${k.emoji} ${k.label}`} selected={kind === k.id} onPress={() => setKind(k.id)} />
            ))}
          </Row>
          <TextInput value={title} onChangeText={setTitle} placeholder="Título" placeholderTextColor={C.inkMuted} style={styles.input} />
          {kind === 'fecha' && (
            <TextInput value={date} onChangeText={setDate} placeholder="Fecha (p. ej. 14 de marzo)" placeholderTextColor={C.inkMuted} style={styles.input} />
          )}
          {kind === 'foto' || kind === 'audio' ? (
            <Small>
              En la app real eliges el archivo de tu galería y se guarda solo un enlace. Para los recuerdos más importantes podrás guardar una copia dentro de la app.
            </Small>
          ) : (
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={kind === 'carta' ? 'Querida…' : kind === 'fecha' ? 'Te recordaremos esta fecha' : 'Escribe tu recuerdo'}
              placeholderTextColor={C.inkMuted}
              multiline
              style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]}
            />
          )}
          <Row>
            <Button variant="ghost" title="Cancelar" onPress={() => setAdding(false)} style={{ flex: 1 }} />
            <Button title="Guardar" onPress={save} style={{ flex: 1 }} />
          </Row>
        </Card>
      ) : (
        <Button title="＋ Añadir recuerdo" onPress={() => setAdding(true)} />
      )}

      {folder.items.length === 0 && !adding && <P muted style={{ textAlign: 'center' }}>Aún no hay recuerdos aquí.</P>}

      {folder.items.map((it) => {
        const k = kindInfo(it.kind);
        return (
          <Card
            key={it.id}
            style={it.kind === 'carta' ? { backgroundColor: '#FFFBF2' } : undefined}
            onPress={() =>
              Alert.alert(it.title, 'Puedes borrar este recuerdo.', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Borrar', style: 'destructive', onPress: () => dispatch({ type: 'deleteMemory', folderId: folder.id, itemId: it.id }) },
              ])
            }>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '800', color: C.ink, flex: 1 }}>
                {k.emoji} {it.title}
              </Text>
              {it.date ? <Text style={{ color: C.coralDark, fontWeight: '700' }}>🔔 {it.date}</Text> : null}
            </Row>
            {!!it.text && (
              <Text style={{ color: C.ink, lineHeight: 21, fontStyle: it.kind === 'carta' ? 'italic' : 'normal' }}>{it.text}</Text>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1.5, borderColor: C.line, borderRadius: R.sm, padding: 12, fontSize: 16, color: C.ink, backgroundColor: C.white },
});
