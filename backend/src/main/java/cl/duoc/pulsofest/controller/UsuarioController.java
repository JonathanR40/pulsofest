package cl.duoc.pulsofest.controller;

import cl.duoc.pulsofest.dto.UsuarioDtos.UsuarioRequest;
import cl.duoc.pulsofest.dto.UsuarioDtos.UsuarioResponse;
import cl.duoc.pulsofest.security.AuthUser;
import cl.duoc.pulsofest.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** /api/usuarios — mantenedor de usuarios, solo ADMIN (regla en SecurityConfig). */
@Tag(name = "Usuarios")
@ApiResponse(responseCode = "403", description = "Requiere rol ADMIN")
@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    @Operation(summary = "Listar usuarios [ADMIN]")
    @ApiResponse(responseCode = "200", description = "Listado")
    @GetMapping
    public List<UsuarioResponse> findAll() {
        return usuarioService.findAll();
    }

    @Operation(summary = "Obtener un usuario [ADMIN]")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Encontrado"),
            @ApiResponse(responseCode = "404", description = "No existe")
    })
    @GetMapping("/{id}")
    public UsuarioResponse findById(@Parameter(description = "ID del usuario", example = "2") @PathVariable Long id) {
        return usuarioService.findById(id);
    }

    @Operation(summary = "Crear usuario [ADMIN]", description = "La contraseña es obligatoria y se guarda con hash BCrypt.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Creado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o falta la contraseña"),
            @ApiResponse(responseCode = "409", description = "Ya existe un usuario con ese correo")
    })
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioResponse create(@Valid @RequestBody UsuarioRequest req) {
        return usuarioService.create(req);
    }

    @Operation(summary = "Editar usuario [ADMIN]",
            description = "Si password viene null u omitido, se mantiene la actual. "
                    + "No puedes quitarte el rol admin a ti mismo ni degradar al último administrador.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Actualizado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o regla de administradores"),
            @ApiResponse(responseCode = "404", description = "No existe"),
            @ApiResponse(responseCode = "409", description = "Ya existe un usuario con ese correo")
    })
    @PutMapping("/{id}")
    public UsuarioResponse update(@Parameter(description = "ID del usuario", example = "2") @PathVariable Long id,
                                  @Valid @RequestBody UsuarioRequest req,
                                  @Parameter(hidden = true) @AuthenticationPrincipal AuthUser yo) {
        return usuarioService.update(id, req, yo);
    }

    @Operation(summary = "Eliminar usuario [ADMIN]",
            description = "No puedes eliminarte a ti mismo, ni al último admin, ni a usuarios con reservas.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Eliminado"),
            @ApiResponse(responseCode = "400", description = "Regla de administradores"),
            @ApiResponse(responseCode = "404", description = "No existe"),
            @ApiResponse(responseCode = "409", description = "Tiene reservas registradas")
    })
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Parameter(description = "ID del usuario", example = "2") @PathVariable Long id,
                       @Parameter(hidden = true) @AuthenticationPrincipal AuthUser yo) {
        usuarioService.delete(id, yo);
    }
}
