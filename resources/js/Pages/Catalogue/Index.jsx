import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import Footer from '@/Components/Footer';
import Navbar from '@/Components/Navbar';

function ProductCard({ product }) {
    const isOmtecht = product.brand === 'omtecht';

    return (
        <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0e1118] transition-colors hover:border-white/25">
            <div className={`h-[3px] w-full ${isOmtecht ? 'bg-gradient-to-r from-alsa-red via-red-500 to-alsa-red' : 'bg-gradient-to-r from-alsa-blue via-blue-400 to-alsa-blue'}`} />
            <div className="flex items-center justify-between gap-2 border-b border-white/5 bg-[#121622] px-4 py-3">
                <span className="truncate text-xs font-black italic uppercase tracking-wider text-white">{product.brandName}</span>
                {product.category && <span className="max-w-[55%] truncate rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-gray-300">{product.category}</span>}
            </div>

            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-black/5 bg-gradient-to-b from-white to-slate-50 p-5">
                {product.image
                    ? <img src={product.image} alt={`${product.brandName} — ${product.name}`} loading="lazy" className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]" />
                    : <span className="text-center text-xs font-semibold uppercase tracking-wider text-slate-500">Image non disponible</span>}
            </div>

            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h2 className="line-clamp-3 text-sm font-bold leading-snug tracking-tight text-white sm:text-base">{product.name}</h2>
                {!isOmtecht && product.description && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-400">{product.description}</p>}
                {(product.part_number || (isOmtecht && (product.ref_gdb || product.ref_oem))) && (
                    <dl className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs text-gray-300">
                        {product.part_number && <div className="flex gap-1"><dt className="shrink-0 font-bold text-gray-500">{isOmtecht ? 'REF-OMTECHT' : 'Référence'} :</dt><dd className="break-all">{product.part_number}</dd></div>}
                        {isOmtecht && product.ref_gdb && <div className="flex gap-1"><dt className="shrink-0 font-bold text-gray-500">REF GDB :</dt><dd className="break-all">{product.ref_gdb}</dd></div>}
                        {isOmtecht && product.ref_oem && <div className="flex gap-1"><dt className="shrink-0 font-bold text-gray-500">REF OEM :</dt><dd className="break-all">{product.ref_oem}</dd></div>}
                    </dl>
                )}
                <Link
                    href={`/catalogue/produit/${product.slug}`}
                    className="mt-auto flex items-center justify-between border-t border-white/5 pt-4 text-[11px] font-bold uppercase tracking-wider text-gray-400 transition-colors hover:text-white focus:outline-none focus:text-white"
                >
                    Voir les détails <span aria-hidden="true" className="text-alsa-red">→</span>
                </Link>
            </div>
        </article>
    );
}

