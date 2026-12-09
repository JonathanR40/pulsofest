package cl.duoc.pulsofest.controller;

import cl.duoc.pulsofest.dto.OrdenDtos.EstadoRequest;
import cl.duoc.pulsofest.dto.OrdenDtos.OrdenRequest;
import cl.duoc.pulsofest.dto.OrdenDtos.OrdenResponse;
import cl.duoc.pulsofest.security.AuthUser;
import cl.duoc.pulsofest.service.OrdenService;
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

/** /api/ordenes — reservas con pago simulado. */
@Tag(name = "Órdenes")
@RestController
@RequestMapping("/api/ordenes")
@RequiredArgsConstructor
public class OrdenController {

    private final OrdenService ordenService;

    /** Cualquier usuario con sesión (rol usuario). El dueño sale del token, no del body. */
    @Operation(summary = "Reservar y pagar",
            description = """
                    Crea la orden del usuario del token. El servidor calcula el total con los precios \
                    de la BD (incluidas ofertas) y procesa el pago simulado. La orden queda "pagada" o \
                    "rechazada" (tarjeta terminada en 0000). Ambas se guardan y se devuelven con 201.""")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Orden registrada (revisar el campo estado)"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o tarjeta con formato incorrecto"),
            @ApiResponse(responseCode = "403", description = "Los administradores no reservan"),
            @ApiResponse(responseCode = "404", description = "Algún salón no existe")
    })
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrdenResponse create(@Valid @RequestBody OrdenRequest req,
                                @Parameter(hidden = true) @AuthenticationPrincipal AuthUser yo) {
        return ordenService.create(yo, req);
    }

    @Operation(summary = "Mis reservas", description = "Órdenes del usuario del token, de la más reciente a la más antigua.")
    @ApiResponse(responseCode = "200", description = "Listado")
    @GetMapping("/mias")
    public List<OrdenResponse> mias(@Parameter(hidden = true) @AuthenticationPrincipal AuthUser yo) {
        return ordenService.mias(yo);
    }

    @Operation(summary = "Obtener una orden", description = "El usuario solo ve las suyas; el admin ve todas.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Encontrada"),
            @ApiResponse(responseCode = "404", description = "No existe o no es tuya")
    })
    @GetMapping("/{id}")
    public OrdenResponse findById(@Parameter(description = "ID de la orden", example = "1") @PathVariable Long id,
                                  @Parameter(hidden = true) @AuthenticationPrincipal AuthUser yo) {
        return ordenService.findById(id, yo);
    }

    @Operation(summary = "Todas las órdenes [ADMIN]")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Listado"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN")
    })
    @GetMapping
    public List<OrdenResponse> findAll() {
        return ordenService.findAll();
    }

    @Operation(summary = "Cambiar estado [ADMIN]", description = "PATCH: solo cambia el estado (pagada / rechazada / cancelada).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Actualizada"),
            @ApiResponse(responseCode = "400", description = "Estado inválido"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe")
    })
    @PatchMapping("/{id}/estado")
    public OrdenResponse cambiarEstado(@Parameter(description = "ID de la orden", example = "1") @PathVariable Long id,
                                       @Valid @RequestBody EstadoRequest req) {
        return ordenService.cambiarEstado(id, req);
    }

    @Operation(summary = "Eliminar orden [ADMIN]")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Eliminada"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe")
    })
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Parameter(description = "ID de la orden", example = "1") @PathVariable Long id) {
        ordenService.delete(id);
    }
}
