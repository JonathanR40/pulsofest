package cl.duoc.pulsofest.service;

import cl.duoc.pulsofest.dto.AuthDtos.AuthResponse;
import cl.duoc.pulsofest.dto.AuthDtos.LoginRequest;
import cl.duoc.pulsofest.dto.AuthDtos.RefreshRequest;
import cl.duoc.pulsofest.dto.AuthDtos.RegisterRequest;
import cl.duoc.pulsofest.dto.UsuarioDtos.UsuarioResponse;
import cl.duoc.pulsofest.entity.Rol;
import cl.duoc.pulsofest.entity.Usuario;
import cl.duoc.pulsofest.exception.ApiException;
import cl.duoc.pulsofest.repository.UsuarioRepository;
import cl.duoc.pulsofest.security.AuthUser;
import cl.duoc.pulsofest.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/** Login, registro, renovación de tokens y "quién soy". */
@Service
public class AuthService {

    /** Mismo mensaje para "correo no existe" y "clave incorrecta": no revela qué correos están registrados. */
    public static final String MENSAJE_CREDENCIALES = "Correo o contraseña incorrectos.";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    /** Hash de relleno: si el correo no existe igual se compara un hash, así la respuesta tarda lo mismo. */
    private final String hashRelleno;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.hashRelleno = passwordEncoder.encode("clave-de-relleno-no-usar");
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        Optional<Usuario> usuario = usuarioRepository.findByEmail(Usuario.normalizarEmail(req.email()));
        // BCrypt compara la clave escrita con el hash guardado (nunca se "descifra" el hash)
        boolean coincide = passwordEncoder.matches(req.password(), usuario.map(Usuario::getPassword).orElse(hashRelleno));
        if (usuario.isEmpty() || !coincide) {
            throw ApiException.unauthorized(MENSAJE_CREDENCIALES);
        }
        return respuestaCon(usuario.get());
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = Usuario.normalizarEmail(req.email());
        if (usuarioRepository.existsByEmail(email)) {
            throw ApiException.conflict("Ya existe una cuenta con ese correo.");
        }
        Usuario usuario = new Usuario();
        usuario.setNombre(req.nombre().trim());
        usuario.setEmail(email);
        usuario.setPassword(passwordEncoder.encode(req.password())); // hash BCrypt
        usuario.setRol(Rol.USUARIO); // el registro público nunca crea administradores
        usuario.setTelefono(vacioANull(req.telefono()));
        usuarioRepository.save(usuario);
        return respuestaCon(usuario);
    }

    /**
     * Renovación: recibe el token de RENOVACIÓN y entrega un par de tokens nuevo.
     * Se vuelve a leer el usuario desde la BD: si fue eliminado, la renovación falla.
     */
    @Transactional(readOnly = true)
    public AuthResponse refresh(RefreshRequest req) {
        Usuario usuario = jwtService.leerUsuarioId(req.refreshToken(), JwtService.TIPO_RENOVACION)
                .flatMap(usuarioRepository::findById)
                .orElseThrow(() -> ApiException.unauthorized("La sesión expiró. Inicia sesión nuevamente."));
        return respuestaCon(usuario);
    }

    @Transactional(readOnly = true)
    public UsuarioResponse me(AuthUser yo) {
        return usuarioRepository.findById(yo.id())
                .map(UsuarioResponse::from)
                .orElseThrow(() -> ApiException.unauthorized("El usuario no existe"));
    }

    private AuthResponse respuestaCon(Usuario usuario) {
        return new AuthResponse(
                jwtService.generarAcceso(usuario),
                jwtService.generarRenovacion(usuario),
                jwtService.segundosAcceso(),
                UsuarioResponse.from(usuario));
    }

    static String vacioANull(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
