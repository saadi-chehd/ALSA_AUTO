import React, { useState, useMemo, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Brand metadata configuration — Factual and grounded strictly in business relationships
const BRANDS_CONFIG = {
    'omtecht': {
        id: 'omtecht',
        name: 'OMTECHT',
        mainDomain: 'Freinage',
        tagline: 'Plaquettes de frein & Tambours de frein',
        description: 'Plaquettes de frein et tambours de frein.',
        isRepresentative: true,
        badgeText: 'Représentant ALSA AUTO',
        accentColor: 'red',
        featuredCategories: ['Freinage'],
    },
    'sm-motorenteile': {
        id: 'sm-motorenteile',
        name: 'SM MOTORENTEILE',
        mainDomain: 'Pièces moteur',
        tagline: 'Segments de piston & Coussinets / roulements',
        description: 'Segments de piston, coussinets et roulements de moteur.',
        isRepresentative: true,
        badgeText: 'Représentant ALSA AUTO',
        accentColor: 'red',
        featuredCategories: ['Moteur'],
    },
    'atek': {
        id: 'atek',
        name: 'ATEK',
        mainDomain: 'Suspension',
        tagline: 'Pièces de suspension & Biellettes',
        description: 'Pièces de suspension et biellettes.',
        isRepresentative: false,
        badgeText: null,
        accentColor: 'blue',
        featuredCategories: ['Suspension'],
    },
    'mgp-india': {
        id: 'mgp-india',
        name: 'MGP INDIA',
        mainDomain: 'Pièces de rechange',
        tagline: 'Moteur, Filtration, Suspension, Électrique, Rétroviseurs & Embrayage',
        description: 'Pièces moteur, filtration, suspension, allumage électrique, rétroviseurs et kits d\'embrayage.',
        isRepresentative: false,
        badgeText: null,
        accentColor: 'blue',
        featuredCategories: ['Moteur', 'Filtration', 'Suspension', 'Electrique', 'Retroviseurs', 'Pieces-embrayage'],
    },
};

// French category labels matching real catalog structure
const CATEGORY_NAMES = {
    'Freinage': 'Freinage',
    'Moteur': 'Pièces moteur',
    'Suspension': 'Suspension',
    'Filtration': 'Filtration',
    'Retroviseurs': 'Rétroviseurs',
    'Electrique': 'Électrique',
    'Pieces-embrayage': 'Pièces d\'embrayage',
};

function ProductImage({ src, alt, className }) {
    const [failed, setFailed] = useState(!src);

    useEffect(() => {
        setFailed(!src);
    }, [src]);

    if (!src || failed) {
        return (
            <div className={`${className} flex items-center justify-center bg-slate-100 text-center text-xs font-semibold uppercase tracking-wider text-slate-500`}>
                Image non disponible
            </div>
        );
    }

    return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}

export default function ProductsSection({ dbProducts = [] }) {
    const [selectedBrandId, setSelectedBrandId] = useState('all');
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [previewProduct, setPreviewProduct] = useState(null);

    const sectionRef = useRef(null);
    const headerRef = useRef(null);
    const selectorRef = useRef(null);
    const gridRef = useRef(null);
    const bannerRef = useRef(null);

    const brandKeys = Object.keys(BRANDS_CONFIG);
    const pageSize = 12;

    // The Laravel database is the source of truth for catalogue products.
    const consolidatedCatalog = useMemo(() => {
        return (dbProducts || []).map(item => {
            let normalizedBrand = (item.brand || '')
                .toLowerCase()
                .trim()
                .replace(/\s+/g, '-');

            if (['maruti-suzuki-genuine-parts', 'dkmax', 'a-identifier'].includes(normalizedBrand)) {
                normalizedBrand = 'mgp-india';
            }

            return {
                ...item,
                product: item.name || item.product,
                brand: normalizedBrand,
                original_brand: item.brand,
                category: item.category || '',
                image: item.image || null,
            };
        });
    }, [dbProducts]);

    const currentBrand = selectedBrandId === 'all'
        ? {
            name: 'Toutes les marques',
            mainDomain: 'Catalogue complet',
            description: 'Parcourez les pièces disponibles chez ALSA AUTO, toutes marques confondues.',
            isRepresentative: false,
        }
        : BRANDS_CONFIG[selectedBrandId];
    const brandProducts = useMemo(() => {
        if (selectedBrandId === 'all') return consolidatedCatalog;
        return consolidatedCatalog.filter((item) => item.brand === selectedBrandId);
    }, [consolidatedCatalog, selectedBrandId]);

    const availableCategories = useMemo(() => {
        const cats = new Set();
        brandProducts.forEach((item) => {
            if (item.category) cats.add(item.category);
        });
        return Array.from(cats);
    }, [brandProducts]);

    const filteredProducts = useMemo(() => {
        const query = searchTerm.trim().toLocaleLowerCase('fr');

        return brandProducts.filter((item) => {
            const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
            if (!matchesCategory) return false;
            if (!query) return true;

            return [
                item.product,
                item.part_number,
                item.ref_gdb,
                item.ref_oem,
                item.description,
                item.original_brand,
                item.brand,
                item.category,
            ].some((value) => String(value || '').toLocaleLowerCase('fr').includes(query));
        });
    }, [brandProducts, searchTerm, selectedCategory]);

    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
    const displayedProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const brandCounts = useMemo(() => {
        return consolidatedCatalog.reduce((counts, item) => {
            counts[item.brand] = (counts[item.brand] || 0) + 1;
            return counts;
        }, {});
    }, [consolidatedCatalog]);

    const handleSelectBrand = (brandId) => {
        if (brandId === selectedBrandId) return;
        setSelectedBrandId(brandId);
        setSelectedCategory('ALL');
        setCurrentPage(1);
    };

    useEffect(() => {
        const refreshTimer = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 50);
        return () => clearTimeout(refreshTimer);
    }, [selectedBrandId, selectedCategory, searchTerm, currentPage]);

    // Viewport entrance animation
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                headerRef.current,
                { opacity: 0, y: 45 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.85,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 80%',
                        toggleActions: 'play none none reset',
                    },
                }
            );

            gsap.fromTo(
                selectorRef.current,
                { opacity: 0, y: 25 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.75,
                    delay: 0.12,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 75%',
                        toggleActions: 'play none none reset',
                    },
                }
            );
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="products"
            ref={sectionRef}
            className="relative z-20 py-28 sm:py-36 px-4 sm:px-6 lg:px-12 border-t border-white/5 bg-alsa-dark overflow-hidden"
        >
            {/* Ambient Lighting */}
            <div className="absolute top-1/4 -right-64 w-[700px] h-[700px] bg-alsa-red/5 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute bottom-1/4 -left-64 w-[600px] h-[600px] bg-alsa-blue/5 rounded-full blur-[140px] pointer-events-none" />

            <div className="relative max-w-7xl mx-auto">
                {/* ======================================================
                 * SECTION HEADER
                 * ====================================================== */}
                <div ref={headerRef} className="max-w-3xl mb-12 sm:mb-16">
                    <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/10 mb-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-alsa-red animate-pulse" />
                        <span className="text-[11px] font-black tracking-[0.25em] text-alsa-blue uppercase">
                            CATALOGUE PRODUITS
                        </span>
                    </div>

                    <h2 className="text-3xl max-sm:text-[2.2rem] sm:text-5xl lg:text-6xl font-black italic tracking-tight text-white uppercase leading-[1.08] sm:leading-[1.02]">
                        CATALOGUE DE
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-gray-400 to-gray-500">
                            PIÈCES AUTO
                        </span>
                    </h2>

                    <div className="w-16 h-1 bg-alsa-red rounded-full mt-6 mb-6" />

                    <p className="text-sm sm:text-base text-gray-300/90 leading-relaxed max-w-2xl font-normal">
                        Retrouvez les pièces automobiles disponibles par marque et par catégorie. Recherchez par désignation ou référence.
                    </p>
                </div>

                {/* ======================================================
                 * BRAND SELECTOR
                 * ====================================================== */}
                <div ref={selectorRef} className="mb-10 sm:mb-14">
                    {/* Selector Header Bar */}
                    <div className="flex items-center justify-between gap-3 mb-4 px-1">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                            <span className="w-2 h-2 rounded-full bg-alsa-red" />
                        <span>Parcourir par marque</span>
                        </div>
                    </div>

                    {/* Brand Buttons */}
                    <div className="relative p-2 sm:p-2.5 bg-alsa-card/90 backdrop-blur-xl border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/80">
                        <div className="flex items-stretch gap-2 sm:gap-2.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                            <button
                                type="button"
                                aria-pressed={selectedBrandId === 'all'}
                                onClick={() => handleSelectBrand('all')}
                                className={`group relative flex-shrink-0 flex flex-col justify-between text-left p-3.5 sm:p-4 rounded-xl sm:rounded-2xl transition-colors min-w-[155px] sm:min-w-[185px] border ${selectedBrandId === 'all'
                                    ? 'bg-white/[0.08] border-white/40'
                                    : 'bg-white/[0.02] hover:bg-white/[0.05] border-white/5 hover:border-white/15'
                                    }`}
                            >
                                <span className="text-[10px] font-medium text-gray-400 mb-2 min-h-[22px]">{consolidatedCatalog.length} références</span>
                                <span className={`text-sm sm:text-base font-black italic tracking-tight uppercase ${selectedBrandId === 'all' ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>
                                    Toutes les marques
                                </span>
                                <span className="mt-3 pt-2 border-t border-white/5 text-[10px] uppercase font-bold tracking-wider text-gray-400">
                                    {selectedBrandId === 'all' ? 'Sélectionné' : 'Voir le catalogue'}
                                </span>
                            </button>
                            {brandKeys.map((brandKey) => {
                                const brand = BRANDS_CONFIG[brandKey];
                                const isSelected = selectedBrandId === brandKey;
                                const isRep = brand.isRepresentative;

                                return (
                                    <button
                                        key={brandKey}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => handleSelectBrand(brandKey)}
                                        className={`group relative flex-shrink-0 flex flex-col justify-between text-left p-3.5 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-300 min-w-[175px] sm:min-w-[205px] border ${isSelected
                                            ? isRep
                                                ? 'bg-gradient-to-b from-[#1c1214] to-[#120e10] border-alsa-red shadow-lg shadow-alsa-red/25'
                                                : 'bg-gradient-to-b from-[#101726] to-[#0b101a] border-alsa-blue shadow-lg shadow-alsa-blue/25'
                                            : isRep
                                                ? 'bg-[#161214]/70 hover:bg-[#1c1518] border-alsa-red/35 hover:border-alsa-red/65'
                                                : 'bg-white/[0.02] hover:bg-white/[0.05] border-white/5 hover:border-white/15'
                                            }`}
                                    >
                                        {/* Status badge - Only shown when isRepresentative is true */}
                                        <div className="flex items-center justify-between gap-2 mb-2 w-full min-h-[22px]">
                                            {isRep ? (
                                                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-black tracking-wider uppercase transition-colors ${isSelected
                                                    ? 'bg-alsa-red text-white'
                                                    : 'bg-alsa-red/20 text-alsa-red border border-alsa-red/35 group-hover:bg-alsa-red/30'
                                                    }`}>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                                    Représentant ALSA AUTO
                                                </span>
                                            ) : (
                                                <span className="text-[10px] font-medium text-gray-400">
                                                    {brand.mainDomain}
                                                </span>
                                            )}
                                        </div>

                                        {/* Brand Name */}
                                        <div className="mt-1">
                                            <h3 className={`text-sm sm:text-base font-black italic tracking-tight uppercase leading-snug transition-colors ${isSelected
                                                ? 'text-white'
                                                : 'text-gray-300 group-hover:text-white'
                                                }`}>
                                                {brand.name}
                                            </h3>
                                        </div>

                                        {/* Bottom indicator */}
                                        <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                                            <span className={`text-[10px] uppercase font-bold tracking-wider ${isSelected
                                                ? isRep ? 'text-alsa-red' : 'text-alsa-blue'
                                                : 'text-gray-400 group-hover:text-gray-300'
                                                }`}>
                                                    {isSelected ? 'Sélectionné' : `${brandCounts[brandKey] || 0} références`}
                                            </span>
                                            <div className={`w-1.5 h-1.5 rounded-full ${isSelected
                                                ? isRep ? 'bg-alsa-red' : 'bg-alsa-blue'
                                                : 'bg-white/20 group-hover:bg-white/40'
                                                }`} />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Selected brand overview */}
                <div
                    ref={bannerRef}
                    className="mb-6 p-5 sm:p-7 rounded-2xl border border-white/10 bg-gradient-to-r from-alsa-card via-[#111520] to-[#0b0e14] relative overflow-hidden shadow-xl"
                >
                    {currentBrand.isRepresentative && (
                        <div className="absolute -top-10 -right-10 w-44 h-44 bg-alsa-red/10 rounded-full blur-2xl pointer-events-none" />
                    )}

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                        <div className="max-w-2xl">
                            <div className="flex flex-wrap items-center gap-3 mb-2.5">
                                {currentBrand.isRepresentative && (
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-alsa-red/15 border border-alsa-red/40 text-white text-[11px] font-black uppercase tracking-widest shadow-sm">
                                        <span className="w-2 h-2 rounded-full bg-alsa-red animate-pulse" />
                                        <span>Représentant ALSA AUTO</span>
                                    </div>
                                )}

                                <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                                    {currentBrand.mainDomain}
                                </span>
                            </div>

                            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black italic uppercase text-white tracking-tight leading-tight">
                                {currentBrand.name}
                            </h3>

                            {currentBrand.description && (
                                <p className="text-xs sm:text-sm text-gray-300 mt-2 font-medium leading-relaxed">
                                    {currentBrand.description}
                                </p>
                            )}
                        </div>
                        <div className="flex-shrink-0 rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                            <p className="text-xl font-black text-white">{brandProducts.length}</p>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">produits</p>
                        </div>
                    </div>
                </div>

                <div className="mb-5 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] gap-3">
                    <label className="relative block">
                        <span className="sr-only">Rechercher dans le catalogue</span>
                        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <circle cx="11" cy="11" r="7" strokeWidth="2" />
                            <path strokeLinecap="round" strokeWidth="2" d="m16 16 4 4" />
                        </svg>
                        <input
                            type="search"
                            value={searchTerm}
                            onChange={(event) => { setSearchTerm(event.target.value); setCurrentPage(1); }}
                            placeholder="Désignation, REF-IKAM, GDB, OEM…"
                            className="w-full rounded-xl border border-white/10 bg-[#111520] py-3 pl-11 pr-4 text-sm text-white placeholder:text-gray-500 focus:border-alsa-blue focus:outline-none focus:ring-1 focus:ring-alsa-blue"
                        />
                    </label>
                    <label className="block">
                        <span className="sr-only">Filtrer par catégorie</span>
                        <select
                            value={selectedCategory}
                            onChange={(event) => { setSelectedCategory(event.target.value); setCurrentPage(1); }}
                            className="w-full rounded-xl border border-white/10 bg-[#111520] px-4 py-3 text-sm text-white focus:border-alsa-blue focus:outline-none focus:ring-1 focus:ring-alsa-blue"
                        >
                            <option value="ALL">Toutes les catégories</option>
                            {availableCategories.map((category) => (
                                <option key={category} value={category}>{CATEGORY_NAMES[category] || category}</option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-gray-400">
                    <p aria-live="polite">
                        {filteredProducts.length === 0
                            ? 'Aucun produit trouvé'
                            : `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filteredProducts.length)} sur ${filteredProducts.length} produits`}
                    </p>
                    {(searchTerm || selectedCategory !== 'ALL' || selectedBrandId !== 'all') && (
                        <button
                            type="button"
                            onClick={() => { setSearchTerm(''); setSelectedCategory('ALL'); setSelectedBrandId('all'); setCurrentPage(1); }}
                            className="self-start sm:self-auto text-gray-300 underline decoration-white/20 underline-offset-4 hover:text-white"
                        >
                            Effacer les filtres
                        </button>
                    )}
                </div>

                {/* ======================================================
                 * PRODUCT CARDS GRID
                 * ====================================================== */}
                <div
                    ref={gridRef}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
                >
                    {displayedProducts.map((item, index) => {
                        const displayCat = CATEGORY_NAMES[item.category] || item.category;
                        const itemBrand = BRANDS_CONFIG[item.brand];
                        const brandName = itemBrand?.name || item.original_brand || item.brand;
                        const isOmtecht = item.brand === 'omtecht';
                        const isRep = Boolean(itemBrand?.isRepresentative);
                        const hasReferenceDetails = Boolean(
                            item.part_number ||
                            (isOmtecht && (item.ref_gdb || item.ref_oem)) ||
                            (!isOmtecht && item.description)
                        );

                        return (
                            <button
                                type="button"
                                key={item.id ?? `${item.brand}-${item.part_number || item.product}-${index}`}
                                onClick={() => setPreviewProduct(item)}
                                aria-label={`Voir le produit ${item.product}`}
                                className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0e1118] text-left transition-colors hover:border-white/25 focus:outline-none focus:ring-2 focus:ring-alsa-blue"
                            >
                                {/* Top Accent Bar */}
                                <div
                                    className={`h-[3px] w-full transition-all duration-500 ${isRep
                                        ? 'bg-gradient-to-r from-alsa-red via-red-500 to-alsa-red opacity-80 group-hover:opacity-100'
                                        : 'bg-gradient-to-r from-alsa-blue via-blue-400 to-alsa-blue opacity-80 group-hover:opacity-100'
                                        }`}
                                />

                                {/* Brand Identity Bar */}
                                <div className="px-4 py-2.5 bg-[#121622] border-b border-white/5 flex items-center justify-between gap-2">
                                    <span className="text-xs font-black italic tracking-wider text-white uppercase truncate">
                                        {brandName}
                                    </span>
                                    {displayCat && (
                                        <span className="flex-shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-gray-300">
                                            {displayCat}
                                        </span>
                                    )}
                                </div>

                                {/* Product Image Surface */}
                                <div className="relative aspect-[4/3] bg-gradient-to-b from-white to-slate-50 p-5 flex items-center justify-center overflow-hidden border-b border-black/5">
                                    <ProductImage
                                        src={item.image}
                                        alt={`${brandName} - ${item.product}`}
                                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                                    />
                                </div>

                                <div className="flex flex-1 flex-col p-4 sm:p-5">
                                    <h4 className="text-sm sm:text-base font-bold leading-snug tracking-tight text-white line-clamp-3">
                                        {item.product}
                                    </h4>

                                    {hasReferenceDetails && (
                                        <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs text-gray-300">
                                            {item.part_number && (
                                                <p><span className="font-bold text-gray-500">{isOmtecht ? 'REF-IKAM' : 'Référence'} :</span> {item.part_number}</p>
                                            )}
                                            {isOmtecht && item.ref_gdb && (
                                                <p><span className="font-bold text-gray-500">REF GDB :</span> {item.ref_gdb}</p>
                                            )}
                                            {isOmtecht && item.ref_oem && (
                                                <p><span className="font-bold text-gray-500">REF OEM :</span> {item.ref_oem}</p>
                                            )}
                                            {!isOmtecht && item.description && (
                                                <p className="line-clamp-2 text-gray-400">{item.description}</p>
                                            )}
                                        </div>
                                    )}

                                    <span className="mt-auto flex items-center justify-between border-t border-white/5 pt-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 group-hover:text-white">
                                        Voir les détails <span aria-hidden="true">→</span>
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {displayedProducts.length === 0 && (
                    <div className="rounded-2xl border border-white/10 bg-[#0e1118] px-6 py-14 text-center">
                        <p className="text-lg font-bold text-white">Aucun produit ne correspond à votre recherche.</p>
                        <p className="mt-2 text-sm text-gray-400">Essayez une autre désignation, référence ou catégorie.</p>
                    </div>
                )}

                {totalPages > 1 && (
                    <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination du catalogue">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                            className="rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Précédent
                        </button>
                        <span className="text-xs text-gray-400">Page {currentPage} sur {totalPages}</span>
                        <button
                            type="button"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                            className="rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Suivant
                        </button>
                    </nav>
                )}

                {/* ======================================================
                 * INQUIRY FOOTER
                 * ====================================================== */}
                <div className="mt-14 sm:mt-20 p-6 sm:p-10 rounded-2xl sm:rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.03] to-black/40 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="space-y-2 text-center sm:text-left">
                        <p className="text-xs font-black uppercase tracking-widest text-alsa-red">
                            SARL ALSA AUTO
                        </p>
                        <h4 className="text-xl sm:text-2xl font-black italic uppercase text-white tracking-tight">
                            Disponibilité et commandes
                        </h4>
                        <p className="text-xs sm:text-sm text-gray-400 max-w-xl">
                            Pour toute information sur nos pièces et disponibilités, contactez notre service commercial.
                        </p>
                    </div>

                    <a
                        href="#contact"
                        className="flex-shrink-0 inline-flex items-center gap-3 px-6 py-3.5 bg-alsa-red hover:bg-red-800 text-white rounded-lg font-bold text-xs uppercase tracking-widest shadow-xl shadow-alsa-red/30 hover:shadow-alsa-red/50 transition-all duration-300"
                    >
                        <span>Nous contacter</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </a>
                </div>
            </div>

            {/* ======================================================
             * PRODUCT LIGHTBOX / PREVIEW MODAL
             * ====================================================== */}
            {previewProduct && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md transition-opacity duration-300"
                    onClick={() => setPreviewProduct(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={`Détails du produit ${previewProduct.product}`}
                        className="relative max-h-[90vh] max-w-2xl w-full bg-[#0e1118] border border-white/15 rounded-2xl sm:rounded-3xl shadow-2xl overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close button */}
                        <button
                            onClick={() => setPreviewProduct(null)}
                            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center border border-white/20 transition-all"
                            aria-label="Fermer"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        <div className="relative aspect-[16/10] bg-gradient-to-b from-white to-slate-100 p-8 sm:p-12 flex items-center justify-center border-b border-white/10">
                            <ProductImage
                                src={previewProduct.image}
                                alt={previewProduct.product}
                                className="max-w-full max-h-full object-contain drop-shadow-xl"
                            />
                        </div>

                        {/* Modal Info Details */}
                        <div className="p-6 sm:p-8 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-black uppercase tracking-widest text-alsa-red">
                                        {BRANDS_CONFIG[previewProduct.brand]?.name || previewProduct.original_brand || previewProduct.brand}
                                    </span>
                                    {BRANDS_CONFIG[previewProduct.brand]?.isRepresentative && (
                                        <span className="px-2 py-0.5 rounded bg-alsa-red/15 text-alsa-red border border-alsa-red/30 text-[9px] font-black uppercase tracking-wider">
                                            Représentant ALSA AUTO
                                        </span>
                                    )}
                                </div>
                                {previewProduct.category && (
                                    <span className="text-xs font-mono text-gray-400">
                                        {CATEGORY_NAMES[previewProduct.category] || previewProduct.category}
                                    </span>
                                )}
                            </div>

                            <h3 className="text-2xl font-black italic uppercase text-white tracking-tight">
                                {previewProduct.product}
                            </h3>

                            {previewProduct.description && (
                                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                                    {previewProduct.description}
                                </p>
                            )}

                            {(previewProduct.part_number || (previewProduct.brand === 'omtecht' && (previewProduct.ref_gdb || previewProduct.ref_oem))) && (
                                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                                    {previewProduct.part_number && (
                                        <div>
                                            <dt className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                                                {previewProduct.brand === 'omtecht' ? 'REF-IKAM' : 'Référence'}
                                            </dt>
                                            <dd className="mt-1 break-words text-sm font-semibold text-white">{previewProduct.part_number}</dd>
                                        </div>
                                    )}
                                    {previewProduct.brand === 'omtecht' && previewProduct.ref_gdb && (
                                        <div>
                                            <dt className="text-[10px] font-bold uppercase tracking-wider text-gray-500">REF GDB</dt>
                                            <dd className="mt-1 break-words text-sm font-semibold text-white">{previewProduct.ref_gdb}</dd>
                                        </div>
                                    )}
                                    {previewProduct.brand === 'omtecht' && previewProduct.ref_oem && (
                                        <div>
                                            <dt className="text-[10px] font-bold uppercase tracking-wider text-gray-500">REF OEM</dt>
                                            <dd className="mt-1 break-words text-sm font-semibold text-white">{previewProduct.ref_oem}</dd>
                                        </div>
                                    )}
                                </dl>
                            )}

                            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="text-xs text-gray-400">
                                    SARL ALSA AUTO
                                </div>
                                <div className="flex items-center gap-3 w-full sm:w-auto">
                                    <button
                                        onClick={() => setPreviewProduct(null)}
                                        className="w-1/2 sm:w-auto px-4 py-2.5 rounded-lg border border-white/15 text-white hover:bg-white/5 text-xs font-bold uppercase tracking-wider transition-colors"
                                    >
                                        Fermer
                                    </button>
                                    <a
                                        href="#contact"
                                        onClick={() => setPreviewProduct(null)}
                                        className="w-1/2 sm:w-auto text-center px-5 py-2.5 rounded-lg bg-alsa-red hover:bg-red-800 text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-lg shadow-alsa-red/30"
                                    >
                                        Demander la disponibilité
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
