package cl.duoc.pulsofest.controller;

import cl.duoc.pulsofest.dto.AuthDtos.AuthResponse;
import cl.duoc.pulsofest.dto.AuthDtos.LoginRequest;
import cl.duoc.pulsofest.dto.AuthDtos.RefreshRequest;
import cl.duoc.pulsofest.dto.AuthDtos.RegisterRequest;
import cl.duoc.pulsofest.dto.UsuarioDtos.UsuarioResponse;
import cl.duoc.pulsofest.security.AuthUser;
import cl.duoc.pulsofest.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** /api/auth: login, registro, renovación del token y usuario actual. */
@Tag(name = "Auth")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "Iniciar sesión",
            description = "Devuelve un token de ACCESO (30 min) y uno de RENOVACIÓN (7 días).")
    @SecurityRequirements // público
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Login correcto"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "401", description = "Correo o contraseña incorrectos")
    })
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @Operation(summary = "Registrarse", description = "Crea una cuenta con rol 'usuario' y devuelve sus tokens.")
    @SecurityRequirements // público
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Cuenta creada"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "409", description = "Ya existe una cuenta con ese correo")
    })
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @Operation(summary = "Renovar tokens",
            description = "Recibe el token de RENOVACIÓN y entrega un par de tokens nuevo. "
                    + "El frontend lo llama solo cuando el token de acceso expira.")
    @SecurityRequirements // público: se identifica con el token de renovación del body
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Tokens renovados"),
            @ApiResponse(responseCode = "401", description = "Token de renovación inválido o expirado")
    })
    @PostMapping("/refresh")
    public AuthResponse refresh(@Valid @RequestBody RefreshRequest req) {
        return authService.refresh(req);
    }

    @Operation(summary = "Usuario actual", description = "Datos del dueño del token (rol leído desde la BD).")
    @ApiResponse(responseCode = "200", description = "Usuario autenticado")
    @GetMapping("/me")
    public UsuarioResponse me(@Parameter(hidden = true) @AuthenticationPrincipal AuthUser yo) {
        return authService.me(yo);
    }
}
