// ===========================================================
// components/productos/Buscador.tsx — Campo de búsqueda (input controlado)
// El texto vive en el estado del PADRE: value + onCambiar
// ===========================================================

interface Props {
  valor: string;
  onCambiar: (texto: string) => void;
  placeholder?: string;
}

export function Buscador({ valor, onCambiar, placeholder = 'Buscar salón...' }: Props) {
  return (
    <div className="input-group">
      <span className="input-group-text bg-white">
        <i className="bi bi-search" aria-hidden="true" />
      </span>
      <input
        type="search"
        className="form-control"
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}
