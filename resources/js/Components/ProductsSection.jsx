import { Link } from '@inertiajs/react';

function CatalogueEntry({ href, title, description, count, action, featured = false }) {
    return (
        <Link
            href={href}
            className={`group flex min-h-64 flex-col rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.04] focus:outline-none focus:ring-2 focus:ring-alsa-red sm:p-7 ${featured
                ? 'border-alsa-red/35 bg-gradient-to-br from-[#1b1113] via-[#11131a] to-[#0d1017] hover:border-alsa-red/70'
                : 'border-white/10 bg-[#10131a] hover:border-white/25'
                }`}
        >
            <div className="flex items-start justify-between gap-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-gray-500">
                    {featured ? 'Marque représentée' : 'Catalogue de marque'}
                </span>
                <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs font-semibold tabular-nums text-gray-300">
                    {count} références
                </span>
            </div>

            <div className="mt-9">
                <h3 className="text-xl font-black italic uppercase tracking-tight text-white sm:text-2xl">
                    {title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-400">
                    {description}
                </p>
            </div>

            <span className="mt-auto flex items-center gap-2 border-t border-white/10 pt-6 text-[11px] font-black uppercase tracking-[0.16em] text-gray-300 transition-colors group-hover:text-white">
                {action}
                <span aria-hidden="true" className="text-alsa-red transition-transform group-hover:translate-x-1">→</span>
            </span>
        </Link>
    );
}

export default function ProductsSection({ brands = {}, brandCounts = {}, totalProductCount = 0 }) {
    return (
        <section
            id="products"
            className="relative scroll-mt-28 overflow-hidden border-t border-white/5 bg-alsa-dark px-4 py-24 sm:px-6 sm:py-32 lg:px-12"
        >
            <div className="pointer-events-none absolute -right-64 top-1/4 h-[600px] w-[600px] rounded-full bg-alsa-red/5 blur-[140px]" />
            <div className="pointer-events-none absolute -left-64 bottom-0 h-[500px] w-[500px] rounded-full bg-alsa-blue/5 blur-[140px]" />

            <div className="relative mx-auto max-w-7xl">
                <div className="max-w-3xl">
                    <p className="mb-5 inline-flex items-center gap-3 text-[10px] font-black tracking-[0.3em] text-alsa-blue">
                        <span className="h-px w-8 bg-alsa-red" />
                        CATALOGUE AUTOMOBILE
                    </p>
                    <h2 className="text-4xl font-black italic uppercase leading-none tracking-tight text-white sm:text-6xl">
                        NOS PRODUITS
                    </h2>
                    <p className="mt-6 max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
                        Découvrez notre catalogue de pièces automobiles.<br className="hidden sm:block" />
                        Une sélection de références professionnelles distribuées par ALSA AUTO.
                    </p>
                </div>

                <div className="mb-6 mt-14 flex items-end justify-between gap-4 border-b border-white/10 pb-4 sm:mb-8 sm:mt-20">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gray-500">Nos partenaires</p>
                        <h3 className="mt-2 text-lg font-black italic uppercase tracking-wide text-white sm:text-xl">
                            Explorer nos marques
                        </h3>
                    </div>
                    <span className="hidden text-xs tabular-nums text-gray-500 sm:block">
                        {totalProductCount} références disponibles
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
                    {Object.entries(brands).map(([slug, brand]) => (
                        <CatalogueEntry
                            key={slug}
                            href={`/catalogue/${slug}`}
                            title={brand.name}
                            description={brand.description}
                            count={brandCounts[slug] ?? 0}
                            action="Explorer le catalogue"
                            featured={brand.isRepresentative && slug === 'omtecht'}
                        />
                    ))}
                </div>

                <div className="mt-5">
                    <CatalogueEntry
                        href="/catalogue"
                        title="Toutes les marques"
                        description="Parcourez l’ensemble des références actives du catalogue ALSA AUTO."
                        count={totalProductCount}
                        action="Voir le catalogue complet"
                    />
                </div>
            </div>
        </section>
    );
}
