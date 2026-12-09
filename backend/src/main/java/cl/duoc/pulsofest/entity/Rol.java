package cl.duoc.pulsofest.entity;

import java.util.Locale;

/**
 * Roles del sistema. Se guardan como texto en la columna "rol" de la tabla usuarios.
 * El frontend los recibe en minúscula ("admin" / "usuario").
 */
public enum Rol {
    ADMIN,
    USUARIO;

    /** "admin" -> ADMIN. Lanza IllegalArgumentException si el texto no es un rol válido. */
    public static Rol desde(String texto) {
        return Rol.valueOf(texto.trim().toUpperCase(Locale.ROOT));
    }

    /** ADMIN -> "admin" (formato que usa el frontend) */
    public String enMinuscula() {
        return name().toLowerCase(Locale.ROOT);
    }
}