export default function CatalogueIndex({
    products,
    brands,
    brandCounts,
    totalProductCount,
    selectedBrand,
    selectedBrandInfo,
    selectedBrandCount,
    categories,
    filters,
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [categoryId, setCategoryId] = useState(filters.category_id || '');
    const action = selectedBrand ? `/catalogue/${selectedBrand}` : '/catalogue';
    const pageTitle = selectedBrandInfo?.name || 'Catalogue complet';

    const visit = (brand = selectedBrand, nextSearch = search, nextCategory = categoryId) => {
        const url = brand ? `/catalogue/${brand}` : '/catalogue';
        const query = {};
        if (nextSearch.trim()) query.search = nextSearch.trim();
        if (nextCategory) query.category_id = nextCategory;
        router.get(url, query, { preserveState: true, preserveScroll: true, replace: true });
    };

    const submitSearch = (event) => {
        event.preventDefault();
        visit();
    };

    return (
        <>
            <Head title={`${pageTitle} | Catalogue ALSA AUTO`} />
            <Navbar />
            <main className="min-h-screen bg-alsa-dark px-4 pb-20 pt-32 text-white sm:px-6 sm:pt-36 lg:px-12">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-10 border-b border-white/10 pb-8 sm:mb-14 sm:pb-10">
                        <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                            <Link href="/" className="transition-colors hover:text-white">Accueil</Link>
                            <span aria-hidden="true">/</span>
                            {selectedBrandInfo ? <><Link href="/catalogue" className="transition-colors hover:text-white">Catalogue</Link><span aria-hidden="true">/</span><span className="text-alsa-red">{selectedBrandInfo.name}</span></> : <span className="text-alsa-red">Catalogue automobile</span>}
                        </div>
                        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                            <div className="max-w-3xl">
                                <p className="text-[10px] font-black tracking-[0.28em] text-alsa-blue">CATALOGUE / {selectedBrandInfo?.name || 'TOUTES LES MARQUES'}</p>
                                <h1 className="mt-3 text-4xl font-black italic uppercase leading-none tracking-tight sm:text-6xl">{pageTitle}</h1>
                                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
                                    {selectedBrandInfo?.description || 'Catalogue de pièces automobiles et références professionnelles distribuées par ALSA AUTO.'}
                                </p>
                            </div>
                            <div className="shrink-0 border-l-2 border-alsa-red pl-4">
                                <p className="text-2xl font-black tabular-nums text-white">{selectedBrandInfo ? selectedBrandCount : totalProductCount}</p>
                                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">références actives</p>
                            </div>
                        </div>
                    </div>

                    <div className="mb-7 flex gap-2 overflow-x-auto pb-2" aria-label="Filtrer par marque">
                        <Link href="/catalogue" className={`shrink-0 rounded-lg border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${!selectedBrand ? 'border-alsa-red bg-alsa-red/10 text-white' : 'border-white/10 text-gray-400 hover:border-white/25 hover:text-white'}`}>
                            Toutes <span className="ml-1 tabular-nums text-gray-500">{totalProductCount}</span>
                        </Link>
                        {Object.entries(brands).map(([slug, brand]) => (
                            <Link key={slug} href={`/catalogue/${slug}`} className={`shrink-0 rounded-lg border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${selectedBrand === slug ? 'border-alsa-red bg-alsa-red/10 text-white' : 'border-white/10 text-gray-400 hover:border-white/25 hover:text-white'}`}>
                                {brand.name} <span className="ml-1 tabular-nums text-gray-500">{brandCounts[slug] ?? 0}</span>
                            </Link>
                        ))}
                    </div>

                    <form action={action} method="get" onSubmit={submitSearch} className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#10131a] p-3 sm:p-4 md:grid-cols-[minmax(0,1fr)_260px_auto]">
                        <label className="relative block">
                            <span className="sr-only">Rechercher une référence, désignation ou OEM</span>
                            <svg className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><circle cx="11" cy="11" r="7" strokeWidth="2" /><path strokeLinecap="round" strokeWidth="2" d="m16 16 4 4" /></svg>
                            <input type="search" name="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher une référence, désignation, OEM…" className="w-full rounded-xl border border-white/10 bg-[#090c11] py-3 pl-11 pr-4 text-sm text-white placeholder:text-gray-500 focus:border-alsa-blue focus:outline-none focus:ring-1 focus:ring-alsa-blue" />
                        </label>
                        <label>
                            <span className="sr-only">Filtrer par catégorie</span>
                            <select name="category_id" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); visit(selectedBrand, search, event.target.value); }} className="w-full rounded-xl border border-white/10 bg-[#090c11] px-4 py-3 text-sm text-white focus:border-alsa-blue focus:outline-none focus:ring-1 focus:ring-alsa-blue">
                                <option value="">Toutes les catégories</option>
                                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                        </label>
                        <button type="submit" className="rounded-xl bg-alsa-red px-6 py-3 text-xs font-black uppercase tracking-widest text-white transition-colors hover:bg-red-800">Rechercher</button>
                    </form>

                    <div className="mb-5 mt-6 flex flex-col gap-2 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                        <p aria-live="polite">
                            {products.total === 0 ? 'Aucune référence ne correspond à votre recherche.' : `${products.from}–${products.to} sur ${products.total} références`}
                        </p>
                        {(filters.search || filters.category_id) && <Link href={action} className="self-start text-gray-300 underline decoration-white/20 underline-offset-4 hover:text-white">Effacer les filtres</Link>}
                    </div>

                    {products.data.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                            {products.data.map((product) => <ProductCard key={product.id} product={product} />)}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-white/10 bg-[#0e1118] px-6 py-16 text-center">
                            <p className="text-lg font-bold text-white">Aucune référence trouvée</p>
                            <p className="mt-2 text-sm text-gray-400">Modifiez vos critères pour poursuivre la recherche.</p>
                        </div>
                    )}

                    {products.last_page > 1 && (
                        <nav className="mt-9 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination du catalogue">
                            {products.links.map((link, index) => (
                                <Link
                                    key={`${index}-${link.label}`}
                                    href={link.url || '#'}
                                    aria-current={link.active ? 'page' : undefined}
                                    aria-disabled={!link.url}
                                    className={`min-w-10 rounded-lg border px-3 py-2 text-center text-xs font-semibold transition-colors ${link.active ? 'border-alsa-red bg-alsa-red text-white' : 'border-white/10 text-gray-300 hover:border-white/25 hover:text-white'} ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
                                >
                                    {link.label
                                        .replace('&laquo;', '←')
                                        .replace('&raquo;', '→')
                                        .replace('Previous', 'Précédent')
                                        .replace('Next', 'Suivant')}
                                </Link>
                            ))}
                        </nav>
                    )}
                </div>
            </main>
            <Footer />
        </>
    );
}
