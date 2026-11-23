import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, Line, Path, RadialGradient, Stop } from 'react-native-svg';

import { Text } from '@/components/text';
import { Avatar, tap } from '@/components/ui';
import { C, G } from '@/constants/theme';
import { personById } from '@/lib/data';
import type { Recibo } from '@/lib/store';

// ---------- Utilidades ----------

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Destello de cuatro puntas, como una estrella vista a simple vista. */
function sparkle(cx: number, cy: number, outer: number, inner: number) {
  const pts: string[] = [];
  for (let k = 0; k < 8; k++) {
    const ang = (k * Math.PI) / 4 - Math.PI / 2;
    const rad = k % 2 === 0 ? outer : inner;
    pts.push(`${(cx + Math.cos(ang) * rad).toFixed(2)},${(cy + Math.sin(ang) * rad).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

type Node = {
  id: string;
  x: number;
  y: number;
  bright: boolean;
  special: boolean;
  hugs: number;
  color: string;
};

// ---------- Componente principal ----------

/**
 * Constelación de abrazos: cada abrazo crea un hilo de luz entre dos personas.
 * Las 5–7 personas con los abrazos mejor valorados brillan con su foto.
 */
export function Constellation({
  recibos,
  specialStars,
  height = 420,
  compact = false,
  onStarPress,
  radius = 28,
}: {
  recibos: Recibo[];
  specialStars: string[];
  height?: number;
  compact?: boolean;
  onStarPress?: (personId: string) => void;
  radius?: number;
}) {
  const [w, setW] = useState(0);
  const h = height;

  const { nodes, edges, groupEdges } = useMemo(() => {
    const by = new Map<string, { hugs: number; best: number }>();
    recibos.forEach((r) =>
      r.people.forEach((p) => {
        const cur = by.get(p) ?? { hugs: 0, best: 0 };
        by.set(p, { hugs: cur.hugs + 1, best: Math.max(cur.best, r.rating) });
      }),
    );
    const ranked = [...by.entries()].sort((a, b) => b[1].best * 10 + b[1].hugs - (a[1].best * 10 + a[1].hugs));
    const brightIds = new Set(ranked.filter(([, i]) => i.best >= 4).slice(0, 7).map(([id]) => id));

    const cx = w / 2;
    const cy = h / 2;
    const rx = w * (compact ? 0.4 : 0.37);
    const ry = h * (compact ? 0.36 : 0.33);
    const n = Math.max(ranked.length, 1);
    const ns: Node[] = ranked.map(([id, info], i) => {
      // Espiral de ángulo áureo: reparto natural, sin amontonar estrellas.
      const t = (i + 0.7) / n;
      const r = 0.55 + 0.45 * Math.sqrt(t);
      const ang = i * 2.39996 - Math.PI / 2.6;
      return {
        id,
        x: cx + Math.cos(ang) * rx * r,
        y: cy + Math.sin(ang) * ry * r,
        bright: brightIds.has(id),
        special: specialStars.includes(id),
        hugs: info.hugs,
        color: personById(id)?.color ?? C.white,
      };
    });
    const pos = new Map(ns.map((nd) => [nd.id, nd]));
    const ge: [Node, Node][] = [];
    recibos.forEach((r) => {
      for (let a = 0; a < r.people.length; a++)
        for (let b = a + 1; b < r.people.length; b++) {
          const A = pos.get(r.people[a]);
          const B = pos.get(r.people[b]);
          if (A && B) ge.push([A, B]);
        }
    });
    return { nodes: ns, edges: ns, groupEdges: ge };
  }, [recibos, specialStars, w, h, compact]);

  const sky = useMemo(() => {
    const rand = rng(7);
    const dust = Array.from({ length: compact ? 60 : 110 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.3 + rand() * 1.1,
      o: 0.15 + rand() * 0.6,
    }));
    const twinkles = Array.from({ length: compact ? 10 : 22 }, () => ({
      x: rand(),
      y: rand(),
      s: 6 + rand() * 9,
      delay: Math.floor(rand() * 3000),
      dur: 900 + Math.floor(rand() * 1600),
    }));
    return { dust, twinkles };
  }, [compact]);

  const cx = w / 2;
  const cy = h / 2;

  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ height: h, borderRadius: radius, overflow: 'hidden', backgroundColor: C.night }}>
      <LinearGradient colors={G.night} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ position: 'absolute', inset: 0 }} />

      {w > 0 && (
        <>
          <Svg width={w} height={h} style={{ position: 'absolute' }}>
            <Defs>
              <RadialGradient id="nebV" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#7C5CFF" stopOpacity="0.45" />
                <Stop offset="1" stopColor="#7C5CFF" stopOpacity="0" />
              </RadialGradient>
              <RadialGradient id="nebC" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#FF6B5B" stopOpacity="0.32" />
                <Stop offset="1" stopColor="#FF6B5B" stopOpacity="0" />
              </RadialGradient>
              <RadialGradient id="nebT" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#3DD6C3" stopOpacity="0.2" />
                <Stop offset="1" stopColor="#3DD6C3" stopOpacity="0" />
              </RadialGradient>
              <RadialGradient id="milky" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.09" />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </RadialGradient>
            </Defs>

            {/* Nebulosas y Vía Láctea */}
            <Ellipse cx={w * 0.22} cy={h * 0.28} rx={w * 0.45} ry={h * 0.3} fill="url(#nebV)" />
            <Ellipse cx={w * 0.85} cy={h * 0.78} rx={w * 0.45} ry={h * 0.32} fill="url(#nebC)" />
            <Ellipse cx={w * 0.75} cy={h * 0.15} rx={w * 0.3} ry={h * 0.2} fill="url(#nebT)" />
            <Ellipse
              cx={w * 0.5}
              cy={h * 0.5}
              rx={w * 0.75}
              ry={h * 0.16}
              fill="url(#milky)"
              transform={`rotate(-28 ${w * 0.5} ${h * 0.5})`}
            />

            {/* Polvo de estrellas */}
            {sky.dust.map((d, i) => (
              <Circle key={i} cx={d.x * w} cy={d.y * h} r={d.r} fill="#FFFFFF" opacity={d.o} />
            ))}

            {/* Hilos entre personas que se abrazaron juntas */}
            {groupEdges.map(([a, b], i) => (
              <Line key={`g${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#FFFFFF" strokeOpacity={0.28} strokeWidth={1} strokeDasharray="2,5" />
            ))}

            {/* Hilos de luz desde ti */}
            {edges.map((n) => (
              <Line
                key={`gl${n.id}`}
                x1={cx}
                y1={cy}
                x2={n.x}
                y2={n.y}
                stroke={n.special ? C.gold : '#FFB4A8'}
                strokeOpacity={0.1}
                strokeWidth={6}
                strokeLinecap="round"
              />
            ))}
            {edges.map((n) => (
              <Line
                key={`l${n.id}`}
                x1={cx}
                y1={cy}
                x2={n.x}
                y2={n.y}
                stroke={n.special ? '#FFD27A' : '#FFD9D2'}
                strokeOpacity={n.special ? 0.85 : 0.5}
                strokeWidth={n.special ? 1.4 : 1}
              />
            ))}
          </Svg>

          {sky.twinkles.map((t, i) => (
            <Twinkle key={i} x={t.x * w} y={t.y * h} size={t.s} delay={t.delay} dur={t.dur} />
          ))}

          <ShootingStar w={w} h={h} delay={2500} />
          {!compact && <ShootingStar w={w} h={h} delay={7000} flip />}

          {/* Tú, en el centro */}
          <Animated.View entering={ZoomIn.duration(600)} style={{ position: 'absolute', left: cx - 60, top: cy - 60, width: 120, height: 120 }}>
            <StarGlow size={120} color="#FF8A65" strength={0.75} />
            <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
              <Avatar id="me" size={compact ? 34 : 46} ring="rgba(255,255,255,0.9)" />
            </View>
          </Animated.View>

          {nodes.map((n, i) => (
            <StarNode key={n.id} node={n} index={i} compact={compact} onPress={onStarPress} />
          ))}

          {!compact &&
            nodes
              .filter((n) => n.bright)
              .map((n, i) => (
                <Animated.View
                  key={`n_${n.id}`}
                  entering={FadeIn.delay(500 + i * 90)}
                  pointerEvents="none"
                  style={{ position: 'absolute', left: n.x - 50, top: n.y + 22, width: 100, alignItems: 'center' }}>
                  <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 12, fontWeight: '700' }}>{personById(n.id)?.name}</Text>
                  <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: '600' }}>
                    {n.hugs} {n.hugs === 1 ? 'abrazo' : 'abrazos'}
                  </Text>
                </Animated.View>
              ))}

          {nodes.length === 0 && (
            <Text style={{ position: 'absolute', bottom: 20, width: '100%', textAlign: 'center', color: 'rgba(255,255,255,0.75)', fontWeight: '600' }}>
              Tu primer abrazo encenderá tu primera estrella
            </Text>
          )}
        </>
      )}
    </View>
  );
}

