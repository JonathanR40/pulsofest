package cl.duoc.pulsofest.controller;

import cl.duoc.pulsofest.dto.CatalogoDtos.ProductoPatchRequest;
import cl.duoc.pulsofest.dto.CatalogoDtos.ProductoRequest;
import cl.duoc.pulsofest.dto.CatalogoDtos.ProductoResponse;
import cl.duoc.pulsofest.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** /api/productos (salones) — GET público; POST/PUT/PATCH/DELETE solo ADMIN (regla en SecurityConfig). */
@Tag(name = "Salones")
@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;

    @Operation(summary = "Listar salones", description = "Opcional: ?categoriaId=1 filtra por categoría.")
    @SecurityRequirements // público
    @ApiResponse(responseCode = "200", description = "Listado")
    @GetMapping
    public List<ProductoResponse> findAll(
            @Parameter(description = "Filtrar por categoría", example = "1") @RequestParam(required = false) Long categoriaId) {
        return productoService.findAll(categoriaId);
    }

    @Operation(summary = "Obtener un salón")
    @SecurityRequirements // público
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Encontrado"),
            @ApiResponse(responseCode = "404", description = "No existe")
    })
    @GetMapping("/{id}")
    public ProductoResponse findById(@Parameter(description = "ID del salón", example = "1") @PathVariable Long id) {
        return productoService.findById(id);
    }

    @Operation(summary = "Crear salón [ADMIN]")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Creado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos, oferta mayor al precio o categoría inexistente"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "409", description = "Ya existe un salón con ese nombre")
    })
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductoResponse create(@Valid @RequestBody ProductoRequest req) {
        return productoService.create(req);
    }

    @Operation(summary = "Reemplazar salón [ADMIN]", description = "PUT: se envían TODOS los datos del salón.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Actualizado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe"),
            @ApiResponse(responseCode = "409", description = "Ya existe un salón con ese nombre")
    })
    @PutMapping("/{id}")
    public ProductoResponse update(@Parameter(description = "ID del salón", example = "1") @PathVariable Long id,
                                   @Valid @RequestBody ProductoRequest req) {
        return productoService.update(id, req);
    }

    @Operation(summary = "Modificar parte de un salón [ADMIN]",
            description = "PATCH: solo cambian los campos enviados. precioOferta = 0 quita la oferta.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Actualizado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe")
    })
    @PatchMapping("/{id}")
    public ProductoResponse patch(@Parameter(description = "ID del salón", example = "1") @PathVariable Long id,
                                  @Valid @RequestBody ProductoPatchRequest req) {
        return productoService.patch(id, req);
    }

    @Operation(summary = "Eliminar salón [ADMIN]",
            description = "Las reservas pasadas no se pierden: guardan una copia del nombre y del precio.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Eliminado"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe")
    })
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Parameter(description = "ID del salón", example = "1") @PathVariable Long id) {
        productoService.delete(id);
    }
}
