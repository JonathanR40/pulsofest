package cl.duoc.pulsofest.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Tabla "orden_items": cada salón reservado dentro de una orden.
 * Guarda una COPIA del nombre y del precio al momento de pagar: si después el admin
 * cambia el precio o elimina el salón, el comprobante de la orden no cambia.
 */
@Entity
@Table(name = "orden_items")
@Getter
@Setter
@NoArgsConstructor
public class OrdenItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "orden_id")
    private Orden orden;

    /** Id del salón reservado (sin clave foránea, para poder eliminar salones con historial). */
    @Column(nullable = false)
    private Long productoId;

    @Column(nullable = false, length = 60)
    private String nombre;

    @Column(nullable = false)
    private Integer precioUnitario;

    /** Días reservados. */
    @Column(nullable = false)
    private Integer cantidad;

    public int subtotal() {
        return precioUnitario * cantidad;
    }
}
