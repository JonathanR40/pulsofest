package cl.duoc.pulsofest.service;

import cl.duoc.pulsofest.dto.CatalogoDtos.ProductoPatchRequest;
import cl.duoc.pulsofest.dto.CatalogoDtos.ProductoRequest;
import cl.duoc.pulsofest.dto.CatalogoDtos.ProductoResponse;
import cl.duoc.pulsofest.entity.Categoria;
import cl.duoc.pulsofest.entity.Producto;
import cl.duoc.pulsofest.exception.ApiException;
import cl.duoc.pulsofest.repository.CategoriaRepository;
import cl.duoc.pulsofest.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** CRUD de salones (productos) con sus validaciones de negocio. */
@Service
@RequiredArgsConstructor
@Transactional
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    /** categoriaId opcional: si viene, filtra por categoría. */
    @Transactional(readOnly = true)
    public List<ProductoResponse> findAll(Long categoriaId) {
        List<Producto> productos = categoriaId == null
                ? productoRepository.findAllByOrderByIdAsc()
                : productoRepository.findByCategoria_IdOrderByIdAsc(categoriaId);
        return productos.stream().map(ProductoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse findById(Long id) {
        return ProductoResponse.from(get(id));
    }

    public ProductoResponse create(ProductoRequest req) {
        if (productoRepository.existsByNombreIgnoreCase(req.nombre().trim())) {
            throw ApiException.conflict("Ya existe un salón llamado " + req.nombre().trim());
        }
        Producto producto = new Producto();
        aplicar(producto, req);
        return ProductoResponse.from(productoRepository.save(producto));
    }

    /** PUT: reemplaza todos los datos del salón. */
    public ProductoResponse update(Long id, ProductoRequest req) {
        Producto producto = get(id);
        if (productoRepository.existsByNombreIgnoreCaseAndIdNot(req.nombre().trim(), id)) {
            throw ApiException.conflict("Ya existe un salón llamado " + req.nombre().trim());
        }
        aplicar(producto, req);
        return ProductoResponse.from(producto);
    }

    /** PATCH: cambia solo los campos enviados (los null se ignoran). precioOferta = 0 quita la oferta. */
    public ProductoResponse patch(Long id, ProductoPatchRequest req) {
        Producto p = get(id);
        if (req.nombre() != null && !req.nombre().isBlank()) {
            if (productoRepository.existsByNombreIgnoreCaseAndIdNot(req.nombre().trim(), id)) {
                throw ApiException.conflict("Ya existe un salón llamado " + req.nombre().trim());
            }
            p.setNombre(req.nombre().trim());
        }
        if (req.categoriaId() != null) p.setCategoria(categoria(req.categoriaId()));
        if (req.descripcion() != null && !req.descripcion().isBlank()) p.setDescripcion(req.descripcion().trim());
        if (req.precio() != null) p.setPrecio(req.precio());
        if (req.precioOferta() != null) p.setPrecioOferta(req.precioOferta() == 0 ? null : req.precioOferta());
        if (req.capacidad() != null) p.setCapacidad(req.capacidad());
        if (req.imagen() != null) p.setImagen(AuthService.vacioANull(req.imagen()));
        if (req.destacado() != null) p.setDestacado(req.destacado());
        validarOferta(p.getPrecio(), p.getPrecioOferta());
        return ProductoResponse.from(p);
    }

    /** Se puede eliminar aunque tenga reservas: las órdenes guardan una copia del nombre y precio. */
    public void delete(Long id) {
        productoRepository.delete(get(id));
    }

    private void aplicar(Producto p, ProductoRequest req) {
        validarOferta(req.precio(), req.precioOferta());
        p.setNombre(req.nombre().trim());
        p.setCategoria(categoria(req.categoriaId()));
        p.setDescripcion(req.descripcion().trim());
        p.setPrecio(req.precio());
        p.setPrecioOferta(req.precioOferta());
        p.setCapacidad(req.capacidad());
        p.setImagen(AuthService.vacioANull(req.imagen()));
        p.setDestacado(Boolean.TRUE.equals(req.destacado()));
    }

    /** Regla de negocio: la oferta es opcional, pero si existe debe ser menor al precio normal. */
    private void validarOferta(Integer precio, Integer oferta) {
        if (oferta != null && oferta >= precio) {
            throw ApiException.badRequest("La oferta debe ser menor al precio normal");
        }
    }

    private Categoria categoria(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> ApiException.badRequest("La categoría seleccionada no existe"));
    }

    private Producto get(Long id) {
        return productoRepository.findById(id).orElseThrow(() -> ApiException.notFound("Salón no encontrado"));
    }
}
