package cl.duoc.pulsofest.config;

import cl.duoc.pulsofest.entity.Categoria;
import cl.duoc.pulsofest.entity.Producto;
import cl.duoc.pulsofest.entity.Rol;
import cl.duoc.pulsofest.entity.Usuario;
import cl.duoc.pulsofest.repository.CategoriaRepository;
import cl.duoc.pulsofest.repository.ProductoRepository;
import cl.duoc.pulsofest.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Carga los datos iniciales (los mismos que tenía db.json) SOLO si las tablas están vacías.
 * Así, al reiniciar el contenedor no se duplican ni se pisan los cambios hechos desde la app.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.admin-email}")
    private String adminEmail;
    @Value("${app.seed.admin-password}")
    private String adminPassword;
    @Value("${app.seed.user-email}")
    private String userEmail;
    @Value("${app.seed.user-password}")
    private String userPassword;

    @Override
    @Transactional
    public void run(String... args) {
        if (usuarioRepository.count() == 0) {
            crearUsuario("Administrador", adminEmail, adminPassword, Rol.ADMIN, "+56911111111");
            crearUsuario("Fernandito Torres", userEmail, userPassword, Rol.USUARIO, "+56922222222");
            log.warn("Usuarios de prueba creados ({} / {}). Cambia sus contraseñas fuera de desarrollo.",
                    adminEmail, userEmail);
        }

        if (categoriaRepository.count() == 0) {
            categoriaRepository.save(new Categoria("Piscina de Verano",
                    "Salones con piscina, deck y ambiente tropical.", "#00B8D9", "bi-water"));
            categoriaRepository.save(new Categoria("Despedida de Soltero/a",
                    "Barra de tragos, photobooth y ambientación a medida.", "#FF2E6E", "bi-cup-straw"));
            categoriaRepository.save(new Categoria("Cumpleaños",
                    "Loft y terrazas coloridas para tu día especial.", "#FFC93C", "bi-balloon-heart"));
            categoriaRepository.save(new Categoria("Graduación",
                    "Salones elegantes para cerrar un ciclo con estilo.", "#6C2BD9", "bi-mortarboard"));
            categoriaRepository.save(new Categoria("Fiesta Electrónica",
                    "Sonido profesional, láseres y DJ para los eventos más intensos.", "#150826", "bi-soundwave"));
        }

        if (productoRepository.count() == 0) {
            Categoria piscina = buscarCategoria("Piscina de Verano");
            Categoria despedida = buscarCategoria("Despedida de Soltero/a");
            Categoria cumple = buscarCategoria("Cumpleaños");
            Categoria grad = buscarCategoria("Graduación");
            Categoria electro = buscarCategoria("Fiesta Electrónica");

            crearSalon("Splash Rooftop", piscina,
                    "Salón con piscina climatizada, deck y zona de camastros. Ideal para fiestas de verano.",
                    450000, null, 60, "splash1", true);
            crearSalon("Blue Lagoon Pool Club", piscina,
                    "Piscina infinita con vista panorámica, barra tropical y música en vivo.",
                    620000, 540000, 90, "lagoon2", false);
            crearSalon("Noche de Solteras VIP", despedida,
                    "Salón temático con barra de cócteles, photobooth y ambientación rosa neón.",
                    380000, null, 40, "despe1", true);
            crearSalon("Last Ride Boys Lounge", despedida,
                    "Espacio lounge con zona de juegos, pantalla gigante y barra de tragos.",
                    400000, 349000, 35, "despe2", false);
            crearSalon("Candy Birthday Loft", cumple,
                    "Loft colorido con mesa de dulces, globos gigantes y zona de fotos.",
                    280000, null, 50, "cumple1", false);
            crearSalon("Sunset Terrace Party", cumple,
                    "Terraza al aire libre con decoración pastel y luces cálidas.",
                    310000, 269000, 70, "cumple2", false);
            crearSalon("Toga Grad Hall", grad,
                    "Salón elegante con escenario, pantalla LED y servicio de catering.",
                    520000, null, 120, "grad1", false);
            crearSalon("Future Grads Sky Bar", grad,
                    "Sky bar con vista a la ciudad, ideal para celebrar el cierre de ciclo.",
                    560000, null, 100, "grad2", false);
            crearSalon("Neon Bass Warehouse", electro,
                    "Galpón industrial con sistema de sonido Funktion-One, láseres y VJ en vivo.",
                    700000, null, 250, "electro1", true);
            crearSalon("Underground Techno Club", electro,
                    "Club subterráneo con cabina profesional, humo bajo y luces estroboscópicas.",
                    650000, 590000, 200, "electro2", false);
        }
    }

    private void crearUsuario(String nombre, String email, String password, Rol rol, String telefono) {
        Usuario u = new Usuario();
        u.setNombre(nombre);
        u.setEmail(Usuario.normalizarEmail(email));
        u.setPassword(passwordEncoder.encode(password)); // hash BCrypt
        u.setRol(rol);
        u.setTelefono(telefono);
        usuarioRepository.save(u);
    }

    private Categoria buscarCategoria(String nombre) {
        return categoriaRepository.findAllByOrderByIdAsc().stream()
                .filter(c -> c.getNombre().equals(nombre))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Falta la categoría " + nombre));
    }

    private void crearSalon(String nombre, Categoria categoria, String descripcion, int precio, Integer precioOferta,
                            int capacidad, String semillaImagen, boolean destacado) {
        Producto p = new Producto();
        p.setNombre(nombre);
        p.setCategoria(categoria);
        p.setDescripcion(descripcion);
        p.setPrecio(precio);
        p.setPrecioOferta(precioOferta);
        p.setCapacidad(capacidad);
        p.setImagen("https://picsum.photos/seed/" + semillaImagen + "/600/400");
        p.setDestacado(destacado);
        productoRepository.save(p);
    }
}
