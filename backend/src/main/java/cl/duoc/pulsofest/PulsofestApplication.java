package cl.duoc.pulsofest;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

/**
 * Punto de entrada del backend de PulsoFest.
 * Se excluye el usuario "user" con contraseña autogenerada que Spring Security
 * crea por defecto: aquí los usuarios viven en MySQL y se autentican con JWT.
 */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class PulsofestApplication {

    public static void main(String[] args) {
        SpringApplication.run(PulsofestApplication.class, args);
    }
}
