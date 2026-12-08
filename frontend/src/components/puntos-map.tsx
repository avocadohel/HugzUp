import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { C } from '@/constants/theme';
import { PUNTOS } from '@/lib/data';
import { Text } from '@/components/text';

/**
 * Mapa esquemático de Barcelona con los Puntos HugzUp fijos.
 * No usa GPS: la app nunca necesita saber dónde está la persona.
 */
export function PuntosMap({
  selected,
  onSelect,
  golden,
  height = 260,
}: {
  selected?: string | null;
  onSelect: (id: string) => void;
  golden?: boolean;
  height?: number;
}) {
  const [w, setW] = useState(320);
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ height, borderRadius: 20, backgroundColor: '#F6EEE6', overflow: 'hidden', borderWidth: 1, borderColor: C.line }}>
      {/* Mar */}
      <View
        style={{
          position: 'absolute',
          right: -w * 0.25,
          bottom: -height * 0.35,
          width: w * 0.9,
          height: height * 0.6,
          borderRadius: w,
          backgroundColor: '#CFE6F2',
          transform: [{ rotate: '-25deg' }],
        }}
      />
      {/* Montjuïc y Collserola */}
      <View style={{ position: 'absolute', left: w * 0.05, top: height * 0.7, width: w * 0.28, height: height * 0.25, borderRadius: 80, backgroundColor: '#DDEBD3' }} />
      <View style={{ position: 'absolute', left: -20, top: -30, width: w * 0.5, height: height * 0.22, borderRadius: 80, backgroundColor: '#DDEBD3' }} />
      {/* Diagonal y Gran Via */}
      <View style={{ position: 'absolute', left: -20, top: height * 0.42, width: w * 1.2, height: 3, backgroundColor: '#E9DCCF', transform: [{ rotate: '-28deg' }] }} />
      <View style={{ position: 'absolute', left: 0, top: height * 0.55, width: w, height: 3, backgroundColor: '#E9DCCF', transform: [{ rotate: '-8deg' }] }} />
      <Text style={{ position: 'absolute', right: 14, bottom: 10, color: '#7FA9C0', fontSize: 11, fontWeight: '700' }}>Mar Mediterráneo</Text>
      <Text style={{ position: 'absolute', left: 12, top: 10, color: C.inkMuted, fontSize: 11, fontWeight: '700' }}>Barcelona</Text>

      {PUNTOS.map((p) => {
        const sel = p.id === selected;
        const size = sel ? 30 : 22;
        return (
          <Pressable
            key={p.id}
            onPress={() => onSelect(p.id)}
            hitSlop={12}
            style={{ position: 'absolute', left: p.x * w - size / 2, top: p.y * height - size / 2, alignItems: 'center' }}>
            <View
              style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: golden ? C.gold : C.coral,
                borderWidth: 3,
                borderColor: sel ? C.ink : C.white,
                alignItems: 'center',
                justifyContent: 'center',
                elevation: 3,
                shadowColor: '#000',
                shadowOpacity: 0.2,
                shadowRadius: 3,
                shadowOffset: { width: 0, height: 1 },
              }}>
              {p.guardian && <Text style={{ fontSize: sel ? 12 : 9 }}>🛡️</Text>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
