import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Constellation } from '@/components/constellation';
import { Text } from '@/components/text';
import { Avatar, Card, Icon, IconBadge, Pill, ProgressBar, Row, SectionHeader, Small, tap, type IconName } from '@/components/ui';
import { C, G, R, S, TAB_SPACE, shadow, shadowStrong } from '@/constants/theme';
import { hugTypeById, levelFor, puntoById } from '@/lib/data';
import { fmtLeft, fmtTime, isGolden, useNow, useStore } from '@/lib/store';

export default function Home() {
  const { state } = useStore();
  const insets = useSafeAreaInsets();
  const now = useNow(1000);
  const golden = isGolden(state.golden, now);
  const lvl = levelFor(state.points);
  const upcoming = state.encuentros.filter((e) => e.status !== 'cerrado');
  const hour = new Date(now).getHours();
  const greeting = hour < 13 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: TAB_SPACE }} showsVerticalScrollIndicator={false}>
      {/* Cabecera con degradado */}
      <LinearGradient colors={G.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <View style={styles.blobA} />
        <View style={styles.blobB} />

        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <Text style={styles.logo}>HugzUp</Text>
            <Text style={styles.greeting}>
              {greeting}, {state.name}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              tap();
              router.push('/especiales');
            }}
            style={styles.wallet}>
            <Icon name="heart-circle" size={22} color={C.white} />
            <View>
              <Text style={styles.walletNum}>{state.hugz}</Text>
              <Text style={styles.walletLbl}>Hugz</Text>
            </View>
          </Pressable>
        </Row>

        {/* Golden Hour */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.glass}>
          {golden && state.golden ? (
            <Row style={{ gap: 12 }}>
              <LinearGradient colors={G.gold} style={styles.goldIcon}>
                <Icon name="sunny" size={22} color={C.white} />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={styles.glassTitle}>Golden Hour en Barcelona</Text>
                <Text style={styles.glassText}>Puntos dobles e insignia dorada</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.countdown}>{fmtLeft(state.golden.end - now)}</Text>
                <Text style={styles.glassText}>restantes</Text>
              </View>
            </Row>
          ) : (
            <Row style={{ gap: 12 }}>
              <View style={[styles.goldIcon, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                <Icon name="moon" size={20} color={C.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.glassTitle}>La Golden Hour de hoy es sorpresa</Text>
                <Text style={styles.glassText}>Te avisaremos cuando empiece</Text>
              </View>
            </Row>
          )}
        </Animated.View>

        <Row style={{ justifyContent: 'center', marginTop: 18, gap: 10 }}>
          <View style={styles.liveDot} />
          <Text style={styles.city}>
            <Text style={{ fontWeight: '800' }}>{state.cityCount}</Text> abrazos hoy en Barcelona
          </Text>
        </Row>
      </LinearGradient>

      <View style={{ paddingHorizontal: S.lg, gap: S.lg, marginTop: -34 }}>
        {/* Acción principal */}
        <Animated.View entering={FadeInDown.delay(180).duration(500)}>
          <Pressable
            onPress={() => {
              tap();
              router.push('/pedir');
            }}
            style={({ pressed }) => [styles.hero, pressed && { transform: [{ scale: 0.985 }] }]}>
            <Row style={{ gap: 16 }}>
              <LinearGradient colors={G.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroIcon}>
                <Icon name="heart" size={30} color={C.white} />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>Pedir un abrazo</Text>
                <Text style={styles.heroSub}>Con conocidos o desconocidos, en un Punto HugzUp</Text>
              </View>
              <View style={styles.heroArrow}>
                <Icon name="arrow-forward" size={20} color={C.white} />
              </View>
            </Row>
          </Pressable>
        </Animated.View>

        {/* Accesos rápidos */}
        <Animated.View entering={FadeInDown.delay(260).duration(500)} style={styles.grid}>
          <Tile icon="star" color={C.goldDark} bg={C.goldSoft} title="Especiales" sub="Con Hugz" onPress={() => router.push('/especiales')} />
          <Tile
            icon="shield-checkmark"
            color={C.violet}
            bg={C.violetSoft}
            title="Ángel"
            sub={state.angel ? state.angel.name : 'Configurar'}
            onPress={() => router.push('/angel')}
          />
          <Tile icon="map" color={C.teal} bg={C.tealSoft} title="Puntos" sub="8 en BCN" onPress={() => router.push('/puntos')} />
        </Animated.View>

        {/* Próximos abrazos */}
        {upcoming.length > 0 && (
          <View style={{ gap: S.md }}>
            <SectionHeader title="Tus próximos abrazos" />
            {upcoming.map((e) => {
              const p = puntoById(e.puntoId);
              const t = hugTypeById(e.type);
              return (
                <Card key={e.id} onPress={() => router.push({ pathname: '/encuentro/[id]', params: { id: e.id } })}>
                  <Row style={{ gap: 14 }}>
                    <View style={[styles.timeBox, { backgroundColor: e.color.hex }]}>
                      <Text style={styles.timeText}>{fmtTime(e.time)}</Text>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontWeight: '800', color: C.ink, fontSize: 16 }}>Abrazo {t.label.toLowerCase()}</Text>
                      <Small>{p?.name}</Small>
                    </View>
                    <Row style={{ gap: 0 }}>
                      {e.people.map((id, i) => (
                        <View key={id} style={{ marginLeft: i ? -10 : 0 }}>
                          <Avatar id={id} size={30} ring={C.white} />
                        </View>
                      ))}
                    </Row>
                  </Row>
                  {e.golden && <Pill text="Golden Hour · puntos ×2" color={C.goldDark} bg={C.goldSoft} icon="sunny" />}
                </Card>
              );
            })}
          </View>
        )}

        {/* Tu cielo */}
        <Animated.View entering={FadeInDown.delay(340).duration(500)}>
          <Pressable
            onPress={() => {
              tap();
              router.push('/perfil');
            }}
            style={[styles.skyCard]}>
            <Constellation recibos={state.recibos} specialStars={state.specialStars} height={190} compact radius={R.lg} />
            <View style={styles.skyOverlay} pointerEvents="none">
              <View>
                <Text style={styles.skyKicker}>TU CONSTELACIÓN</Text>
                <Text style={styles.skyTitle}>{state.recibos.length} estrellas encendidas</Text>
              </View>
              <View style={styles.skyBtn}>
                <Icon name="arrow-forward" size={16} color={C.white} />
              </View>
            </View>
          </Pressable>
        </Animated.View>

        {/* Nivel */}
        <Card onPress={() => router.push('/perfil')}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row>
              <IconBadge name="trophy" color={C.goldDark} bg={C.goldSoft} size={38} />
              <View>
                <Text style={{ fontWeight: '800', color: C.ink, fontSize: 16 }}>Nivel {lvl.level}</Text>
                <Small>{state.points} puntos</Small>
              </View>
            </Row>
            {lvl.next && <Pill text={lvl.next.level} color={C.inkSoft} bg={C.bg} icon="lock-closed" />}
          </Row>
          <ProgressBar value={lvl.progress} colors={G.gold} />
          <Small>{lvl.next ? `Te faltan ${lvl.next.min - state.points} puntos para ${lvl.next.level}` : '¡Has llegado al nivel más alto!'}</Small>
        </Card>

        <Text style={styles.footer}>Conexión y amor para hacer el mundo un poco más feliz</Text>
      </View>
    </ScrollView>
  );
}

