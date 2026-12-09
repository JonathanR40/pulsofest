package cl.duoc.pulsofest.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** DTOs de autenticación: login, registro y renovación de tokens. */
public final class AuthDtos {

    private AuthDtos() {
    }

    @Schema(description = "Credenciales de acceso")
    public record LoginRequest(
            @Schema(example = "admin@pulsofest.com") @NotBlank @Email @Size(max = 120) String email,
            @Schema(example = "admin123") @NotBlank @Size(max = 72) String password) {
    }

    /** El registro público SIEMPRE crea cuentas con rol "usuario" (no se acepta el rol desde el cliente). */
    @Schema(description = "Datos para crear una cuenta. El rol siempre será 'usuario'")
    public record RegisterRequest(
            @Schema(example = "Camila Rojas") @NotBlank @Size(max = 80) String nombre,
            @Schema(example = "camila@correo.cl") @NotBlank @Email @Size(max = 120) String email,
            @Schema(example = "camila123", minLength = 6, maxLength = 72)
            @NotBlank @Size(min = 6, max = 72, message = "debe tener entre 6 y 72 caracteres") String password,
            @Schema(example = "+56 9 8765 4321", nullable = true)
            @Size(max = 20) @Pattern(regexp = "^$|^[+\\d\\s-]{8,20}$", message = "teléfono inválido") String telefono) {
    }

    @Schema(description = "Token de renovación obtenido en el login")
    public record RefreshRequest(
            @Schema(example = "eyJhbGciOiJIUzI1NiJ9...") @NotBlank String refreshToken) {
    }

    @Schema(description = "Tokens JWT y datos del usuario autenticado")
    public record AuthResponse(
            @Schema(description = "Token de ACCESO para el header Authorization: Bearer <token>",
                    example = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwicm9sIjoiQURNSU4ifQ.firma")
            String accessToken,
            @Schema(description = "Token de RENOVACIÓN: se envía a /api/auth/refresh cuando el de acceso expira",
                    example = "eyJhbGciOiJIUzI1NiJ9.eyJ0aXBvIjoicmVub3ZhY2lvbiJ9.firma")
            String refreshToken,
            @Schema(description = "Segundos de vida del token de acceso", example = "1800")
            long expiraEnSegundos,
            UsuarioDtos.UsuarioResponse usuario) {
    }
}