// ---------- Piezas ----------

function StarGlow({ size, color, strength = 0.6, rays = true }: { size: number; color: string; strength?: number; rays?: boolean }) {
  const c = size / 2;
  const id = `glow_${color.replace('#', '')}_${size}`;
  return (
    <Svg width={size} height={size} style={{ position: 'absolute' }}>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={strength} />
          <Stop offset="0.18" stopColor={color} stopOpacity={strength * 0.75} />
          <Stop offset="0.55" stopColor={color} stopOpacity={strength * 0.18} />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx={c} cy={c} r={c} fill={`url(#${id})`} />
      {rays && (
        <>
          <Path d={sparkle(c, c, c * 0.92, c * 0.045)} fill="#FFFFFF" opacity={0.75} />
          <Path d={sparkle(c, c, c * 0.42, c * 0.04)} fill="#FFFFFF" opacity={0.5} transform={`rotate(45 ${c} ${c})`} />
        </>
      )}
    </Svg>
  );
}

function StarNode({ node, index, compact, onPress }: { node: Node; index: number; compact: boolean; onPress?: (id: string) => void }) {
  const glowColor = node.special ? '#FFC857' : node.bright ? node.color : '#BFD4FF';
  const size = node.bright ? (compact ? 56 : 92) : compact ? 30 : 44;
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.set(
      withDelay(
        (index * 370) % 2000,
        withRepeat(
          withSequence(
            withTiming(1.12, { duration: 1600 + (index % 4) * 300, easing: Easing.inOut(Easing.sin) }),
            withTiming(0.94, { duration: 1600 + (index % 4) * 300, easing: Easing.inOut(Easing.sin) }),
          ),
          -1,
          true,
        ),
      ),
    );
  }, [index, pulse]);

  const glowStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.get() }], opacity: 0.75 + (pulse.get() - 0.94) * 1.4 }));

  return (
    <Animated.View
      entering={ZoomIn.delay(200 + index * 90).springify().damping(12)}
      style={{ position: 'absolute', left: node.x - size / 2, top: node.y - size / 2, width: size, height: size }}>
      <Animated.View style={[{ position: 'absolute', inset: 0 }, glowStyle]}>
        <StarGlow size={size} color={glowColor} strength={node.bright ? 0.7 : 0.85} />
      </Animated.View>
      <Pressable
        hitSlop={10}
        onPress={() => {
          tap();
          onPress?.(node.id);
        }}
        style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
        {node.bright && !compact ? (
          <Avatar id={node.id} size={30} ring={node.special ? '#FFD27A' : 'rgba(255,255,255,0.95)'} />
        ) : (
          <View
            style={{
              width: node.bright ? 9 : 5,
              height: node.bright ? 9 : 5,
              borderRadius: 5,
              backgroundColor: '#FFFFFF',
              shadowColor: glowColor,
              shadowOpacity: 1,
              shadowRadius: 6,
            }}
          />
        )}
      </Pressable>
    </Animated.View>
  );
}

