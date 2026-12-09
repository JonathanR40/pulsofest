// ===========================================================
// context/AuthContext.ts — Contexto de la sesión (usuario logueado)
// useContext (glosario): comparte datos entre componentes sin pasar
// props nivel por nivel. Aquí se comparte QUIÉN está conectado.
// ===========================================================
import { createContext } from 'react';
import type { SesionUsuario } from '../types/Usuario';
import type { DatosRegistro } from '../services/auth';

export interface AuthContexto {
  sesion: SesionUsuario | null; // null = nadie conectado
  iniciarSesion: (email: string, password: string) => Promise<SesionUsuario>;
  registrar: (datos: DatosRegistro) => Promise<SesionUsuario>;
  cerrarSesion: () => void;
}

export const AuthContext = createContext<AuthContexto | null>(null);
