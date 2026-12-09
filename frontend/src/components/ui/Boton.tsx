// ===========================================================
// components/ui/Boton.tsx — Botón reutilizable con los estilos de PulsoFest
//
// Single Responsibility: solo dibuja un botón. No sabe QUÉ hace;
// eso lo decide el padre con la prop onClick (callback).
// Ejemplo: <Boton etiqueta="Guardar" icono="bi-check" onClick={guardar} />
// ===========================================================

// Variantes = los estilos de botón que ya existían en style.css
const CLASES = {
  principal: 'btn btn-agregar', // violeta, el más usado
  pulso: 'btn btn-pulso', // rosa redondeado
  secundario: 'btn btn-outline-secondary',
  peligro: 'btn btn-outline-danger',
} as const;

interface Props {
  etiqueta: string; // texto visible del botón
  onClick?: () => void; // opcional: los botones submit no lo necesitan
  variante?: keyof typeof CLASES; // 'principal' | 'pulso' | 'secundario' | 'peligro'
  icono?: string; // clase de Bootstrap Icons, ej: "bi-cart-plus"
  tipo?: 'button' | 'submit';
  deshabilitado?: boolean;
  bloque?: boolean; // true = ocupa todo el ancho
  pequeno?: boolean;
  cargando?: boolean; // muestra un spinner y bloquea el botón
}

export function Boton({
  etiqueta,
  onClick,
  variante = 'principal',
  icono,
  tipo = 'button',
  deshabilitado = false,
  bloque = false,
  pequeno = false,
  cargando = false,
}: Props) {
  // Se arman las clases según las props recibidas
  const clases = [CLASES[variante], bloque ? 'w-100' : 'w-auto px-4', pequeno ? 'btn-sm' : ''].join(' ').trim();

  return (
    <button type={tipo} className={clases} onClick={onClick} disabled={deshabilitado || cargando}>
      {/* Renderizado condicional: spinner mientras carga, si no el ícono */}
      {cargando ? (
        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      ) : (
        icono && <i className={`bi ${icono} me-1`} aria-hidden="true" />
      )}
      {etiqueta}
    </button>
  );
}
