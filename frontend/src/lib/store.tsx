import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';

import {
  HUGZ_PER_HUG,
  MEET_COLORS,
  PEOPLE,
  POINTS_PER_HUG,
  SPECIAL_HUG_COST,
  type Circle,
  type HugType,
} from './data';
import { useAuth } from './auth';

// ---------- Tipos ----------

export type EncuentroStatus = 'pendiente' | 'en_punto' | 'encontrados' | 'hecho' | 'cerrado';

export type Encuentro = {
  id: string;
  puntoId: string;
  time: number;
  type: HugType;
  people: string[];
  color: { name: string; hex: string };
  status: EncuentroStatus;
  golden: boolean;
  special: boolean;
};

export type Message = { id: string; from: string; text: string; at: number };
export type Chat = { id: string; encuentroId: string; people: string[]; messages: Message[]; expiresAt: number; keep: boolean };

export type Recibo = {
  id: string;
  encuentroId: string;
  people: string[];
  puntoId: string;
  time: number;
  type: HugType;
  rating: number;
  golden: boolean;
  photo: boolean;
};

export type MemoryKind = 'nota' | 'carta' | 'fecha' | 'audio' | 'foto';
export type MemoryItem = { id: string; kind: MemoryKind; title: string; text: string; date?: string };
export type Folder = { id: string; name: string; emoji: string; relation: string; items: MemoryItem[] };

export type Alert = { id: string; at: number; text: string };

export type State = {
  name: string;
  points: number;
  hugz: number;
  circle: Circle;
  angel: { name: string; contact: string } | null;
  alarmPin: string;
  golden: { start: number; end: number } | null;
  cityCount: number;
  encuentros: Encuentro[];
  chats: Chat[];
  recibos: Recibo[];
  specialStars: string[];
  folders: Folder[];
  angelAlerts: Alert[];
  reports: Alert[];
  premium: boolean;
};

// ---------- Estado inicial de demostración ----------

