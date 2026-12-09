package cl.duoc.pulsofest.service;

import cl.duoc.pulsofest.dto.CatalogoDtos.CategoriaRequest;
import cl.duoc.pulsofest.dto.CatalogoDtos.CategoriaResponse;
import cl.duoc.pulsofest.entity.Categoria;
import cl.duoc.pulsofest.exception.ApiException;
import cl.duoc.pulsofest.repository.CategoriaRepository;
import cl.duoc.pulsofest.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** CRUD de categorías (temáticas) con sus reglas de negocio. */
@Service
@RequiredArgsConstructor
@Transactional
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    @Transactional(readOnly = true)
    public List<CategoriaResponse> findAll() {
        return categoriaRepository.findAllByOrderByIdAsc().stream().map(CategoriaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse findById(Long id) {
        return CategoriaResponse.from(get(id));
    }

    public CategoriaResponse create(CategoriaRequest req) {
        String nombre = req.nombre().trim();
        if (categoriaRepository.existsByNombreIgnoreCase(nombre)) {
            throw ApiException.conflict("Ya existe la categoría " + nombre);
        }
        Categoria categoria = new Categoria(nombre, req.descripcion().trim(), req.color().toUpperCase(), req.icono());
        return CategoriaResponse.from(categoriaRepository.save(categoria));
    }

    public CategoriaResponse update(Long id, CategoriaRequest req) {
        Categoria categoria = get(id);
        String nombre = req.nombre().trim();
        if (categoriaRepository.existsByNombreIgnoreCaseAndIdNot(nombre, id)) {
            throw ApiException.conflict("Ya existe la categoría " + nombre);
        }
        categoria.setNombre(nombre);
        categoria.setDescripcion(req.descripcion().trim());
        categoria.setColor(req.color().toUpperCase());
        categoria.setIcono(req.icono());
        return CategoriaResponse.from(categoria); // JPA guarda los cambios al terminar la transacción
    }

    public void delete(Long id) {
        Categoria categoria = get(id);
        // Regla de negocio: proteger la integridad de los datos
        if (productoRepository.existsByCategoria_Id(id)) {
            throw ApiException.conflict("No puedes eliminar \"" + categoria.getNombre()
                    + "\": tiene salones asociados. Muévelos a otra categoría primero.");
        }
        categoriaRepository.delete(categoria);
    }

    private Categoria get(Long id) {
        return categoriaRepository.findById(id).orElseThrow(() -> ApiException.notFound("Categoría no encontrada"));
    }
}
