package cl.duoc.pulsofest.controller;

import cl.duoc.pulsofest.dto.CatalogoDtos.CategoriaRequest;
import cl.duoc.pulsofest.dto.CatalogoDtos.CategoriaResponse;
import cl.duoc.pulsofest.service.CategoriaService;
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

/** /api/categorias — GET público; POST/PUT/DELETE solo ADMIN (regla en SecurityConfig). */
@Tag(name = "Categorías")
@RestController
@RequestMapping("/api/categorias")
@RequiredArgsConstructor
public class CategoriaController {

    private final CategoriaService categoriaService;

    @Operation(summary = "Listar categorías")
    @SecurityRequirements // público
    @ApiResponse(responseCode = "200", description = "Listado")
    @GetMapping
    public List<CategoriaResponse> findAll() {
        return categoriaService.findAll();
    }

    @Operation(summary = "Obtener una categoría")
    @SecurityRequirements // público
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Encontrada"),
            @ApiResponse(responseCode = "404", description = "No existe")
    })
    @GetMapping("/{id}")
    public CategoriaResponse findById(@Parameter(description = "ID de la categoría", example = "1") @PathVariable Long id) {
        return categoriaService.findById(id);
    }

    @Operation(summary = "Crear categoría [ADMIN]")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Creada"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "409", description = "Ya existe una categoría con ese nombre")
    })
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoriaResponse create(@Valid @RequestBody CategoriaRequest req) {
        return categoriaService.create(req);
    }

    @Operation(summary = "Editar categoría [ADMIN]")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Actualizada"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe"),
            @ApiResponse(responseCode = "409", description = "Ya existe una categoría con ese nombre")
    })
    @PutMapping("/{id}")
    public CategoriaResponse update(@Parameter(description = "ID de la categoría", example = "1") @PathVariable Long id,
                                    @Valid @RequestBody CategoriaRequest req) {
        return categoriaService.update(id, req);
    }

    @Operation(summary = "Eliminar categoría [ADMIN]", description = "No se puede eliminar si tiene salones asociados.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Eliminada"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe"),
            @ApiResponse(responseCode = "409", description = "Tiene salones asociados")
    })
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Parameter(description = "ID de la categoría", example = "1") @PathVariable Long id) {
        categoriaService.delete(id);
    }
}
