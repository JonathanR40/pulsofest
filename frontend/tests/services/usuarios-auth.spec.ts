// ===========================================================
// Pruebas de USUARIOS + AUTENTICACIÓN JWT
// - La contraseña viaja solo dentro de la petición: el hash lo crea el backend
//   y NUNCA vuelve al navegador.
// - Login/registro guardan los tokens de acceso y renovación.
// ===========================================================
import { actualizarUsuario, crearUsuario, eliminarUsuario, obtenerUsuarios } from '../../src/services/usuarios';
import { iniciarSesion, MENSAJE_CREDENCIALES, obtenerUsuarioActual, registrarUsuario } from '../../src/services/auth';
import { obtenerTokenAcceso, obtenerTokenRenovacion } from '../../src/services/http';
import { crearApiFalsa, iniciarSesionPrueba, llamada, SESION_ADMIN, USUARIOS } from '../utilidades/api';

describe('services/usuarios (mantenedor ADMIN)', () => {
  it('obtenerUsuarios nunca recibe contraseñas ni hashes', async () => {
    crearApiFalsa({ usuarios: USUARIOS });
    const usuarios = await obtenerUsuarios();
    expect(usuarios.length).toBe(2);
    expect(JSON.stringify(usuarios)).not.toContain('password');
  });

  it('crearUsuario normaliza el correo y envía la clave para que el backend la hashee', async () => {
    const { espia } = crearApiFalsa({ usuarios: USUARIOS });
    const creado = await crearUsuario({ nombre: ' Camila ', email: 'Camila@Correo.cl', password: 'camila123', rol: 'usuario', telefono: '' });
    const cuerpo = llamada(espia).cuerpo as Record<string, unknown>;
    expect(cuerpo['email']).toBe('camila@correo.cl');
    expect(cuerpo['nombre']).toBe('Camila');
    expect(cuerpo['telefono']).toBeNull();
    expect(creado.id).toEqual(jasmine.any(Number));
    expect(JSON.stringify(creado)).not.toContain('camila123'); // la respuesta no trae la clave
  });

  it('actualizarUsuario con clave vacía envía password: null (se mantiene la anterior)', async () => {
    const { espia, db } = crearApiFalsa({ usuarios: USUARIOS });
    await actualizarUsuario(2, { nombre: 'Fernando T.', email: 'usuario@pulsofest.com', password: '', rol: 'usuario' });
    expect(llamada(espia).metodo).toBe('PUT');
    expect((llamada(espia).cuerpo as Record<string, unknown>)['password']).toBeNull();
    expect(db['usuarios'][1]['password']).toBe('usuario123');
  });

  it('crearUsuario con correo repetido rechaza con el 409 del backend', async () => {
    crearApiFalsa({ usuarios: USUARIOS });
    await expectAsync(crearUsuario({ nombre: 'X', email: 'admin@pulsofest.com', password: 'x12345', rol: 'usuario' }))
      .toBeRejectedWithError('Ya existe un usuario con ese correo.');
  });

  it('eliminarUsuario usa DELETE', async () => {
    const { db } = crearApiFalsa({ usuarios: USUARIOS });
    await eliminarUsuario(2);
    expect(db['usuarios'].length).toBe(1);
  });
});

describe('services/auth (JWT)', () => {
  it('iniciarSesion guarda los tokens y devuelve el usuario sin contraseña', async () => {
    const { espia } = crearApiFalsa({ usuarios: USUARIOS });
    const sesion = await iniciarSesion('Usuario@PulsoFest.com ', 'usuario123');
    expect((llamada(espia).cuerpo as Record<string, string>)['email']).toBe('usuario@pulsofest.com');
    expect(sesion.nombre).toBe('Fernandito Torres');
    expect('password' in sesion).toBeFalse();
    expect(obtenerTokenAcceso()).toBe('acceso-2');
    expect(obtenerTokenRenovacion()).toBe('renovacion-2');
  });

  it('iniciarSesion con clave incorrecta muestra el mensaje del backend y no intenta renovar', async () => {
    const { espia } = crearApiFalsa({ usuarios: USUARIOS });
    await expectAsync(iniciarSesion('usuario@pulsofest.com', 'mala')).toBeRejectedWithError(MENSAJE_CREDENCIALES);
    expect(espia).toHaveBeenCalledTimes(1);
    expect(obtenerTokenAcceso()).toBeNull();
  });

  it('registrarUsuario crea la cuenta con rol usuario y deja la sesión iniciada', async () => {
    const { db } = crearApiFalsa({ usuarios: USUARIOS });
    const sesion = await registrarUsuario({ nombre: 'Camila', email: 'camila@correo.cl', password: 'camila123' });
    expect(sesion.rol).toBe('usuario');
    expect(db['usuarios'].length).toBe(3);
    expect(obtenerTokenAcceso()).toBe(`acceso-${sesion.id}`);
  });

  it('registrarUsuario con un correo que ya existe rechaza (409)', async () => {
    crearApiFalsa({ usuarios: USUARIOS });
    await expectAsync(registrarUsuario({ nombre: 'Otro', email: 'usuario@pulsofest.com', password: 'otro123' }))
      .toBeRejectedWithError('Ya existe una cuenta con ese correo.');
  });

  it('obtenerUsuarioActual (GET /auth/me) envía el token y devuelve al dueño', async () => {
    iniciarSesionPrueba(SESION_ADMIN);
    const { espia } = crearApiFalsa({ usuarios: USUARIOS });
    const yo = await obtenerUsuarioActual();
    expect(llamada(espia).token).toBe('acceso-1');
    expect(yo.rol).toBe('admin');
  });
});
