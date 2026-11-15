import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export function useSesion() {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, s) =>
      setSesion(s),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  return { sesion, cargando };
}

export type Rol = "admin" | "profesor" | "consulta";

export function rolDeSesion(sesion: Session | null): Rol | null {
  const rol = sesion?.user.app_metadata?.rol;
  return rol === "admin" || rol === "profesor" || rol === "consulta"
    ? rol
    : null;
}

export function useRol() {
  const { sesion, cargando } = useSesion();
  return { rol: rolDeSesion(sesion), cargando };
}

export function useEsAdmin() {
  return useRol().rol === "admin";
}
