// ===========================================================
// components/ui/StatCard.tsx — Tarjeta de estadística del panel admin
// Ej: <StatCard titulo="Salones activos" valor={10} icono="bi-shop" fondo="rosa" />
// ===========================================================

interface Props {
  titulo: string;
  valor: string | number;
  icono: string;
  fondo: 'rosa' | 'violeta' | 'cian' | 'amarillo'; // degradados definidos en style.css
}

export function StatCard({ titulo, valor, icono, fondo }: Props) {
  return (
    <div className={`stat-card bg-grad-${fondo}`}>
      <p>
        <i className={`bi ${icono} me-1`} aria-hidden="true" />
        {titulo}
      </p>
      <h3>{valor}</h3>
    </div>
  );
}
