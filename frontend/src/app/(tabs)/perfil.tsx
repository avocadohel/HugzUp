import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Constellation } from '@/components/constellation';
import { Receipt } from '@/components/receipt';
import { Text } from '@/components/text';
import { Avatar, Button, Card, Chip, Icon, IconBadge, Note, P, Pill, ProgressBar, Row, SectionHeader, Small } from '@/components/ui';
import { C, G, R, S, TAB_SPACE, shadow } from '@/constants/theme';
import { CIRCLES, LEVELS, hugTypeById, levelFor, personById, puntoById, type HugType } from '@/lib/data';
import { useAuth } from '@/lib/auth';
import { fmtDate, isGolden, useNow, useStore } from '@/lib/store';

const LEVEL_ICON = { Bronce: 'medal-outline', Plata: 'medal', Oro: 'trophy' } as const;

export default function Perfil() {
  const { state, dispatch } = useStore();
  const { mode, perfil, session, cerrarSesion } = useAuth();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const now = useNow(10_000);
  const lvl = levelFor(state.points);
  const [star, setStar] = useState<string | null>(null);

  const starRecibo = star ? state.recibos.find((r) => r.people.includes(star)) : undefined;
  const starPerson = star ? personById(star) : undefined;
  const isSpecial = !!starPerson && state.specialStars.includes(starPerson.id);

  // "Tu cielo del año"
  const totalHugs = state.recibos.length;
  const goldenHugs = state.recibos.filter((r) => r.golden).length;
  const people = new Set(state.recibos.flatMap((r) => r.people)).size;
  const typeCount = new Map<HugType, number>();
  state.recibos.forEach((r) => typeCount.set(r.type, (typeCount.get(r.type) ?? 0) + 1));
  const favType = [...typeCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {focused && <StatusBar style="light" />}
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_SPACE }} showsVerticalScrollIndicator={false}>
        {/* Cielo */}
        <View style={{ backgroundColor: C.night, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden' }}>
          <Constellation recibos={state.recibos} specialStars={state.specialStars} height={500 + insets.top} radius={0} onStarPress={setStar} />
          <View pointerEvents="box-none" style={[styles.skyHeader, { top: insets.top + 12 }]}>
            <View>
              <Text style={styles.kicker}>MI CIELO</Text>
              <Text style={styles.name}>{state.name}</Text>
            </View>
            <View style={styles.levelChip}>
              <Icon name={LEVEL_ICON[lvl.level]} size={15} color="#FFD27A" />
              <Text style={styles.levelText}>{lvl.level}</Text>
            </View>
          </View>
          <LinearGradient colors={['rgba(5,4,26,0)', 'rgba(5,4,26,0.85)']} style={styles.skyFooter} pointerEvents="none">
            <Text style={styles.skyHint}>Toca una estrella para revivir su abrazo</Text>
          </LinearGradient>
        </View>

        <View style={{ paddingHorizontal: S.lg, gap: S.lg, marginTop: -28 }}>
          {/* Estadísticas */}
          <Animated.View entering={FadeInDown.duration(500)} style={styles.stats}>
            <Stat n={totalHugs} l="abrazos" icon="heart" color={C.coral} />
            <View style={styles.divider} />
            <Stat n={state.hugz} l="Hugz" icon="heart-circle" color={C.rose} />
            <View style={styles.divider} />
            <Stat n={state.points} l="puntos" icon="flash" color={C.goldDark} />
          </Animated.View>

          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '800', color: C.ink }}>Progreso de nivel</Text>
              <Small>{Math.round(lvl.progress * 100)}%</Small>
            </Row>
            <ProgressBar value={lvl.progress} colors={G.gold} />
            <Small>{lvl.next ? `${lvl.next.min - state.points} puntos para ${lvl.next.level}` : 'Nivel máximo: puedes ser guardián del punto'}</Small>
          </Card>

          {/* Tu cielo del año */}
          <LinearGradient colors={['#2A1A4A', '#4B2A6B', '#C2416B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.wrapped}>
            <View style={styles.wrappedGlow} />
            <Text style={styles.wrappedKicker}>TU CIELO DEL AÑO</Text>
            <Text style={styles.wrappedBig}>{totalHugs} abrazos</Text>
            <Row style={{ gap: 18, marginTop: 6 }}>
              <WrappedStat n={people} l="personas" />
              <WrappedStat n={goldenHugs} l="Golden Hours" />
              {favType && <WrappedStat n={hugTypeById(favType).label} l="tu favorito" />}
            </Row>
            <Button variant="glass" small icon="share-outline" title="Compartir mi cielo"
              onPress={() => Share.share({ message: `✨ Mi cielo de HugzUp: ${totalHugs} abrazos con ${people} personas, ${goldenHugs} en la Golden Hour. Conexión y amor para hacer el mundo un poco más feliz.` }).catch(() => {})} style={{ alignSelf: 'flex-start', marginTop: 12 }} />
          </LinearGradient>

          {/* Confianza */}
          <SectionHeader title="¿Hasta dónde quieres abrazar?" />
          <Row style={{ flexWrap: 'wrap' }}>
            {CIRCLES.map((c) => (
              <Chip key={c.id} label={c.label} selected={state.circle === c.id} onPress={() => dispatch({ type: 'setCircle', circle: c.id })} />
            ))}
          </Row>

          <Card onPress={() => router.push('/angel')}>
            <Row style={{ gap: 12 }}>
              <IconBadge name="shield-checkmark" color={C.violet} bg={C.violetSoft} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: C.ink, fontSize: 16 }}>Ángel de la guarda</Text>
                <Small>{state.angel ? `${state.angel.name}${state.alarmPin ? ' · PIN de alarma activo' : ''}` : 'Sin configurar'}</Small>
              </View>
              <Icon name="chevron-forward" size={20} color={C.inkMuted} />
            </Row>
          </Card>

          {/* Niveles */}
          <SectionHeader title="Niveles de abrazador" />
          <View style={{ gap: 10 }}>
            {LEVELS.map((l) => {
              const current = l.level === lvl.level;
              const reached = state.points >= l.min;
              return (
                <Card key={l.level} style={current ? { borderWidth: 1.5, borderColor: C.gold } : undefined}>
                  <Row style={{ gap: 12, alignItems: 'flex-start' }}>
                    <IconBadge name={LEVEL_ICON[l.level]} color={reached ? C.goldDark : C.inkMuted} bg={reached ? C.goldSoft : C.bg} size={40} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Row style={{ justifyContent: 'space-between' }}>
                        <Text style={{ fontWeight: '800', color: C.ink, fontSize: 16 }}>{l.level}</Text>
                        {current ? <Pill text="Tu nivel" color={C.goldDark} bg={C.goldSoft} /> : <Small>desde {l.min} pts</Small>}
                      </Row>
                      <Small>{l.perks}</Small>
                    </View>
                  </Row>
                </Card>
              );
            })}
          </View>

          {/* Recibos */}
          <SectionHeader title="Recibos de abrazos" />
          <Card style={{ paddingVertical: 4 }}>
            {state.recibos.map((r, i) => {
              const t = hugTypeById(r.type);
              return (
                <Pressable key={r.id} onPress={() => setStar(r.people[0])} style={[styles.receiptRow, i > 0 && { borderTopWidth: 1, borderColor: C.line }]}>
                  <Row style={{ gap: 0 }}>
                    {r.people.map((p, k) => (
                      <View key={p} style={{ marginLeft: k ? -10 : 0 }}>
                        <Avatar id={p} size={34} ring={C.white} />
                      </View>
                    ))}
                  </Row>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: C.ink }}>{r.people.map((p) => personById(p)?.name).join(' y ')}</Text>
                    <Small>
                      {t.label} · {puntoById(r.puntoId)?.name}
                    </Small>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Small>{fmtDate(r.time)}</Small>
                    {r.golden && <Icon name="sunny" size={14} color={C.gold} />}
                  </View>
                </Pressable>
              );
            })}
          </Card>

          {/* Demo */}
          {/* Cuenta */}
          <SectionHeader title="Tu cuenta" />
          {mode === 'real' ? (
            <Card>
              <Row style={{ gap: 12 }}>
                <IconBadge name="person-circle" color={C.teal} bg={C.tealSoft} size={40} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: C.ink }}>{perfil?.nombre}</Text>
                  <Small>{session?.user.email}</Small>
                </View>
              </Row>
              <Button small variant="ghost" icon="log-out-outline" title="Cerrar sesión" onPress={cerrarSesion} style={{ marginTop: 6 }} />
            </Card>
          ) : (
            <Note icon="flask">Estás en modo demo: no hay cuenta ni servidor. Para usar cuentas reales, sigue docs/SUPABASE.md.</Note>
          )}

          <SectionHeader title="Ajustes de la demo" />
          <Card>
            <Row style={{ gap: 12 }}>
              <IconBadge name="diamond" color={C.coralDark} bg={C.coralSoft} size={40} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: C.ink }}>Premium · 0,50 €/mes</Text>
                <Small>Sin publicidad. Mis abrazos nunca la tiene.</Small>
              </View>
              <Button small variant={state.premium ? 'ghost' : 'secondary'} title={state.premium ? 'Activo' : 'Activar'} onPress={() => dispatch({ type: 'togglePremium' })} />
            </Row>
            <Button
              small
              variant="gold"
              icon="sunny"
              title={isGolden(state.golden, now) ? 'Golden Hour activa' : 'Lanzar una Golden Hour ahora'}
              disabled={isGolden(state.golden, now)}
              onPress={() => dispatch({ type: 'startGolden' })}
              style={{ marginTop: 6 }}
            />
          </Card>
          <Note>Prototipo con datos de ejemplo. Nada se envía a ningún servidor y todo vuelve a empezar al cerrar la app.</Note>
        </View>
      </ScrollView>

      {/* Tarjeta de la estrella */}
      <Modal visible={!!star} transparent animationType="fade" onRequestClose={() => setStar(null)}>
        <Pressable style={styles.backdrop} onPress={() => setStar(null)}>
          {starPerson && (
            <Animated.View entering={ZoomIn.springify().damping(14)}>
              <Pressable style={styles.sheet} onPress={() => {}}>
                <LinearGradient colors={G.night} style={styles.sheetTop}>
                  <Animated.View entering={FadeIn.delay(150)} style={{ alignItems: 'center', gap: 8 }}>
                    <View style={[styles.avatarGlow, isSpecial && { shadowColor: '#FFD27A' }]}>
                      <Avatar id={starPerson.id} size={72} ring={isSpecial ? '#FFD27A' : 'rgba(255,255,255,0.9)'} />
                    </View>
                    <Text style={{ color: C.white, fontSize: 22, fontWeight: '800' }}>{starPerson.name}</Text>
                    <Row style={{ gap: 6 }}>
                      <Pill text={`${starPerson.rating}`} icon="star" color="#FFD27A" bg="rgba(255,255,255,0.12)" />
                      <Pill text={`${starPerson.avales} avales`} icon="people" color={C.white} bg="rgba(255,255,255,0.12)" />
                      <Pill text={starPerson.level} icon="trophy" color={C.white} bg="rgba(255,255,255,0.12)" />
                    </Row>
                  </Animated.View>
                </LinearGradient>
                <View style={{ padding: S.xl, gap: S.md }}>
                  <P muted style={{ textAlign: 'center' }}>
                    “{starPerson.bio}”
                  </P>
                  {starRecibo && (
                    <Receipt
                      names={starRecibo.people.map((p) => personById(p)?.name).join(' y ')}
                      punto={puntoById(starRecibo.puntoId)?.name ?? ''}
                      time={starRecibo.time}
                      type={hugTypeById(starRecibo.type).label}
                      rating={starRecibo.rating}
                      photo={starRecibo.photo}
                      golden={starRecibo.golden}
                    />
                  )}
                  <Button
                    variant={isSpecial ? 'ghost' : 'gold'}
                    icon={isSpecial ? 'star-outline' : 'star'}
                    title={isSpecial ? 'Quitar estrella especial' : 'Marcar como estrella especial'}
                    onPress={() => dispatch({ type: 'toggleStar', personId: starPerson.id })}
                  />
                  <Small style={{ textAlign: 'center' }}>Solo aparece con foto si las dos personas lo aceptáis. Cualquiera puede retirarse cuando quiera.</Small>
                </View>
              </Pressable>
            </Animated.View>
          )}
        </Pressable>
      </Modal>
    </View>
  );
}

