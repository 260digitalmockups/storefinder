import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80 backdrop-blur">
        <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg tracking-tight text-emerald-700 dark:text-emerald-400">
            StoreFinder
          </Link>
          <div className="flex items-center gap-6 text-sm font-medium">
            <Link href="/scout" className="hover:text-emerald-600 transition-colors">
              Scout Engine
            </Link>
            <Link href="/marca" className="hover:text-emerald-600 transition-colors">
              Manual de Marca
            </Link>
          </div>
          <Link
            href="/scout"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            Abrir Scout
          </Link>
        </nav>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-24 text-center space-y-6">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          USA Farmers Markets Lead Intelligence
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
          Encuentra negocios locales sin sitio web en Farmers Markets de EE. UU.
        </h1>
        <p className="max-w-2xl mx-auto text-lg text-slate-600 dark:text-slate-300">
          Conecta con la API oficial del USDA Local Food Portal, extrae listados de vendedores en ManageMyMarket y
          Marketspread, y exporta leads filtrados por presencia web y redes sociales.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/scout"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm transition-colors"
          >
            Comenzar Prospección
          </Link>
          <Link
            href="/marca"
            className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          >
            Ver Manual de Marca
          </Link>
        </div>
      </section>
    </main>
  );
}
