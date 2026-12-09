package cl.duoc.pulsofest.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Tabla "productos": los SALONES que se reservan por día de evento. */
@Entity
@Table(name = "productos")
@Getter
@Setter
@NoArgsConstructor
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String nombre;

    /** Relación: muchos salones pertenecen a UNA categoría (clave foránea categoria_id). */
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @Column(nullable = false, length = 250)
    private String descripcion;

    /** Precio normal por día, en pesos chilenos (sin decimales). */
    @Column(nullable = false)
    private Integer precio;

    /** Precio rebajado. null = sin oferta. */
    private Integer precioOferta;

    /** Capacidad máxima de personas. */
    @Column(nullable = false)
    private Integer capacidad;

    @Column(length = 500)
    private String imagen;

    @Column(nullable = false)
    private boolean destacado = false;

    /** ¿La oferta es válida? (existe y es menor al precio normal) */
    public boolean tieneOferta() {
        return precioOferta != null && precioOferta > 0 && precioOferta < precio;
    }

    /** Precio que realmente se cobra: el de oferta si existe; si no, el normal. */
    public int precioFinal() {
        return tieneOferta() ? precioOferta : precio;
    }
}
