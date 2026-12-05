import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="sf-hero">
      <span className="sf-badge">USA Farmers Markets Lead Intelligence</span>
      <h1 className="sf-h1">
        Encuentra negocios locales sin sitio web en Farmers Markets de EE. UU.
      </h1>
      <p className="sf-lead">
        Conecta con la API oficial del USDA Local Food Portal, extrae listados de vendedores en ManageMyMarket y
        Marketspread, y exporta leads filtrados por presencia web y redes sociales.
      </p>
      <div className="sf-actions">
        <Link href="/scout" className="sf-btn sf-btn-primary">
          Comenzar Prospección
        </Link>
        <Link href="/marca" className="sf-btn sf-btn-secondary">
          Ver Manual de Marca
        </Link>
      </div>
    </section>
  );
}
