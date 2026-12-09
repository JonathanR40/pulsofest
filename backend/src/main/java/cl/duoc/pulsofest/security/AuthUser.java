package cl.duoc.pulsofest.security;

/**
 * Usuario autenticado de la petición actual.
 * Los controllers lo reciben con @AuthenticationPrincipal AuthUser yo.
 */
public record AuthUser(Long id, String email, String rol) {
}