function Tile({ icon, color, bg, title, sub, onPress }: { icon: IconName; color: string; bg: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.tile, pressed && { transform: [{ scale: 0.97 }] }]}>
      <IconBadge name={icon} color={color} bg={bg} size={42} />
      <Text style={{ fontWeight: '800', color: C.ink, fontSize: 15, marginTop: 6 }}>{title}</Text>
      <Text numberOfLines={1} style={{ fontSize: 13, color: C.inkSoft }}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: S.lg, paddingBottom: 56, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden' },
  blobA: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,255,255,0.12)', top: -90, right: -70 },
  blobB: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.08)', bottom: -60, left: -40 },
  logo: { fontSize: 30, fontWeight: '800', color: C.white, letterSpacing: -1 },
  greeting: { color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '600', marginTop: 2 },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: R.pill,
    paddingVertical: 7,
    paddingLeft: 10,
    paddingRight: 16,
  },
  walletNum: { fontSize: 17, fontWeight: '800', color: C.white, lineHeight: 20 },
  walletLbl: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.85)', lineHeight: 12 },
  glass: {
    marginTop: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: R.md,
    padding: 14,
  },
  goldIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  glassTitle: { color: C.white, fontWeight: '800', fontSize: 15 },
  glassText: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' },
  countdown: { color: C.white, fontWeight: '800', fontSize: 16 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#B6FFCE', shadowColor: '#B6FFCE', shadowOpacity: 1, shadowRadius: 6 },
  city: { color: C.white, fontSize: 14, fontWeight: '600' },
  hero: { backgroundColor: C.white, borderRadius: R.lg, padding: 18, ...shadow, shadowOpacity: 0.12 },
  heroIcon: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center', ...shadowStrong },
  heroTitle: { color: C.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  heroSub: { color: C.inkSoft, fontSize: 13, marginTop: 2, lineHeight: 18 },
  heroArrow: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', gap: S.md },
  tile: { flex: 1, backgroundColor: C.white, borderRadius: R.md, padding: 14, ...shadow },
  timeBox: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  timeText: { color: C.white, fontWeight: '800', fontSize: 15 },
  skyCard: { borderRadius: R.lg, ...shadow, shadowColor: '#1A1636', shadowOpacity: 0.3 },
  skyOverlay: { position: 'absolute', left: 18, right: 18, bottom: 16, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  skyKicker: { color: '#FFD27A', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  skyTitle: { color: C.white, fontSize: 18, fontWeight: '800' },
  skyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { textAlign: 'center', color: C.coral, fontStyle: 'italic', marginTop: S.sm, fontSize: 14 },
});
