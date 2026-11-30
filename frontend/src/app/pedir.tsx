import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { PuntosMap } from '@/components/puntos-map';
import { Avatar, Button, Card, Chip, H2, Note, P, Pill, Row, Screen, Small } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { CIRCLES, HUG_TYPES, PUNTOS, SPECIAL_HUG_COST, personById, puntoById, type Circle, type HugType } from '@/lib/data';
import { fmtTime, isGolden, pickColor, pickPeople, uid, useStore, type Encuentro } from '@/lib/store';
import { Text } from '@/components/text';

type Gender = 'todos' | 'mujeres' | 'hombres';
type Age = 'todas' | '18-30' | '30-50' | '50+';

export default function Pedir() {
  const { punto, especial } = useLocalSearchParams<{ punto?: string; especial?: string }>();
  const { state, dispatch } = useStore();
  const special = especial ? personById(especial) : undefined;

  const [step, setStep] = useState(0);
  const [type, setType] = useState<HugType>('largo');
  const [circle, setCircle] = useState<Circle>(state.circle);
  const [gender, setGender] = useState<Gender>('todos');
  const [age, setAge] = useState<Age>('todas');
  const [minRating, setMinRating] = useState(4.5);
  const [puntoId, setPuntoId] = useState<string>(punto ?? 'sol');
  const [slot, setSlot] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [match, setMatch] = useState<Encuentro | null>(null);

  // Franjas de 30 minutos a partir de ahora.
  const slots = useMemo(() => {
    const t = new Date();
    t.setSeconds(0, 0);
    const first = new Date(t);
    first.setMinutes(t.getMinutes() < 30 ? 30 : 60);
    return [Date.now() + 15 * 60_000, ...Array.from({ length: 6 }, (_, i) => first.getTime() + i * 30 * 60_000)];
  }, []);

  const steps = special ? ['Tipo', 'Punto y hora'] : ['Tipo', 'Con quién', 'Punto y hora'];
  const lastStep = steps.length - 1;

  const search = () => {
    if (slot === null) return;
    setSearching(true);
    const time = slots[slot];
    const effectiveCircle = special ? 'verificados' : circle;
    // Regla de las tres personas entre desconocidos; entre conocidos puede ser de dos.
    let people: string[];
    if (special) {
      people = special.distance <= 1 ? [special.id] : [special.id, ...pickPeople('amigos', 1, [special.id])];
    } else {
      people = pickPeople(effectiveCircle, effectiveCircle === 'conocidos' ? 1 : 2);
    }
    const enc: Encuentro = {
      id: uid('e'),
      puntoId,
      time,
      type,
      people,
      color: pickColor(state.encuentros),
      status: 'pendiente',
      golden: isGolden(state.golden, time),
      special: !!special,
    };
    const first = personById(people[0]);
    setTimeout(() => {
      dispatch({
        type: 'createEncuentro',
        enc,
        greeting: [
          {
            id: uid('m'),
            from: people[0],
            text: `¡Hola! Soy ${first?.name}. Nos vemos a las ${fmtTime(time)} en ${puntoById(puntoId)?.name}. Buscaré el color ${enc.color.name.toLowerCase()} 🙌`,
            at: Date.now(),
          },
        ],
      });
      setSearching(false);
      setMatch(enc);
    }, 1800);
  };

  useEffect(() => {
    if (state.circle !== circle && !special) dispatch({ type: 'setCircle', circle });
  }, [circle, special, state.circle, dispatch]);

  if (searching) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: C.bg, padding: 24 }}>
        <ActivityIndicator size="large" color={C.coral} />
        <H2>Buscando abrazos…</H2>
        <P muted style={{ textAlign: 'center' }}>
          Juntamos a quienes eligieron {puntoById(puntoId)?.name} en la misma franja.
        </P>
      </View>
    );
  }

  if (match) {
    const p = puntoById(match.puntoId)!;
    return (
      <Screen>
        <View style={{ alignItems: 'center', gap: 8, paddingTop: 12 }}>
          <Text style={{ fontSize: 56 }}>🎉</Text>
          <H2>¡Tenéis abrazo!</H2>
          <P muted style={{ textAlign: 'center' }}>
            {fmtTime(match.time)} · {p.name}
          </P>
          <View style={{ backgroundColor: match.color.hex, borderRadius: R.md, paddingVertical: 10, paddingHorizontal: 18 }}>
            <Text style={{ color: C.white, fontWeight: '800' }}>Vuestro color: {match.color.name}</Text>
          </View>
        </View>
        {match.people.map((id) => {
          const per = personById(id)!;
          return (
            <Card key={id}>
              <Row>
                <Avatar id={id} size={44} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: C.ink }}>
                    {per.name} · ★ {per.rating}
                  </Text>
                  <Small>
                    {per.distance <= 1 ? 'Te conoce' : `Está a ${per.distance} abrazos de ti${per.via ? `, a través de ${per.via}` : ''}`} · {per.avales} avales
                  </Small>
                </View>
              </Row>
            </Card>
          );
        })}
        {state.angel ? (
          <Note>👼 {state.angel.name} recibirá el punto, la hora y los perfiles de este encuentro.</Note>
        ) : (
          <Note>Consejo: configura un ángel de la guarda antes de quedar con personas que no conoces.</Note>
        )}
        <Button
          title="Ver encuentro"
          onPress={() => {
            router.dismissAll();
            router.push({ pathname: '/encuentro/[id]', params: { id: match.id } });
          }}
        />
        <Button
          variant="secondary"
          title="Abrir chat"
          onPress={() => {
            router.dismissAll();
            router.push({ pathname: '/chat/[id]', params: { id: `c_${match.id}` } });
          }}
        />
      </Screen>
    );
  }

  const stepName = steps[step];

  return (
    <Screen>
      {/* Progreso */}
      <Row style={{ gap: 6 }}>
        {steps.map((s, i) => (
          <View key={s} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= step ? C.coral : C.line }} />
        ))}
      </Row>

      {special && (
        <Card style={{ backgroundColor: C.goldSoft, borderColor: C.gold }}>
          <Row>
            <Avatar id={special.id} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: C.ink }}>Abrazo especial con {special.name}</Text>
              <Small>Cuesta {SPECIAL_HUG_COST} Hugz · tienes {state.hugz}</Small>
            </View>
          </Row>
        </Card>
      )}

      {stepName === 'Tipo' && (
        <>
          <H2>¿Qué abrazo necesitas?</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {HUG_TYPES.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => setType(t.id)}
                style={{
                  width: '47%',
                  padding: 16,
                  borderRadius: R.md,
                  borderWidth: 2,
                  borderColor: type === t.id ? C.coral : C.line,
                  backgroundColor: type === t.id ? C.coralSoft : C.white,
                  alignItems: 'center',
                  gap: 4,
                }}>
                <Text style={{ fontSize: 30 }}>{t.emoji}</Text>
                <Text style={{ fontWeight: '700', color: C.ink }}>{t.label}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      {stepName === 'Con quién' && (
        <>
          <H2>¿Hasta qué círculo quieres abrazar?</H2>
          {CIRCLES.map((c) => (
            <Card key={c.id} onPress={() => setCircle(c.id)} style={circle === c.id ? { borderColor: C.coral, backgroundColor: C.coralSoft } : undefined}>
              <Text style={{ fontWeight: '800', color: C.ink }}>
                {circle === c.id ? '● ' : '○ '}
                {c.label}
              </Text>
              <Small>{c.desc}</Small>
            </Card>
          ))}
          {circle === 'verificados' && <Note>Para quedar con desconocidos hace falta un selfie verificado (proveedor externo). En esta demo se da por hecho.</Note>}
          {circle !== 'conocidos' && <Pill text="Regla de las tres personas: seréis un grupo de 3" />}

          <H2>Filtros</H2>
          <Small>Género</Small>
          <Row style={{ flexWrap: 'wrap' }}>
            {(['todos', 'mujeres', 'hombres'] as Gender[]).map((g) => (
              <Chip key={g} label={g[0].toUpperCase() + g.slice(1)} selected={gender === g} onPress={() => setGender(g)} />
            ))}
          </Row>
          <Small>Edad</Small>
          <Row style={{ flexWrap: 'wrap' }}>
            {(['todas', '18-30', '30-50', '50+'] as Age[]).map((a) => (
              <Chip key={a} label={a === 'todas' ? 'Todas' : a} selected={age === a} onPress={() => setAge(a)} />
            ))}
          </Row>
          <Small>Valoración mínima</Small>
          <Row style={{ flexWrap: 'wrap' }}>
            {[4, 4.5, 4.8].map((r) => (
              <Chip key={r} label={`★ ${r}+`} selected={minRating === r} onPress={() => setMinRating(r)} />
            ))}
          </Row>
        </>
      )}

      {stepName === 'Punto y hora' && (
        <>
          <H2>Elige un Punto HugzUp</H2>
          <PuntosMap selected={puntoId} onSelect={setPuntoId} height={220} />
          <Row style={{ flexWrap: 'wrap' }}>
            {PUNTOS.map((p) => (
              <Chip key={p.id} label={p.name} selected={puntoId === p.id} onPress={() => setPuntoId(p.id)} />
            ))}
          </Row>
          <Small>📌 {puntoById(puntoId)?.desc}</Small>
          <H2>¿Cuándo?</H2>
          <Row style={{ flexWrap: 'wrap' }}>
            {slots.map((t, i) => {
              const g = isGolden(state.golden, t);
              return <Chip key={t} label={`${i === 0 ? 'Ahora' : fmtTime(t)}${g ? ' ✨' : ''}`} selected={slot === i} onPress={() => setSlot(i)} />;
            })}
          </Row>
          <Small>✨ = dentro de la Golden Hour (puntos dobles)</Small>
        </>
      )}

      <Row style={{ marginTop: 8 }}>
        {step > 0 && <Button variant="ghost" title="Atrás" onPress={() => setStep(step - 1)} style={{ flex: 1 }} />}
        {step < lastStep ? (
          <Button title="Siguiente" onPress={() => setStep(step + 1)} style={{ flex: 2 }} />
        ) : (
          <Button
            title={special ? `Pedir por ${SPECIAL_HUG_COST} Hugz` : 'Buscar abrazo'}
            onPress={search}
            disabled={slot === null || (!!special && state.hugz < SPECIAL_HUG_COST)}
            style={{ flex: 2 }}
          />
        )}
      </Row>
    </Screen>
  );
}
