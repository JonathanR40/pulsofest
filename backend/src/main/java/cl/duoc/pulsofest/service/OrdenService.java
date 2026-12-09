package cl.duoc.pulsofest.service;

import cl.duoc.pulsofest.dto.OrdenDtos.EstadoRequest;
import cl.duoc.pulsofest.dto.OrdenDtos.ItemRequest;
import cl.duoc.pulsofest.dto.OrdenDtos.OrdenRequest;
import cl.duoc.pulsofest.dto.OrdenDtos.OrdenResponse;
import cl.duoc.pulsofest.entity.*;
import cl.duoc.pulsofest.exception.ApiException;
import cl.duoc.pulsofest.repository.OrdenRepository;
import cl.duoc.pulsofest.repository.ProductoRepository;
import cl.duoc.pulsofest.repository.UsuarioRepository;
import cl.duoc.pulsofest.security.AuthUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** Reservas: crear (con pago simulado), consultar, cambiar estado y eliminar. */
@Service
@RequiredArgsConstructor
@Transactional
public class OrdenService {

    private static final int MAX_DIAS = 30;
    private static final String LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom AZAR = new SecureRandom();

    private final OrdenRepository ordenRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final PagoService pagoService;

    /**
     * Crea la reserva en UNA transacción:
     *   1. calcula el total con los precios de la BD (el navegador no decide precios)
     *   2. procesa el pago simulado
     *   3. guarda la orden "pagada" o "rechazada" (los rechazos también quedan registrados)
     */
    public OrdenResponse create(AuthUser yo, OrdenRequest req) {
        Usuario usuario = usuarioRepository.findById(yo.id())
                .orElseThrow(() -> ApiException.unauthorized("El usuario no existe"));
        if (usuario.esAdmin()) {
            throw ApiException.forbidden("Las reservas son solo para cuentas de usuario");
        }

        // Si un salón viene repetido, se suman sus días. TreeMap = orden por id (resultado estable)
        Map<Long, Integer> dias = new TreeMap<>();
        for (ItemRequest item : req.items()) {
            dias.merge(item.productoId(), item.cantidad(), Integer::sum);
        }

        Orden orden = new Orden();
        orden.setUsuario(usuario);
        int total = 0;
        for (Map.Entry<Long, Integer> entrada : dias.entrySet()) {
            int cantidad = entrada.getValue();
            if (cantidad > MAX_DIAS) {
                throw ApiException.badRequest("Máximo " + MAX_DIAS + " días por salón");
            }
            Producto producto = productoRepository.findById(entrada.getKey())
                    .orElseThrow(() -> ApiException.notFound("El salón " + entrada.getKey() + " no existe"));
            OrdenItem item = new OrdenItem();
            item.setProductoId(producto.getId());
            item.setNombre(producto.getNombre());
            item.setPrecioUnitario(producto.precioFinal()); // precio de oferta si existe
            item.setCantidad(cantidad);
            orden.agregarItem(item);
            total = Math.addExact(total, Math.multiplyExact(producto.precioFinal(), cantidad));
        }

        PagoService.Resultado pago = pagoService.procesar(req.pago(), total);

        orden.setCodigo(generarCodigo());
        orden.setClienteNombre(req.cliente().nombre().trim());
        orden.setClienteEmail(Usuario.normalizarEmail(req.cliente().email()));
        orden.setClienteTelefono(req.cliente().telefono().trim());
        orden.setFechaEvento(req.cliente().fechaEvento());
        orden.setComentarios(AuthService.vacioANull(req.cliente().comentarios()));
        orden.setTotal(total);
        orden.setMetodoPago(MetodoPago.desde(req.pago().metodo()));
        orden.setUltimos4(pago.ultimos4()); // nunca la tarjeta completa ni el CVV
        orden.setEstado(pago.aprobado() ? EstadoOrden.PAGADA : EstadoOrden.RECHAZADA);
        orden.setMotivoRechazo(pago.motivo());
        return OrdenResponse.from(ordenRepository.save(orden));
    }

    @Transactional(readOnly = true)
    public List<OrdenResponse> mias(AuthUser yo) {
        return ordenRepository.findByUsuario_IdOrderByFechaDesc(yo.id()).stream().map(OrdenResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<OrdenResponse> findAll() {
        return ordenRepository.findAllByOrderByFechaDesc().stream().map(OrdenResponse::from).toList();
    }

    /** Un usuario solo puede ver SUS órdenes; el admin puede ver todas. */
    @Transactional(readOnly = true)
    public OrdenResponse findById(Long id, AuthUser yo) {
        Orden orden = get(id);
        boolean esAdmin = Rol.ADMIN.name().equals(yo.rol());
        if (!esAdmin && !orden.getUsuario().getId().equals(yo.id())) {
            throw ApiException.notFound("Orden no encontrada"); // 404 y no 403: no revela que existe
        }
        return OrdenResponse.from(orden);
    }

    public OrdenResponse cambiarEstado(Long id, EstadoRequest req) {
        Orden orden = get(id);
        orden.setEstado(EstadoOrden.desde(req.estado()));
        return OrdenResponse.from(orden);
    }

    public void delete(Long id) {
        ordenRepository.delete(get(id));
    }

    /** Código corto y legible, ej: PF-7KQ2MX (sin letras confusas como O/0 o I/1). */
    private String generarCodigo() {
        String codigo;
        do {
            StringBuilder sb = new StringBuilder("PF-");
            for (int i = 0; i < 6; i++) {
                sb.append(LETRAS.charAt(AZAR.nextInt(LETRAS.length())));
            }
            codigo = sb.toString();
        } while (ordenRepository.existsByCodigo(codigo));
        return codigo;
    }

    private Orden get(Long id) {
        return ordenRepository.findById(id).orElseThrow(() -> ApiException.notFound("Orden no encontrada"));
    }
}