function Stat({ n, l, icon, color }: { n: number; l: string; icon: 'heart' | 'heart-circle' | 'flash'; color: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Icon name={icon} size={18} color={color} />
      <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink }}>{n}</Text>
      <Small>{l}</Small>
    </View>
  );
}

function WrappedStat({ n, l }: { n: number | string; l: string }) {
  return (
    <View>
      <Text style={{ color: C.white, fontSize: 18, fontWeight: '800' }}>{n}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '600' }}>{l}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  skyHeader: { position: 'absolute', left: S.xl, right: S.xl, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  kicker: { color: '#FFD27A', fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  name: { color: C.white, fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
  levelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,210,122,0.4)',
    borderRadius: R.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 6,
  },
  levelText: { color: '#FFD27A', fontWeight: '800', fontSize: 13 },
  skyFooter: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, justifyContent: 'flex-end', paddingBottom: 44 },
  skyHint: { color: 'rgba(255,255,255,0.6)', textAlign: 'center', fontSize: 12, fontWeight: '600' },
  stats: { flexDirection: 'row', backgroundColor: C.white, borderRadius: R.lg, paddingVertical: 16, alignItems: 'center', ...shadow, shadowOpacity: 0.12 },
  divider: { width: 1, height: 40, backgroundColor: C.line },
  wrapped: { borderRadius: R.lg, padding: S.xl, gap: 2, overflow: 'hidden' },
  wrappedGlow: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,210,122,0.18)', top: -80, right: -60 },
  wrappedKicker: { color: '#FFD27A', fontWeight: '800', letterSpacing: 2, fontSize: 12 },
  wrappedBig: { color: C.white, fontWeight: '800', fontSize: 34, letterSpacing: -1 },
  receiptRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  backdrop: { flex: 1, backgroundColor: 'rgba(5,4,26,0.6)', justifyContent: 'center', padding: S.lg },
  sheet: { backgroundColor: C.white, borderRadius: R.xl, overflow: 'hidden' },
  sheetTop: { paddingVertical: S.xl, paddingHorizontal: S.lg },
  avatarGlow: { shadowColor: C.coral, shadowOpacity: 0.9, shadowRadius: 20, elevation: 10, borderRadius: 50 },
});
