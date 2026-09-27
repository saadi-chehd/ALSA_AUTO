import React, { useState, useMemo, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Import curated catalog data directly from public directory
import catalogData from '../../../public/images/products/catalog.json';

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

export default function ProductsSection({ dbProducts = [] }) {
    // Selected brand ID (defaults to represented brand OMTECHT)
    const [selectedBrandId, setSelectedBrandId] = useState('omtecht');
    // Selected category filter within brand ('ALL' or category name)
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    // Modal preview for inspecting a product
    const [previewProduct, setPreviewProduct] = useState(null);

    const sectionRef = useRef(null);
    const headerRef = useRef(null);
    const selectorRef = useRef(null);
    const gridRef = useRef(null);
    const bannerRef = useRef(null);

    // Ordered list of brands: OMTECHT, SM MOTORENTEILE, ATEK, and MGP INDIA
    const orderedBrandKeys = [
        'omtecht',
        'sm-motorenteile',
        'atek',
        'mgp-india',
    ];

    // Combine DB products with static catalog (if DB is empty, use static as fallback)
    const consolidatedCatalog = useMemo(() => {
        // If we have DB products, use them (mapping brand slugs correctly)
        if (dbProducts && dbProducts.length > 0) {
            return dbProducts.map(item => {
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
                    image: item.image || '/images/placeholders/part-placeholder.jpg',
                };
            });
        }

        // Fallback to static catalog if no DB products
        return catalogData
            .filter((item) => !(item.brand === 'atek' && item.image.includes('suspension-01.jpg')))
            .map((item) => {
                if (['maruti-suzuki-genuine-parts', 'dkmax', 'a-identifier'].includes(item.brand)) {
                    return { ...item, brand: 'mgp-india' };
                }
                return item;
            });
    }, [dbProducts]);

    // Current selected brand config
    const currentBrand = BRANDS_CONFIG[selectedBrandId] || BRANDS_CONFIG['omtecht'];

    // All products for the selected brand
    const brandProducts = useMemo(() => {
        return consolidatedCatalog.filter((item) => item.brand === selectedBrandId);
    }, [consolidatedCatalog, selectedBrandId]);

    // Available categories for selected brand
    const availableCategories = useMemo(() => {
        const cats = new Set();
        brandProducts.forEach((item) => {
            if (item.category) cats.add(item.category);
        });
        return Array.from(cats);
    }, [brandProducts]);

    // Products to display after category filter
    const displayedProducts = useMemo(() => {
        if (selectedCategory === 'ALL') {
            return brandProducts;
        }
        return brandProducts.filter((item) => item.category === selectedCategory);
    }, [brandProducts, selectedCategory]);

    // Switch brand handler
    const handleSelectBrand = (brandId) => {
        if (brandId === selectedBrandId) return;
        setSelectedBrandId(brandId);
        setSelectedCategory('ALL');
    };

    // Smooth card transition on brand or category change
    useEffect(() => {
        if (!gridRef.current) return;

        const cards = gridRef.current.children;
        if (cards.length > 0) {
            gsap.fromTo(
                cards,
                {
                    opacity: 0,
                    y: 20,
                    scale: 0.97,
                },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.4,
                    stagger: 0.04,
                    ease: 'power2.out',
                    overwrite: 'auto',
                }
            );
        }

        if (bannerRef.current) {
            gsap.fromTo(
                bannerRef.current,
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
            );
        }

        // Recalculate all ScrollTrigger positions after layout height change
        // (brand switch changes the product grid height, shifting downstream sections)
        const refreshTimer = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 50);
        return () => clearTimeout(refreshTimer);
    }, [selectedBrandId, selectedCategory]);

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
                            NOS PRODUITS
                        </span>
                    </div>

                    <h2 className="text-3xl max-sm:text-[2.2rem] sm:text-5xl lg:text-6xl font-black italic tracking-tight text-white uppercase leading-[1.08] sm:leading-[1.02]">
                        PIÈCES DE
                        <br />
                        RECHANGE
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-gray-400 to-gray-500">
                            AUTOMOBILES
                        </span>
                    </h2>

                    <div className="w-16 h-1 bg-alsa-red rounded-full mt-6 mb-6" />

                    <p className="text-sm sm:text-base text-gray-300/90 leading-relaxed max-w-2xl font-normal">
                        Pièces de rechange automobiles distribuées par SARL ALSA AUTO.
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
                            <span>Nos marques</span>
                        </div>
                    </div>

                    {/* Brand Buttons */}
                    <div className="relative p-2 sm:p-2.5 bg-alsa-card/90 backdrop-blur-xl border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/80">
                        <div className="flex items-stretch gap-2 sm:gap-2.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                            {orderedBrandKeys.map((brandKey) => {
                                const brand = BRANDS_CONFIG[brandKey];
                                const isSelected = selectedBrandId === brandKey;
                                const isRep = brand.isRepresentative;

                                return (
                                    <button
                                        key={brandKey}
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
                                                {isSelected ? 'Sélectionné' : 'Voir les pièces'}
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

                {/* ======================================================
                 * SELECTED BRAND SPOTLIGHT BANNER & CATEGORY FILTERS
                 * ====================================================== */}
                <div
                    ref={bannerRef}
                    className="mb-8 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-white/10 bg-gradient-to-r from-alsa-card via-[#111520] to-[#0b0e14] relative overflow-hidden shadow-xl"
                >
                    {/* Ambient corner highlight */}
                    {currentBrand.isRepresentative && (
                        <div className="absolute -top-10 -right-10 w-44 h-44 bg-alsa-red/10 rounded-full blur-2xl pointer-events-none" />
                    )}

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                        {/* Brand Details */}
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

                        {/* Category filter pills */}
                        {availableCategories.length > 1 && (
                            <div className="flex flex-col gap-2.5 lg:items-end">
                                <span className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                                    Filtrer par famille :
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => setSelectedCategory('ALL')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 border ${selectedCategory === 'ALL'
                                            ? 'bg-white text-black border-white shadow-md'
                                            : 'bg-white/[0.04] text-gray-300 hover:text-white border-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        Toutes
                                    </button>
                                    {availableCategories.map((catKey) => {
                                        const displayCat = CATEGORY_NAMES[catKey] || catKey;
                                        const isCatSelected = selectedCategory === catKey;

                                        return (
                                            <button
                                                key={catKey}
                                                onClick={() => setSelectedCategory(catKey)}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 border ${isCatSelected
                                                    ? currentBrand.isRepresentative
                                                        ? 'bg-alsa-red text-white border-alsa-red shadow-lg shadow-alsa-red/30'
                                                        : 'bg-alsa-blue text-white border-alsa-blue shadow-lg shadow-alsa-blue/30'
                                                    : 'bg-white/[0.04] text-gray-300 hover:text-white border-white/10 hover:border-white/20'
                                                    }`}
                                            >
                                                {displayCat}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* ======================================================
                 * PRODUCT CARDS GRID
                 * ====================================================== */}
                <div
                    ref={gridRef}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                >
                    {displayedProducts.map((item, index) => {
                        const displayCat = CATEGORY_NAMES[item.category] || item.category;
                        const isRep = currentBrand.isRepresentative;

                        return (
                            <div
                                key={item.image}
                                onClick={() => setPreviewProduct(item)}
                                className="group relative flex flex-col bg-[#0e1118] rounded-2xl border border-white/10 overflow-hidden hover:border-white/30 hover:shadow-2xl hover:shadow-black/80 transition-all duration-300 cursor-pointer transform hover:-translate-y-1.5"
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
                                        {currentBrand.name}
                                    </span>
                                    {isRep ? (
                                        <span className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-alsa-red/15 text-alsa-red border border-alsa-red/30">
                                            <span className="w-1.5 h-1.5 rounded-full bg-alsa-red" />
                                            Représentant ALSA AUTO
                                        </span>
                                    ) : (
                                        <span className="flex-shrink-0 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                                            {currentBrand.mainDomain}
                                        </span>
                                    )}
                                </div>

                                {/* Product Image Surface */}
                                <div className="relative aspect-[4/3] bg-gradient-to-b from-white to-slate-50 p-6 flex items-center justify-center overflow-hidden border-b border-black/5">
                                    {/* Number Badge */}
                                    <span className="absolute top-3 left-3 text-[10px] font-mono font-bold tracking-widest text-slate-500 bg-white/95 px-2 py-0.5 rounded shadow-sm border border-slate-200/60 z-10">
                                        #{String(index + 1).padStart(2, '0')}
                                    </span>

                                    {/* Category Chip */}
                                    <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-white/95 px-2.5 py-0.5 rounded-full shadow-sm border border-slate-200/60 z-10">
                                        {displayCat}
                                    </span>

                                    {/* Product Image */}
                                    <img
                                        src={item.image}
                                        alt={`${currentBrand.name} - ${item.product}`}
                                        className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-108"
                                        loading="lazy"
                                    />

                                    {/* Hover overlay */}
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/[0.02] transition-colors pointer-events-none" />

                                    {/* Click to inspect prompt */}
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                        <span className="px-3 py-1.5 rounded-lg bg-black/80 text-white text-[11px] font-bold uppercase tracking-widest backdrop-blur-sm shadow-xl transform translate-y-2 group-hover:translate-y-0 transition-transform">
                                            Agrandir l'image
                                        </span>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-gradient-to-b from-[#0e1118] to-[#090b10]">
                                    <div>
                                        {/* Product Title */}
                                        <h4 className="text-base sm:text-lg font-bold text-white group-hover:text-gray-100 leading-snug tracking-tight transition-colors">
                                            {item.product}
                                        </h4>

                                        {/* Category */}
                                        <p className="text-xs text-gray-400 mt-1 font-medium">
                                            {displayCat} • SARL ALSA AUTO
                                        </p>
                                    </div>

                                    {/* Card Footer */}
                                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
                                        <span className="text-[11px] font-medium text-gray-400">
                                            Pièce de rechange
                                        </span>

                                        <div className="flex items-center gap-1 text-[11px] font-bold text-gray-300 group-hover:text-white transition-colors">
                                            <span>Détails</span>
                                            <svg className="w-3 h-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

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
                        className="relative max-w-2xl w-full bg-[#0e1118] border border-white/15 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden"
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

                        {/* Light presentation surface */}
                        <div className="relative aspect-[16/10] bg-gradient-to-b from-white to-slate-100 p-8 sm:p-12 flex items-center justify-center border-b border-white/10">
                            <img
                                src={previewProduct.image}
                                alt={previewProduct.product}
                                className="max-w-full max-h-full object-contain filter drop-shadow-xl"
                            />
                        </div>

                        {/* Modal Info Details */}
                        <div className="p-6 sm:p-8 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-black uppercase tracking-widest text-alsa-red">
                                        {BRANDS_CONFIG[previewProduct.brand]?.name || previewProduct.brand}
                                    </span>
                                    {BRANDS_CONFIG[previewProduct.brand]?.isRepresentative && (
                                        <span className="px-2 py-0.5 rounded bg-alsa-red/15 text-alsa-red border border-alsa-red/30 text-[9px] font-black uppercase tracking-wider">
                                            Représentant ALSA AUTO
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs font-mono text-gray-400">
                                    {CATEGORY_NAMES[previewProduct.category] || previewProduct.category}
                                </span>
                            </div>

                            <h3 className="text-2xl font-black italic uppercase text-white tracking-tight">
                                {previewProduct.product}
                            </h3>

                            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                                Pièce de rechange disponible auprès de SARL ALSA AUTO.
                            </p>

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
