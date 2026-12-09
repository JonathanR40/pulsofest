package cl.duoc.pulsofest.dto;

import cl.duoc.pulsofest.entity.Orden;
import cl.duoc.pulsofest.entity.OrdenItem;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/** DTOs de órdenes (reservas) y del pago simulado. */
public final class OrdenDtos {

    private OrdenDtos() {
    }

    // ===================== ENTRADA (checkout) =====================

    @Schema(description = "Datos del cliente y del evento")
    public record ClienteRequest(
            @Schema(example = "Fernandito Torres") @NotBlank @Size(max = 80) String nombre,
            @Schema(example = "usuario@pulsofest.com") @NotBlank @Email @Size(max = 120) String email,
            @Schema(example = "+56 9 2222 2222")
            @NotBlank @Pattern(regexp = "^[+\\d\\s-]{8,20}$", message = "teléfono inválido") String telefono,
            @Schema(description = "Debe ser una fecha futura (AAAA-MM-DD)", example = "2027-01-15")
            @NotNull @Future(message = "debe ser una fecha futura") LocalDate fechaEvento,
            @Schema(example = "Necesitamos decoración temática", nullable = true) @Size(max = 300) String comentarios) {
    }

    @Schema(description = "Salón y días a reservar")
    public record ItemRequest(
            @Schema(example = "1") @NotNull Long productoId,
            @Schema(description = "Días (1 a 30)", example = "2") @NotNull @Min(1) @Max(30) Integer cantidad) {
    }

    @Schema(description = "Datos del pago simulado. Con transferencia no se piden datos de tarjeta")
    public record PagoRequest(
            @Schema(example = "credito", allowableValues = {"credito", "debito", "transferencia"})
            @NotBlank @Pattern(regexp = "(?i)credito|debito|transferencia", message = "método de pago inválido") String metodo,
            @Schema(example = "Fernandito Torres", nullable = true) @Size(max = 80) String titular,
            @Schema(description = "Aprobada: 4111 1111 1111 1111 · Rechazada: termina en 0000",
                    example = "4111 1111 1111 1111", nullable = true) @Size(max = 25) String numeroTarjeta,
            @Schema(description = "MM/AA", example = "12/30", nullable = true) @Size(max = 5) String vencimiento,
            @Schema(example = "123", nullable = true) @Size(max = 4) String cvv) {
    }

    /** El cliente envía QUÉ reserva y CÓMO paga. Precios, total y resultado los decide el servidor. */
    @Schema(description = "Reserva: cliente, salones y pago. El total lo calcula el servidor")
    public record OrdenRequest(
            @Valid @NotNull ClienteRequest cliente,
            @NotEmpty @Size(max = 20) List<@Valid ItemRequest> items,
            @Valid @NotNull PagoRequest pago) {
    }

    @Schema(description = "Nuevo estado de una orden (ADMIN)")
    public record EstadoRequest(
            @Schema(example = "cancelada", allowableValues = {"pagada", "rechazada", "cancelada"})
            @NotBlank @Pattern(regexp = "(?i)pagada|rechazada|cancelada", message = "estado inválido") String estado) {
    }

    // ===================== SALIDA =====================

    @Schema(description = "Cliente de la orden")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ClienteResponse(String nombre, String email, String telefono, LocalDate fechaEvento, String comentarios) {
    }

    @Schema(description = "Salón reservado (precio congelado al momento de pagar)")
    public record ItemResponse(
            @Schema(example = "1") Long productoId,
            @Schema(example = "Splash Rooftop") String nombre,
            @Schema(example = "450000") Integer precioUnitario,
            @Schema(example = "1") Integer cantidad,
            @Schema(example = "450000") Integer subtotal) {
        public static ItemResponse from(OrdenItem i) {
            return new ItemResponse(i.getProductoId(), i.getNombre(), i.getPrecioUnitario(), i.getCantidad(), i.subtotal());
        }
    }

    @Schema(description = "Orden de compra (reserva)")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record OrdenResponse(
            @Schema(example = "1") Long id,
            @Schema(example = "PF-LZ3K9A") String codigo,
            @Schema(example = "2") Long usuarioId,
            ClienteResponse cliente,
            List<ItemResponse> items,
            @Schema(description = "Total en CLP calculado por el servidor", example = "450000") Integer total,
            @Schema(example = "credito") String metodoPago,
            @Schema(example = "1111", nullable = true) String ultimos4,
            @Schema(example = "pagada", allowableValues = {"pagada", "rechazada", "cancelada"}) String estado,
            @Schema(nullable = true) String motivoRechazo,
            @Schema(example = "2026-12-08T19:30:00Z") Instant fecha) {
        public static OrdenResponse from(Orden o) {
            return new OrdenResponse(
                    o.getId(), o.getCodigo(), o.getUsuario().getId(),
                    new ClienteResponse(o.getClienteNombre(), o.getClienteEmail(), o.getClienteTelefono(),
                            o.getFechaEvento(), o.getComentarios()),
                    o.getItems().stream().map(ItemResponse::from).toList(),
                    o.getTotal(), o.getMetodoPago().enMinuscula(), o.getUltimos4(), o.getEstado().enMinuscula(),
                    o.getMotivoRechazo(), o.getFecha());
        }
    }
}
