package cl.duoc.pulsofest.dto;

import cl.duoc.pulsofest.entity.Usuario;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * DTOs de usuarios. Un DTO (Data Transfer Object) es la forma del JSON que entra o sale:
 * así la entidad (con el hash de la contraseña) nunca se expone directamente.
 */
public final class UsuarioDtos {

    private UsuarioDtos() {
    }

    /** Respuesta SIN contraseña: ni siquiera el hash sale de la API. */
    @Schema(description = "Usuario (nunca incluye la contraseña)")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record UsuarioResponse(
            @Schema(example = "2") Long id,
            @Schema(example = "Fernandito Torres") String nombre,
            @Schema(example = "usuario@pulsofest.com") String email,
            @Schema(example = "usuario", allowableValues = {"admin", "usuario"}) String rol,
            @Schema(example = "+56922222222", nullable = true) String telefono) {
        public static UsuarioResponse from(Usuario u) {
            return new UsuarioResponse(u.getId(), u.getNombre(), u.getEmail(), u.getRol().enMinuscula(), u.getTelefono());
        }
    }

    /** Lo usa el admin. Al editar, password null u omitido = mantener la contraseña actual. */
    @Schema(description = "Datos de usuario para el mantenedor (ADMIN)")
    public record UsuarioRequest(
            @Schema(example = "Pedro Soto") @NotBlank @Size(max = 80) String nombre,
            @Schema(example = "pedro@correo.cl") @NotBlank @Email @Size(max = 120) String email,
            @Schema(description = "Obligatoria al crear. Al editar, omitir o null para no cambiarla",
                    example = "pedro123", minLength = 6, maxLength = 72, nullable = true)
            @Size(min = 6, max = 72, message = "debe tener entre 6 y 72 caracteres") String password,
            @Schema(example = "usuario", allowableValues = {"admin", "usuario"})
            @NotBlank @Pattern(regexp = "(?i)admin|usuario", message = "debe ser admin o usuario") String rol,
            @Schema(example = "+56 9 1234 5678", nullable = true)
            @Size(max = 20) @Pattern(regexp = "^$|^[+\\d\\s-]{8,20}$", message = "teléfono inválido") String telefono) {
    }
}
