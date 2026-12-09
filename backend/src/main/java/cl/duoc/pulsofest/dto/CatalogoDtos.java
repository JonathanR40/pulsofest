package cl.duoc.pulsofest.dto;

import cl.duoc.pulsofest.entity.Categoria;
import cl.duoc.pulsofest.entity.Producto;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

/** DTOs del catálogo: categorías (temáticas) y productos (salones). */
public final class CatalogoDtos {

    private CatalogoDtos() {
    }

    // ===================== CATEGORÍAS =====================

    @Schema(description = "Datos de una categoría (temática)")
    public record CategoriaRequest(
            @Schema(example = "Halloween") @NotBlank @Size(max = 40) String nombre,
            @Schema(example = "Fiestas de disfraces y terror.") @NotBlank @Size(max = 150) String descripcion,
            @Schema(example = "#FF6600", pattern = "^#[0-9a-fA-F]{6}$")
            @NotBlank @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "debe tener formato #RRGGBB") String color,
            @Schema(example = "bi-stars", description = "Clase de Bootstrap Icons")
            @NotBlank @Size(max = 40) @Pattern(regexp = "^bi-[a-z0-9-]+$", message = "debe empezar con bi-") String icono) {
    }

    @Schema(description = "Categoría (temática)")
    public record CategoriaResponse(
            @Schema(example = "1") Long id,
            @Schema(example = "Piscina de Verano") String nombre,
            @Schema(example = "Salones con piscina, deck y ambiente tropical.") String descripcion,
            @Schema(example = "#00B8D9") String color,
            @Schema(example = "bi-water") String icono) {
        public static CategoriaResponse from(Categoria c) {
            return new CategoriaResponse(c.getId(), c.getNombre(), c.getDescripcion(), c.getColor(), c.getIcono());
        }
    }

    // ===================== PRODUCTOS (SALONES) =====================

    /** Solo se aceptan imágenes con URL http(s) o rutas del sitio (/img/...): evita "javascript:" en el src. */
    private static final String REGEX_IMAGEN = "^$|^(https?://|/)\\S+$";

    @Schema(description = "Datos completos de un salón (POST y PUT)")
    public record ProductoRequest(
            @Schema(example = "Galáctico Rooftop") @NotBlank @Size(max = 60) String nombre,
            @Schema(example = "5") @NotNull Long categoriaId,
            @Schema(example = "Terraza con domo de luces y DJ residente.") @NotBlank @Size(max = 250) String descripcion,
            @Schema(description = "Precio por día en CLP", example = "500000") @NotNull @Min(1) @Max(100_000_000) Integer precio,
            @Schema(description = "Precio rebajado (opcional, menor al precio)", example = "450000", nullable = true)
            @Min(1) @Max(100_000_000) Integer precioOferta,
            @Schema(description = "Personas", example = "80") @NotNull @Min(1) @Max(10_000) Integer capacidad,
            @Schema(example = "https://picsum.photos/seed/galactico/600/400", nullable = true)
            @Size(max = 500) @Pattern(regexp = REGEX_IMAGEN, message = "debe ser una URL http(s) o una ruta /img/...") String imagen,
            @Schema(example = "false", nullable = true) Boolean destacado) {
    }

    /** PATCH: solo se envían los campos que cambian (todos opcionales). */
    @Schema(description = "Cambios parciales de un salón (PATCH): solo los campos enviados cambian")
    public record ProductoPatchRequest(
            @Schema(example = "Galáctico Rooftop XL", nullable = true) @Size(max = 60) String nombre,
            @Schema(example = "5", nullable = true) Long categoriaId,
            @Schema(nullable = true) @Size(max = 250) String descripcion,
            @Schema(example = "520000", nullable = true) @Min(1) @Max(100_000_000) Integer precio,
            @Schema(description = "0 = quitar la oferta", example = "450000", nullable = true)
            @Min(0) @Max(100_000_000) Integer precioOferta,
            @Schema(nullable = true) @Min(1) @Max(10_000) Integer capacidad,
            @Schema(nullable = true) @Size(max = 500) @Pattern(regexp = REGEX_IMAGEN) String imagen,
            @Schema(nullable = true) Boolean destacado) {
    }

    @Schema(description = "Salón de eventos")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ProductoResponse(
            @Schema(example = "2") Long id,
            @Schema(example = "Blue Lagoon Pool Club") String nombre,
            @Schema(example = "1") Long categoriaId,
            @Schema(example = "Piscina infinita con vista panorámica.") String descripcion,
            @Schema(example = "620000") Integer precio,
            @Schema(example = "540000", nullable = true) Integer precioOferta,
            @Schema(example = "90") Integer capacidad,
            @Schema(example = "https://picsum.photos/seed/lagoon2/600/400", nullable = true) String imagen,
            @Schema(example = "false") boolean destacado) {
        public static ProductoResponse from(Producto p) {
            return new ProductoResponse(p.getId(), p.getNombre(), p.getCategoria().getId(), p.getDescripcion(),
                    p.getPrecio(), p.getPrecioOferta(), p.getCapacidad(), p.getImagen(), p.isDestacado());
        }
    }
}
