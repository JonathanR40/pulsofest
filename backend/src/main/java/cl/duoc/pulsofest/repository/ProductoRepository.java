package cl.duoc.pulsofest.repository;

import cl.duoc.pulsofest.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Acceso a la tabla productos (salones). */
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findAllByOrderByIdAsc();

    /** Filtro por categoría: GET /api/productos?categoriaId=3 */
    List<Producto> findByCategoria_IdOrderByIdAsc(Long categoriaId);

    /** Regla de negocio: no se puede borrar una categoría que tiene salones. */
    boolean existsByCategoria_Id(Long categoriaId);

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdNot(String nombre, Long id);
}
