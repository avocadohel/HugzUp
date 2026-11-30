import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Modal, Pressable, Share, StyleSheet, TextInput, View } from 'react-native';

import { Button, Card, H2, Note, Row, Screen, Small } from '@/components/ui';
import { C, R, S } from '@/constants/theme';
import { uid, useStore, type Folder } from '@/lib/store';
import { Text } from '@/components/text';

const EMOJIS = ['💛', '🌹', '🐶', '🐱', '👵', '👴', '👩', '👨', '🌻', '⭐', '🌊', '🎵'];

export default function Recuerdos() {
  const { state, dispatch } = useStore();
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [emoji, setEmoji] = useState('💛');
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');

  const exportCapsule = async () => {
    const capsule = JSON.stringify({ app: 'HugzUp', version: 1, exportedAt: new Date().toISOString(), folders: state.folders });
    await Share.share({ title: 'Mi cápsula de HugzUp', message: capsule });
  };

  const importCapsule = () => {
    try {
      const data = JSON.parse(importText) as { app?: string; folders?: Folder[] };
      if (data.app !== 'HugzUp' || !Array.isArray(data.folders)) throw new Error('formato');
      dispatch({ type: 'importCapsule', folders: data.folders });
      setImportOpen(false);
      setImportText('');
      Alert.alert('Cápsula importada', `Se han recuperado ${data.folders.length} carpetas.`);
    } catch {
      Alert.alert('No se ha podido importar', 'Pega el texto completo de una cápsula exportada desde HugzUp.');
    }
  };

  return (
    <Screen tabs>
      <View style={{ gap: 4 }}>
        <H2>Tu espacio íntimo</H2>
        <Small>Recuerdos de las personas que echas de menos o que ya no están. Sin publicidad. Todo se queda en tu móvil.</Small>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {state.folders.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => router.push({ pathname: '/recuerdos/[id]', params: { id: f.id } })}
            style={({ pressed }) => [styles.folder, pressed && { opacity: 0.85 }]}>
            <Text style={{ fontSize: 40 }}>{f.emoji}</Text>
            <Text style={{ fontWeight: '800', color: C.ink, fontSize: 16 }}>{f.name}</Text>
            <Small>{f.relation}</Small>
            <Small>{f.items.length} recuerdos</Small>
          </Pressable>
        ))}
        <Pressable onPress={() => setNewOpen(true)} style={[styles.folder, styles.add]}>
          <Text style={{ fontSize: 34, color: C.coral }}>＋</Text>
          <Text style={{ fontWeight: '700', color: C.coralDark }}>Nueva carpeta</Text>
        </Pressable>
      </View>

      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>💾 Guardar mi cápsula</Text>
        <Small>Exporta todo en un archivo para enviarlo a tu email o nube e importarlo en un móvil nuevo.</Small>
        <Row>
          <Button small title="Exportar" onPress={exportCapsule} style={{ flex: 1 }} />
          <Button small variant="secondary" title="Importar" onPress={() => setImportOpen(true)} style={{ flex: 1 }} />
        </Row>
      </Card>

      <Note>
        Mis abrazos guarda enlaces a las fotos de tu galería (que ya tienen copia en iCloud Fotos o Google Fotos), no copias. Los datos de la app entran en la
        copia automática de tu móvil. En esta demo los recuerdos se pierden al cerrar la app.
      </Note>

      <Modal visible={newOpen} transparent animationType="slide" onRequestClose={() => setNewOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <H2>Nueva carpeta</H2>
            <TextInput value={name} onChangeText={setName} placeholder="Nombre (p. ej. Abuelo Juan)" placeholderTextColor={C.inkMuted} style={styles.input} />
            <TextInput value={relation} onChangeText={setRelation} placeholder="Relación (p. ej. Mi abuelo)" placeholderTextColor={C.inkMuted} style={styles.input} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {EMOJIS.map((e) => (
                <Pressable key={e} onPress={() => setEmoji(e)} style={[styles.emoji, emoji === e && { borderColor: C.coral, backgroundColor: C.coralSoft }]}>
                  <Text style={{ fontSize: 24 }}>{e}</Text>
                </Pressable>
              ))}
            </View>
            <Button
              title="Crear"
              disabled={!name.trim()}
              onPress={() => {
                dispatch({ type: 'addFolder', folder: { id: uid('f'), name: name.trim(), relation: relation.trim(), emoji, items: [] } });
                setName('');
                setRelation('');
                setNewOpen(false);
              }}
            />
            <Button variant="ghost" title="Cancelar" onPress={() => setNewOpen(false)} />
          </View>
        </View>
      </Modal>

      <Modal visible={importOpen} transparent animationType="slide" onRequestClose={() => setImportOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <H2>Importar cápsula</H2>
            <Small>Pega aquí el contenido de tu cápsula. Sustituirá las carpetas actuales.</Small>
            <TextInput
              value={importText}
              onChangeText={setImportText}
              placeholder='{"app":"HugzUp", …}'
              placeholderTextColor={C.inkMuted}
              multiline
              style={[styles.input, { minHeight: 120, textAlignVertical: 'top' }]}
            />
            <Button title="Importar" onPress={importCapsule} disabled={!importText.trim()} />
            <Button variant="ghost" title="Cancelar" onPress={() => setImportOpen(false)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  folder: { width: '47%', backgroundColor: C.white, borderRadius: R.md, padding: S.lg, borderWidth: 1, borderColor: C.line, gap: 2 },
  add: { borderStyle: 'dashed', borderColor: C.coral, alignItems: 'center', justifyContent: 'center', minHeight: 140 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: R.lg, borderTopRightRadius: R.lg, padding: S.xl, gap: S.md, paddingBottom: 40 },
  input: { borderWidth: 1.5, borderColor: C.line, borderRadius: R.sm, padding: 12, fontSize: 16, color: C.ink },
  emoji: { width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
