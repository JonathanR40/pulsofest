package cl.duoc.pulsofest.repository;

import cl.duoc.pulsofest.entity.Rol;
import cl.duoc.pulsofest.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Acceso a la tabla usuarios. JpaRepository ya trae findAll, findById, save y delete;
 * Spring Data genera el SQL de los métodos de abajo a partir de su NOMBRE.
 */
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    long countByRol(Rol rol);
}
