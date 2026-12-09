package cl.duoc.pulsofest.security;

import cl.duoc.pulsofest.entity.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Optional;

/**
 * Genera y verifica los tokens JWT.
 *
 * Se usan DOS tokens (generación, verificación y RENOVACIÓN, como pide la pauta):
 *  - ACCESO   (30 min): se envía en cada petición en el header Authorization.
 *  - RENOVACIÓN (7 días): solo sirve en POST /api/auth/refresh para pedir tokens nuevos.
 * Cada token lleva el claim "tipo"; así un token de renovación robado NO sirve
 * para llamar a la API, y un token de acceso no sirve para renovar.
 */
@Slf4j
@Service
public class JwtService {

    public static final String TIPO_ACCESO = "acceso";
    public static final String TIPO_RENOVACION = "renovacion";

    private final SecretKey key;
    private final long accesoMs;
    private final long renovacionMs;

    public JwtService(@Value("${app.jwt.secret:}") String secret,
                      @Value("${app.jwt.access-minutes:30}") long accessMinutes,
                      @Value("${app.jwt.refresh-days:7}") long refreshDays) {
        if (secret == null || secret.isBlank()) {
            log.warn("JWT_SECRET no configurado: se generó una clave aleatoria. "
                    + "Los tokens se invalidan al reiniciar. Configúralo en producción.");
            this.key = Jwts.SIG.HS256.key().build();
        } else {
            byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
            if (bytes.length < 32) {
                throw new IllegalStateException("JWT_SECRET debe tener al menos 32 caracteres");
            }
            this.key = Keys.hmacShaKeyFor(bytes);
        }
        this.accesoMs = accessMinutes * 60_000;
        this.renovacionMs = refreshDays * 24 * 60 * 60_000;
    }

    /** Segundos que dura el token de acceso (el frontend lo informa en la respuesta del login). */
    public long segundosAcceso() {
        return accesoMs / 1000;
    }

    public String generarAcceso(Usuario usuario) {
        return generar(usuario, TIPO_ACCESO, accesoMs);
    }

    public String generarRenovacion(Usuario usuario) {
        return generar(usuario, TIPO_RENOVACION, renovacionMs);
    }

    private String generar(Usuario usuario, String tipo, long duracionMs) {
        Date ahora = new Date();
        return Jwts.builder()
                .subject(String.valueOf(usuario.getId()))
                .claim("rol", usuario.getRol().name())
                .claim("tipo", tipo)
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + duracionMs))
                .signWith(key)
                .compact();
    }

    /**
     * Devuelve el id del usuario si el token es válido (firma + expiración)
     * y además es del tipo esperado; vacío en cualquier otro caso.
     */
    public Optional<Long> leerUsuarioId(String token, String tipoEsperado) {
        try {
            Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            if (!tipoEsperado.equals(claims.get("tipo", String.class))) {
                return Optional.empty();
            }
            return Optional.of(Long.valueOf(claims.getSubject()));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