function Twinkle({ x, y, size, delay, dur }: { x: number; y: number; size: number; delay: number; dur: number }) {
  const o = useSharedValue(0.1);
  useEffect(() => {
    o.set(
      withDelay(
        delay,
        withRepeat(withSequence(withTiming(1, { duration: dur }), withTiming(0.1, { duration: dur })), -1),
      ),
    );
  }, [delay, dur, o]);
  const st = useAnimatedStyle(() => ({ opacity: o.get(), transform: [{ scale: 0.5 + o.get() * 0.6 }, { rotate: `${o.get() * 25}deg` }] }));
  const c = size / 2;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x - c, top: y - c, width: size, height: size }, st]}>
      <Svg width={size} height={size}>
        <Path d={sparkle(c, c, c, c * 0.1)} fill="#FFFFFF" />
      </Svg>
    </Animated.View>
  );
}

function ShootingStar({ w, h, delay, flip }: { w: number; h: number; delay: number; flip?: boolean }) {
  const t = useSharedValue(0);
  const dx = w * 0.7 * (flip ? -1 : 1);
  const dy = h * 0.35;
  const angle = Math.atan2(dy, dx);
  const startX = flip ? w * 0.85 : w * 0.05;
  const startY = h * (flip ? 0.2 : 0.06);

  useEffect(() => {
    t.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(withTiming(1, { duration: 1200, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 0 }), withDelay(9000, withTiming(0, { duration: 0 }))),
          -1,
        ),
      ),
    );
  }, [delay, t]);

  const st = useAnimatedStyle(() => {
    const v = t.get();
    const opacity = v <= 0.001 || v >= 0.999 ? 0 : v < 0.6 ? 1 : (1 - v) / 0.4;
    return { opacity, transform: [{ translateX: v * dx }, { translateY: v * dy }, { rotate: `${angle}rad` }] };
  });

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: startX - 60, top: startY, width: 120, height: 2 }, st]}>
      <LinearGradient
        colors={['rgba(255,255,255,0)', 'rgba(255,220,210,0.6)', '#FFFFFF']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ flex: 1, borderRadius: 2 }}
      />
    </Animated.View>
  );
}
