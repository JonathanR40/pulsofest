package cl.duoc.pulsofest.config;

import cl.duoc.pulsofest.exception.ErrorResponse;
import io.swagger.v3.core.converter.ModelConverters;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.tags.Tag;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Configuración de Swagger / OpenAPI (http://localhost:8080/swagger-ui.html).
 * - Define el esquema de seguridad JWT (botón "Authorize" en la UI).
 * - Por defecto TODOS los endpoints requieren token; los públicos lo anulan con @SecurityRequirements.
 */
@Configuration
public class OpenApiConfig {

    public static final String BEARER = "bearerAuth";

    @Bean
    public OpenAPI pulsofestOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("PulsoFest API")
                        .version("3.0.0")
                        .description("""
                                API REST de PulsoFest (arriendo de salones de eventos): autenticación JWT \
                                con renovación, salones, categorías, reservas con pago simulado y usuarios.

                                **Cómo probar endpoints protegidos**
                                1. Ejecuta `POST /api/auth/login`.
                                2. Copia el `accessToken` de la respuesta.
                                3. Presiona **Authorize** 🔒 y pega solo el token (sin la palabra `Bearer`).

                                Usuarios de prueba (solo desarrollo): `admin@pulsofest.com / admin123` (ADMIN) \
                                y `usuario@pulsofest.com / usuario123` (USUARIO).

                                Tarjetas de prueba: `4111 1111 1111 1111` (aprobada) y \
                                `4000 0000 0010 0000` (rechazada por el banco).
                                """))
                .tags(List.of(
                        new Tag().name("Auth").description("Login, registro, renovación de token y usuario actual"),
                        new Tag().name("Salones").description("Salones de eventos. Lectura pública, escritura ADMIN"),
                        new Tag().name("Categorías").description("Tipos de evento. Lectura pública, escritura ADMIN"),
                        new Tag().name("Órdenes").description("Reservas con pago simulado"),
                        new Tag().name("Usuarios").description("Mantenedor de usuarios (solo ADMIN)")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER))
                .components(new Components().addSecuritySchemes(BEARER, new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                        .description("Pega el accessToken obtenido en /api/auth/login (sin 'Bearer ')")));
    }

    /**
     * Completa la documentación automáticamente:
     * - Agrega la respuesta 401 a todo endpoint protegido.
     * - Asigna el esquema ErrorResponse a toda respuesta 4xx/5xx que no tenga cuerpo documentado.
     */
    @Bean
    @SuppressWarnings({"rawtypes", "unchecked"})
    public OpenApiCustomizer errorResponsesCustomizer() {
        return openApi -> {
            ModelConverters.getInstance().read(ErrorResponse.class)
                    .forEach((name, schema) -> openApi.getComponents().addSchemas(name, schema));

            Content errorContent = new Content().addMediaType("application/json",
                    new MediaType().schema(new Schema().$ref("#/components/schemas/ErrorResponse")));

            if (openApi.getPaths() == null) return;
            openApi.getPaths().values().forEach(path -> path.readOperations().forEach(op -> {
                // security == null => hereda el requisito global (JWT); lista vacía => endpoint público
                if (op.getSecurity() == null && !op.getResponses().containsKey("401")) {
                    op.getResponses().addApiResponse("401",
                            new ApiResponse().description("No autenticado: falta el token, es inválido o expiró"));
                }
                op.getResponses().forEach((code, response) -> {
                    if ((code.startsWith("4") || code.startsWith("5")) && response.getContent() == null) {
                        response.setContent(errorContent);
                    }
                });
            }));
        };
    }
}
