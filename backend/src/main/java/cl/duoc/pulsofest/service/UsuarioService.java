package cl.duoc.pulsofest.service;

import cl.duoc.pulsofest.dto.UsuarioDtos.UsuarioRequest;
import cl.duoc.pulsofest.dto.UsuarioDtos.UsuarioResponse;
import cl.duoc.pulsofest.entity.Rol;
import cl.duoc.pulsofest.entity.Usuario;
import cl.duoc.pulsofest.exception.ApiException;
import cl.duoc.pulsofest.repository.OrdenRepository;
import cl.duoc.pulsofest.repository.UsuarioRepository;
import cl.duoc.pulsofest.security.AuthUser;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Mantenedor de usuarios (solo ADMIN). Las contraseñas se guardan con hash BCrypt. */
@Service
@RequiredArgsConstructor
@Transactional
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final OrdenRepository ordenRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UsuarioResponse> findAll() {
        return usuarioRepository.findAll(Sort.by("id")).stream().map(UsuarioResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse findById(Long id) {
        return UsuarioResponse.from(get(id));
    }

    public UsuarioResponse create(UsuarioRequest req) {
        if (req.password() == null || req.password().isBlank()) {
            throw ApiException.badRequest("La contraseña es obligatoria");
        }
        String email = Usuario.normalizarEmail(req.email());
        if (usuarioRepository.existsByEmail(email)) {
            throw ApiException.conflict("Ya existe un usuario con ese correo.");
        }
        Usuario usuario = new Usuario();
        usuario.setNombre(req.nombre().trim());
        usuario.setEmail(email);
        usuario.setRol(Rol.desde(req.rol()));
        usuario.setTelefono(AuthService.vacioANull(req.telefono()));
        usuario.setPassword(passwordEncoder.encode(req.password()));
        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    /** Si password viene null o vacío, se mantiene la contraseña actual. */
    public UsuarioResponse update(Long id, UsuarioRequest req, AuthUser yo) {
        Usuario usuario = get(id);
        String email = Usuario.normalizarEmail(req.email());
        if (usuarioRepository.existsByEmailAndIdNot(email, id)) {
            throw ApiException.conflict("Ya existe un usuario con ese correo.");
        }
        Rol nuevoRol = Rol.desde(req.rol());
        if (usuario.esAdmin() && nuevoRol != Rol.ADMIN) {
            if (usuario.getId().equals(yo.id())) {
                throw ApiException.badRequest("No puedes quitarte el rol de administrador a ti mismo");
            }
            asegurarQueNoEsElUltimoAdmin();
        }
        usuario.setNombre(req.nombre().trim());
        usuario.setEmail(email);
        usuario.setRol(nuevoRol);
        usuario.setTelefono(AuthService.vacioANull(req.telefono()));
        if (req.password() != null && !req.password().isBlank()) {
            usuario.setPassword(passwordEncoder.encode(req.password()));
        }
        return UsuarioResponse.from(usuario);
    }

    public void delete(Long id, AuthUser yo) {
        if (id.equals(yo.id())) {
            throw ApiException.badRequest("No puedes eliminar tu propia cuenta");
        }
        Usuario usuario = get(id);
        if (usuario.esAdmin()) {
            asegurarQueNoEsElUltimoAdmin();
        }
        if (ordenRepository.existsByUsuario_Id(id)) {
            throw ApiException.conflict("El usuario tiene reservas registradas; no se puede eliminar");
        }
        usuarioRepository.delete(usuario);
    }

    private void asegurarQueNoEsElUltimoAdmin() {
        if (usuarioRepository.countByRol(Rol.ADMIN) <= 1) {
            throw ApiException.badRequest("Debe existir al menos un administrador");
        }
    }

    private Usuario get(Long id) {
        return usuarioRepository.findById(id).orElseThrow(() -> ApiException.notFound("Usuario no encontrado"));
    }
}
