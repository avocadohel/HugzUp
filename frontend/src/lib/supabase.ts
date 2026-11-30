import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// Se leen del archivo frontend/.env (ver docs/SUPABASE.md).
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

/** Si no hay claves de Supabase, la app funciona en modo demo con datos de ejemplo. */
export const supabaseConfigured = !!url && !!key;

const isServer = Platform.OS === 'web' && typeof window === 'undefined';

export const supabase = supabaseConfigured
  ? createClient(url!, key!, {
      auth: {
        storage: isServer ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: !isServer,
        detectSessionInUrl: false,
      },
    })
  : null;

// Renueva la sesión solo mientras la app está en primer plano.
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export type Perfil = {
  id: string;
  nombre: string;
  fecha_nacimiento: string;
  genero: 'mujer' | 'hombre' | 'no_binario' | 'prefiero_no_decir' | null;
  bio: string | null;
  circulo: 'conocidos' | 'amigos' | 'verificados';
  puntos: number;
  hugz: number;
  verificado: boolean;
};

/** Traduce los errores de Supabase a mensajes claros en español. */
export function mensajeError(e: unknown): string {
  const msg = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  if (/mayores de 18/i.test(msg)) return 'HugzUp es solo para mayores de 18 años.';
  if (/expired|invalid/i.test(msg) && /otp|token/i.test(msg)) return 'El código no es correcto o ha caducado. Pide uno nuevo.';
  if (/rate limit|too many/i.test(msg)) return 'Has pedido demasiados códigos. Espera unos minutos y vuelve a intentarlo.';
  if (/network|fetch/i.test(msg)) return 'No hay conexión. Comprueba tu internet.';
  if (/email/i.test(msg) && /invalid/i.test(msg)) return 'Ese email no parece correcto.';
  return msg || 'Ha ocurrido un error. Inténtalo de nuevo.';
}
