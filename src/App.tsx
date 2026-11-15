import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { supabase } from "./lib/supabase";
import { useSesion, rolDeSesion, type Rol } from "./lib/useSesion";
import Cargando from "./components/Cargando";
import Login from "./pages/Login";
import Captura from "./pages/Captura";
import Resultados from "./pages/Resultados";
import Estudiantes from "./pages/Estudiantes";

const TODOS: Rol[] = ["admin", "profesor", "consulta"];
const EQUIPO: Rol[] = ["admin", "profesor"];

const rutaInicial = (rol: Rol | null) =>
  rol === "consulta" ? "/resultados" : "/captura";

function SinRol() {
  return (
    <div className="captura">
      <h1>Sin acceso</h1>
      <p>
        Tu usuario no tiene un rol asignado. Pídele al administrador que lo
        configure y vuelve a iniciar sesión.
      </p>
      <button type="button" onClick={() => supabase.auth.signOut()}>
        Salir
      </button>
    </div>
  );
}

function Protegida({ roles, children }: { roles: Rol[]; children: ReactNode }) {
  const { sesion, cargando } = useSesion();
  if (cargando) return <Cargando pagina />;
  if (!sesion) return <Navigate to="/login" replace />;

  const rol = rolDeSesion(sesion);
  if (!rol) return <SinRol />;
  return roles.includes(rol) ? (
    <>{children}</>
  ) : (
    <Navigate to={rutaInicial(rol)} replace />
  );
}

function Inicio() {
  const { sesion, cargando } = useSesion();
  if (cargando) return <Cargando pagina />;
  if (!sesion) return <Navigate to="/login" replace />;
  return <Navigate to={rutaInicial(rolDeSesion(sesion))} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/captura"
          element={
            <Protegida roles={EQUIPO}>
              <Captura />
            </Protegida>
          }
        />
        <Route
          path="/resultados"
          element={
            <Protegida roles={TODOS}>
              <Resultados />
            </Protegida>
          }
        />
        <Route
          path="/estudiantes"
          element={
            <Protegida roles={["admin"]}>
              <Estudiantes />
            </Protegida>
          }
        />
        <Route path="*" element={<Inicio />} />
      </Routes>
    </BrowserRouter>
  );
}