const now = Date.now();
const H = 3600_000;
const D = 24 * H;
let seq = 0;
export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${(seq++).toString(36)}`;

const initialRecibos: Recibo[] = [
  { id: 'r1', encuentroId: 'old1', people: ['marta'], puntoId: 'sol', time: now - 20 * D, type: 'largo', rating: 5, golden: true, photo: true },
  { id: 'r2', encuentroId: 'old2', people: ['carla', 'iker'], puntoId: 'catalunya', time: now - 12 * D, type: 'celebracion', rating: 5, golden: false, photo: false },
  { id: 'r3', encuentroId: 'old3', people: ['ana', 'pau'], puntoId: 'diamant', time: now - 6 * D, type: 'conexion', rating: 4, golden: true, photo: true },
  { id: 'r4', encuentroId: 'old4', people: ['sofia'], puntoId: 'estel', time: now - 3 * D, type: 'alegria', rating: 5, golden: false, photo: false },
  { id: 'r5', encuentroId: 'old5', people: ['omar'], puntoId: 'gat', time: now - 1 * D, type: 'animo', rating: 4, golden: false, photo: false },
];

const initial: State = {
  name: 'Helena',
  points: 260,
  hugz: 40,
  circle: 'amigos',
  angel: null,
  alarmPin: '',
  golden: { start: now - 15 * 60_000, end: now + 45 * 60_000 },
  cityCount: 312,
  encuentros: [],
  chats: [
    {
      id: 'c_old',
      encuentroId: 'old5',
      people: ['omar'],
      expiresAt: now + 2 * H,
      keep: false,
      messages: [
        { id: 'm1', from: 'omar', text: '¡Gracias por el abrazo de ánimo de ayer! Me alegró el día 🌞', at: now - 20 * H },
        { id: 'm2', from: 'me', text: '¡A ti! Mucha suerte con el examen 💪', at: now - 19 * H },
      ],
    },
  ],
  recibos: initialRecibos,
  specialStars: ['marta'],
  folders: [
    {
      id: 'f_abuela',
      name: 'Abuela Rosa',
      emoji: '🌹',
      relation: 'Mi abuela',
      items: [
        { id: 'i1', kind: 'carta', title: 'Carta para su cumpleaños', text: 'Abuela, hoy he vuelto a hacer tu bizcocho de limón. No me ha salido igual, pero la cocina olía a ti.' },
        { id: 'i2', kind: 'fecha', title: 'Su cumpleaños', text: 'Recordatorio anual', date: '14 de marzo' },
        { id: 'i3', kind: 'audio', title: 'Nota de voz: "mi niña"', text: 'Enlace a la nota de voz guardada en el móvil' },
      ],
    },
    {
      id: 'f_leo',
      name: 'Leo',
      emoji: '🐶',
      relation: 'Mi perro',
      items: [{ id: 'i4', kind: 'foto', title: 'Primer día en la playa', text: 'Enlace a la foto de la galería' }],
    },
  ],
  angelAlerts: [],
  reports: [],
  premium: false,
};

// ---------- Acciones ----------

type Action =
  | { type: 'createEncuentro'; enc: Encuentro; greeting: Message[] }
  | { type: 'setStatus'; id: string; status: EncuentroStatus }
  | { type: 'completeHug'; id: string; rating: number; keep: boolean; photo: boolean; aval: boolean }
  | { type: 'sendMessage'; chatId: string; msg: Message }
  | { type: 'setCircle'; circle: Circle }
  | { type: 'setAngel'; angel: State['angel']; pin: string }
  | { type: 'angelAlert'; text: string }
  | { type: 'report'; text: string; encuentroId?: string }
  | { type: 'toggleStar'; personId: string }
  | { type: 'startGolden' }
  | { type: 'tickCity' }
  | { type: 'addFolder'; folder: Folder }
  | { type: 'addMemory'; folderId: string; item: MemoryItem }
  | { type: 'deleteMemory'; folderId: string; itemId: string }
  | { type: 'importCapsule'; folders: Folder[] }
  | { type: 'togglePremium' }
  | { type: 'purgeChats' };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'createEncuentro': {
      const chat: Chat = {
        id: `c_${a.enc.id}`,
        encuentroId: a.enc.id,
        people: a.enc.people,
        messages: a.greeting,
        expiresAt: a.enc.time + D,
        keep: false,
      };
      return {
        ...s,
        hugz: a.enc.special ? s.hugz - SPECIAL_HUG_COST : s.hugz,
        encuentros: [a.enc, ...s.encuentros],
        chats: [chat, ...s.chats],
      };
    }
    case 'setStatus':
      return { ...s, encuentros: s.encuentros.map((e) => (e.id === a.id ? { ...e, status: a.status } : e)) };
    case 'completeHug': {
      const enc = s.encuentros.find((e) => e.id === a.id);
      if (!enc) return s;
      const pts = POINTS_PER_HUG * (enc.golden ? 2 : 1);
      const recibo: Recibo = {
        id: uid('r'),
        encuentroId: enc.id,
        people: enc.people,
        puntoId: enc.puntoId,
        time: Date.now(),
        type: enc.type,
        rating: a.rating,
        golden: enc.golden,
        photo: a.photo,
      };
      return {
        ...s,
        points: s.points + pts,
        hugz: s.hugz + HUGZ_PER_HUG,
        cityCount: s.cityCount + 1,
        recibos: [recibo, ...s.recibos],
        encuentros: s.encuentros.map((e) => (e.id === a.id ? { ...e, status: 'cerrado' } : e)),
        chats: s.chats.map((c) =>
          c.encuentroId === a.id ? { ...c, keep: a.keep, expiresAt: Date.now() + D } : c,
        ),
      };
    }
    case 'sendMessage':
      return { ...s, chats: s.chats.map((c) => (c.id === a.chatId ? { ...c, messages: [...c.messages, a.msg] } : c)) };
    case 'setCircle':
      return { ...s, circle: a.circle };
    case 'setAngel':
      return { ...s, angel: a.angel, alarmPin: a.pin };
    case 'angelAlert':
      return { ...s, angelAlerts: [{ id: uid('a'), at: Date.now(), text: a.text }, ...s.angelAlerts] };
    case 'report':
      return { ...s, reports: [{ id: uid('rep'), at: Date.now(), text: a.text }, ...s.reports] };
    case 'toggleStar':
      return {
        ...s,
        specialStars: s.specialStars.includes(a.personId)
          ? s.specialStars.filter((p) => p !== a.personId)
          : [...s.specialStars, a.personId],
      };
    case 'startGolden': {
      const t = Date.now();
      return { ...s, golden: { start: t, end: t + H } };
    }
    case 'tickCity':
      return { ...s, cityCount: s.cityCount + 1 };
    case 'addFolder':
      return { ...s, folders: [...s.folders, a.folder] };
    case 'addMemory':
      return { ...s, folders: s.folders.map((f) => (f.id === a.folderId ? { ...f, items: [a.item, ...f.items] } : f)) };
    case 'deleteMemory':
      return {
        ...s,
        folders: s.folders.map((f) => (f.id === a.folderId ? { ...f, items: f.items.filter((i) => i.id !== a.itemId) } : f)),
      };
    case 'importCapsule':
      return { ...s, folders: a.folders };
    case 'togglePremium':
      return { ...s, premium: !s.premium };
    case 'purgeChats': {
      const t = Date.now();
      const alive = s.chats.filter((c) => c.keep || c.expiresAt > t);
      return alive.length === s.chats.length ? s : { ...s, chats: alive };
    }
  }
}

// ---------- Contexto ----------

type Ctx = { state: State; dispatch: (a: Action) => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);

  // El contador de la ciudad sube solo, para dar sensación de movimiento colectivo.
  useEffect(() => {
    const t = setInterval(() => {
      if (Math.random() < 0.5) dispatch({ type: 'tickCity' });
      dispatch({ type: 'purgeChats' });
    }, 6000);
    return () => clearInterval(t);
  }, []);

  // Con cuenta real, el nombre viene del perfil guardado en Supabase.
  const { perfil } = useAuth();
  const nombre = perfil?.nombre;
  const value = useMemo(() => ({ state: nombre ? { ...state, name: nombre } : state, dispatch }), [state, nombre]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore fuera de StoreProvider');
  return ctx;
}

// Reloj que se actualiza cada `ms` para cuentas atrás.
export function useNow(ms = 1000) {
  const [t, setT] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => setT(Date.now()), ms);
    return () => clearInterval(i);
  }, [ms]);
  return t;
}

export const isGolden = (g: State['golden'], t: number) => !!g && t >= g.start && t < g.end;

export function pickColor(existing: Encuentro[]) {
  const used = new Set(existing.filter((e) => e.status !== 'cerrado').map((e) => e.color.name));
  return MEET_COLORS.find((c) => !used.has(c.name)) ?? MEET_COLORS[Math.floor(Math.random() * MEET_COLORS.length)];
}

export function pickPeople(circle: Circle, count: number, exclude: string[] = []) {
  const maxDistance = circle === 'conocidos' ? 1 : circle === 'amigos' ? 2 : 3;
  const pool = PEOPLE.filter((p) => p.distance <= maxDistance && !exclude.includes(p.id));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((p) => p.id);
}

// ---------- Formato ----------

export function fmtTime(t: number) {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export function fmtDate(t: number) {
  const d = new Date(t);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function fmtLeft(ms: number) {
  if (ms <= 0) return '0 min';
  const m = Math.floor(ms / 60_000);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}
