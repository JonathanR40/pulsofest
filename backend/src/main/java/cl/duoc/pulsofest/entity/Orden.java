package cl.duoc.pulsofest.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Tabla "ordenes": cada intento de pago queda registrado (pagado o rechazado).
 * Se llama "ordenes" y no "order" porque ORDER es palabra reservada en SQL.
 */
@Entity
@Table(name = "ordenes")
@Getter
@Setter
@NoArgsConstructor
public class Orden {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Código legible para el cliente, ej: PF-LZ3K9A */
    @Column(nullable = false, unique = true, length = 20)
    private String codigo;

    /** Relación: muchas órdenes pertenecen a UN usuario (clave foránea usuario_id). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    // ---------- Datos del cliente y del evento (los escribe en el checkout) ----------
    @Column(nullable = false, length = 80)
    private String clienteNombre;

    @Column(nullable = false, length = 120)
    private String clienteEmail;

    @Column(nullable = false, length = 20)
    private String clienteTelefono;

    @Column(nullable = false)
    private LocalDate fechaEvento;

    @Column(length = 300)
    private String comentarios;

    // ---------- Pago ----------
    /** Total en CLP. Lo calcula SIEMPRE el servidor con los precios de la base de datos. */
    @Column(nullable = false)
    private Integer total;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MetodoPago metodoPago;

    /** Solo los últimos 4 dígitos de la tarjeta (nunca la tarjeta completa ni el CVV). */
    @Column(length = 4)
    private String ultimos4;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoOrden estado;

    @Column(length = 200)
    private String motivoRechazo;

    @Column(nullable = false, updatable = false)
    private Instant fecha = Instant.now();

    /** Relación: una orden tiene muchos ítems. Se guardan y borran junto con la orden. */
    @OneToMany(mappedBy = "orden", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrdenItem> items = new ArrayList<>();

    public void agregarItem(OrdenItem item) {
        item.setOrden(this);
        items.add(item);
    }
}
