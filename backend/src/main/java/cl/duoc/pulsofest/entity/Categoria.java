package cl.duoc.pulsofest.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Tabla "categorias": temáticas de los salones (Piscina, Cumpleaños, Electrónica...). */
@Entity
@Table(name = "categorias")
@Getter
@Setter
@NoArgsConstructor
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String nombre;

    @Column(nullable = false, length = 150)
    private String descripcion;

    /** Color de la etiqueta en formato #RRGGBB. */
    @Column(nullable = false, length = 7)
    private String color;

    /** Clase de Bootstrap Icons, ej: "bi-water". */
    @Column(nullable = false, length = 40)
    private String icono;

    public Categoria(String nombre, String descripcion, String color, String icono) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.color = color;
        this.icono = icono;
    }
}
