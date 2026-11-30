import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { supabase, supabaseConfigured, type Perfil } from './supabase';

type NuevoPerfil = {
  nombre: string;
  fecha_nacimiento: string; // AAAA-MM-DD
  genero: Perfil['genero'];
};

type AuthCtx = {
  /** 'demo' = sin Supabase configurado; la app usa datos de ejemplo. */
  mode: 'demo' | 'real';
  loading: boolean;
  session: Session | null;
  perfil: Perfil | null;
  enviarCodigo: (email: string) => Promise<void>;
  verificarCodigo: (email: string, codigo: string) => Promise<void>;
  crearPerfil: (p: NuevoPerfil) => Promise<void>;
  cerrarSesion: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);

  const cargarPerfil = useCallback(async (userId: string) => {
    if (!supabase) return null;
    const { data, error } = await supabase.from('perfiles').select('*').eq('id', userId).maybeSingle();
    if (error) throw error;
    const p = (data as Perfil | null) ?? null;
    setPerfil(p);
    return p;
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let activo = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!activo) return;
      setSession(data.session);
      if (data.session) await cargarPerfil(data.session.user.id).catch(() => {});
      if (activo) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) setPerfil(null);
    });

    return () => {
      activo = false;
      sub.subscription.unsubscribe();
    };
  }, [cargarPerfil]);

  const enviarCodigo = useCallback(async (email: string) => {
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true } });
    if (error) throw error;
  }, []);

  const verificarCodigo = useCallback(
    async (email: string, codigo: string) => {
      if (!supabase) return;
      const { data, error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: codigo.trim(), type: 'email' });
      if (error) throw error;
      if (data.user) await cargarPerfil(data.user.id);
    },
    [cargarPerfil],
  );

  const crearPerfil = useCallback(
    async (p: NuevoPerfil) => {
      if (!supabase || !session) return;
      const { error } = await supabase.from('perfiles').insert({
        id: session.user.id,
        nombre: p.nombre.trim(),
        fecha_nacimiento: p.fecha_nacimiento,
        genero: p.genero,
        acepto_terminos_at: new Date().toISOString(),
      });
      // 23505 = el perfil ya existía (por ejemplo, tras tocar dos veces el botón): basta con cargarlo.
      if (error && error.code !== '23505') throw error;
      const guardado = await cargarPerfil(session.user.id);
      if (!guardado) throw new Error('Tu perfil se ha guardado pero no se ha podido cargar. Cierra la app y vuelve a abrirla.');
    },
    [session, cargarPerfil],
  );

  const cerrarSesion = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setPerfil(null);
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      mode: supabaseConfigured ? 'real' : 'demo',
      loading,
      session,
      perfil,
      enviarCodigo,
      verificarCodigo,
      crearPerfil,
      cerrarSesion,
    }),
    [loading, session, perfil, enviarCodigo, verificarCodigo, crearPerfil, cerrarSesion],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth fuera de AuthProvider');
  return ctx;
}

/** Edad en años a partir de una fecha AAAA-MM-DD. */
export function edad(fecha: string, hoy = new Date()) {
  const [y, m, d] = fecha.split('-').map(Number);
  let e = hoy.getFullYear() - y;
  if (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d)) e--;
  return e;
}
