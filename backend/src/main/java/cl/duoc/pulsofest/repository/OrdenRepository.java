package cl.duoc.pulsofest.repository;

import cl.duoc.pulsofest.entity.Orden;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Acceso a la tabla ordenes. */
public interface OrdenRepository extends JpaRepository<Orden, Long> {

    /** "Mis reservas": órdenes de un usuario, de la más reciente a la más antigua. */
    List<Orden> findByUsuario_IdOrderByFechaDesc(Long usuarioId);

    List<Orden> findAllByOrderByFechaDesc();

    boolean existsByUsuario_Id(Long usuarioId);

    boolean existsByCodigo(String codigo);
}
