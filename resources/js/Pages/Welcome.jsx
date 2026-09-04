import React, { useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '@/Components/Navbar';
import HeroWheel from '@/Components/HeroWheel';
import Footer from '@/Components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function Welcome() {
    const heroPinRef = useRef(null);
    const wheelContainerRef = useRef(null);
    const leftContentRef = useRef(null);
    const eyebrowRef = useRef(null);
    const titleRef = useRef(null);
    const subtitleRef = useRef(null);
    const dividerRef = useRef(null);
    const descRef = useRef(null);
    const badgesRef = useRef(null);
    const ctaRef = useRef(null);
    const counterRef = useRef(null);
    const scrollerHintRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {

            /* ==========================================================
             * HERO — NO PAGE LOAD ANIMATION
             * ========================================================== */

            /*
             * The wheel starts exactly where it normally belongs.
             * No opacity, scale, rotation or position animation.
             */
            gsap.set(wheelContainerRef.current, {
                xPercent: 0,
                yPercent: 0,
                scale: 1,
                rotation: 0,
                opacity: 1,
            });

            /*
             * Keep the hero text static as well.
             * These elements are immediately visible when the page loads.
             */
            gsap.set(
                [
                    eyebrowRef.current,
                    titleRef.current,
                    subtitleRef.current,
                    dividerRef.current,
                    descRef.current,
                    badgesRef.current,
                    ctaRef.current,
                    counterRef.current,
                    scrollerHintRef.current,
                ],
                {
                    opacity: 1,
                    y: 0,
                }
            );


            /* ==========================================================
             * HERO — SMOOTH SCROLL ROTATION
             * ========================================================== */

            const scrollTl = gsap.timeline({
                scrollTrigger: {
                    trigger: heroPinRef.current,

                    // Start controlling the wheel only when scrolling begins
                    start: 'top top',

                    // Shorter and more natural scroll distance
                    end: '+=110%',

                    // Keep the hero pinned while the animation happens
                    pin: true,

                    /*
                     * Higher scrub = smoother transition.
                     * The wheel catches up gently instead of jumping.
                     */
                    scrub: 2,

                    anticipatePin: 1,
                },
            });


            /*
             * MAIN WHEEL ROTATION
             *
             * IMPORTANT:
             * - No scale
             * - No x movement
             * - No y movement
             *
             * The wheel simply rotates smoothly according to scroll.
             */
            scrollTl.to(
                wheelContainerRef.current,
                {
                    rotation: 140,
                    ease: 'none',
                    duration: 1,
                },
                0
            );


            /*
             * Very subtle movement of the text while scrolling.
             * This is intentionally minimal.
             */
            scrollTl.to(
                leftContentRef.current,
                {
                    yPercent: -5,
                    ease: 'none',
                    duration: 1,
                },
                0
            );


            /*
             * Tiny movement of the counter.
             */
            scrollTl.to(
                counterRef.current,
                {
                    y: -6,
                    ease: 'none',
                    duration: 1,
                },
                0
            );


            /* ==========================================================
             * À PROPOS — SIMPLE REVEAL
             * ========================================================== */

            gsap.fromTo(
                '#about-left-col',
                {
                    opacity: 0,
                    y: 30,
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    ease: 'power2.out',

                    scrollTrigger: {
                        trigger: '#activite',
                        start: 'top 80%',
                        once: true,
                    },
                }
            );

        }, heroPinRef);

        return () => ctx.revert();
    }, []);
    return (
        <div className="bg-alsa-black text-gray-100 min-h-screen selection:bg-alsa-red selection:text-white font-sans antialiased overflow-x-hidden">
            <Head>
                <title>SARL ALSA AUTO • Pièces de Rechange Automobiles</title>
                <meta
                    name="description"
                    content="SARL ALSA AUTO - Importation, commercialisation et distribution de pièces de rechange automobiles. Qualité • Fiabilité • Disponibilité."
                />
            </Head>

            {/* Top Navigation */}
            <Navbar />

            {/* ==========================================================
             * HERO SECTION (PINNED WITH SCROLLTRIGGER & SPLIT COMPOSITION)
             * ========================================================== */}
            <section
                id="hero"
                ref={heroPinRef}
                className="relative h-screen w-full flex items-center justify-between px-4 sm:px-6 lg:px-12 overflow-hidden bg-radial-hero automotive-grid pt-20"
            >
                <div className="max-w-7xl mx-auto w-full h-full flex flex-col justify-center">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center h-full my-auto">
                        {/* LEFT COLUMN: BRANDING & PRODUCT COPY */}
                        <div
                            ref={leftContentRef}
                            className="lg:col-span-5 z-20 space-y-6 pt-6 sm:pt-0"
                        >
                            {/* Eyebrow Tag in Crimson Red */}
                            <div
                                ref={eyebrowRef}
                                className="text-xs sm:text-sm font-black tracking-widest text-alsa-blue uppercase"
                            >
                                IMPORTATION • COMMERCIALISATION • DISTRIBUTION
                            </div>

                            {/* Main Title: Slanted OMTECHT */}
                            <h1
                                ref={titleRef}
                                className="text-4xl max-sm:text-[2.25rem] sm:text-6xl lg:text-7xl font-black italic tracking-tighter text-white uppercase leading-[1.05] sm:leading-none filter drop-shadow-2xl"
                            >
                                PIÈCES DE<br />
                                RECHANGE<br />
                                AUTOMOBILES
                            </h1>

                            {/* Subtitle: Plaquettes & Disques de frein */}
                            <div
                                ref={subtitleRef}
                                className="text-xl sm:text-2xl font-bold tracking-tight text-gray-100"
                            >
                                Votre partenaire professionnel en pièces automobiles
                            </div>

                            {/* Red Divider Line */}
                            <div
                                ref={dividerRef}
                                className="w-20 h-1 bg-alsa-red rounded-full"
                            />

                            {/* Partner Description */}
                            <p
                                ref={descRef}
                                className="text-xs sm:text-sm text-gray-400 leading-relaxed max-w-md font-medium"
                            >
                                SARL ALSA AUTO accompagne les professionnels de l'automobile avec une gamme de pièces de rechange destinée aux grossistes, distributeurs et magasins spécialisés.
                            </p>

                            {/* 3 Core Value Badges */}
                            <div
                                ref={badgesRef}
                                className="flex flex-wrap items-center gap-5 sm:gap-6 pt-1 text-xs font-semibold tracking-wider text-gray-300"
                            >
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 text-alsa-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                    <span>Qualité</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 text-alsa-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>Fiabilité</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 text-alsa-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                    <span>Disponibilité</span>
                                </div>
                            </div>

                            {/* Call to Action Button */}
                            <div ref={ctaRef} className="pt-2">
                                <a
                                    href="#products"
                                    className="inline-flex items-center gap-3 px-6 py-3.5 bg-alsa-red hover:bg-red-800 text-white rounded-lg font-bold text-xs uppercase tracking-widest shadow-xl shadow-alsa-red/30 hover:shadow-alsa-red/50 hover:gap-4 transition-all duration-300"
                                >
                                    <span>DÉCOUVRIR NOS PRODUITS</span>
                                    <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </a>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: MASSIVE 3D AUTOMOTIVE WHEEL WITH OMTECHT CALIPER */}
                        <div className="max-lg:absolute max-lg:top-1/2 max-lg:-translate-y-1/2 max-lg:right-[-25%] max-lg:w-[120%] max-sm:right-[-40%] max-sm:w-[160%] lg:col-span-7 relative z-0 lg:z-10 flex items-center justify-center w-full h-full min-h-[380px] sm:min-h-[500px] opacity-15 sm:opacity-25 lg:opacity-100 pointer-events-none lg:pointer-events-auto">
                            <HeroWheel ref={wheelContainerRef} />
                        </div>
                    </div>
                </div>

                {/* RIGHT VERTICAL TRACKER (01 | 05) */}
                <div
                    ref={counterRef}
                    className="hidden xl:flex absolute right-8 top-1/2 -translate-y-1/2 flex-col items-center gap-2 text-xs font-bold tracking-widest select-none z-30"
                >
                    <span className="text-alsa-red font-black">01</span>
                    <div className="w-[1px] h-10 bg-white/20 my-1 relative">
                        <div className="w-[2px] h-3 bg-alsa-red absolute top-1 -left-[0.5px]" />
                    </div>
                    <span className="text-gray-500">05</span>
                </div>

                {/* BOTTOM-RIGHT SCROLL INDICATOR */}
                <div
                    ref={scrollerHintRef}
                    className="absolute right-6 sm:right-12 bottom-6 z-30 flex items-center gap-3 text-[10px] sm:text-[11px] font-semibold tracking-widest text-gray-400 uppercase select-none"
                >
                    {/* Stylized Mouse Icon */}
                    <div className="w-5 h-8 rounded-full border-2 border-white/30 flex items-start justify-center p-1">
                        <div className="w-1 h-2 rounded-full bg-alsa-red animate-bounce" />
                    </div>
                    <span className="text-gray-300">Scroller pour découvrir</span>
                </div>
            </section>

            {/* ==========================================================
             * SECTION: À PROPOS (SARL ALSA AUTO)
             * Clean, editorial two-column split
             * ========================================================== */}
            <section
                id="about"
                className="relative z-20 py-28 sm:py-36 px-4 sm:px-6 lg:px-12 border-t border-white/5 bg-alsa-black overflow-hidden"
            >
                {/* Ambient glow */}
                <div className="absolute top-1/3 -left-32 w-96 h-96 bg-alsa-blue/5 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">

                        {/* COMPANY PRESENTATION */}
                        <div id="about-left-col" className="lg:col-span-8 space-y-8">

                            {/* Section heading */}
                            <div className="space-y-4">
                                <p className="text-xs font-black tracking-widest text-alsa-red uppercase">
                                    À Propos
                                </p>

                                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black italic tracking-tight text-white uppercase leading-none">
                                    SARL ALSA AUTO
                                </h2>

                                <div className="w-14 h-1 bg-alsa-blue rounded-full" />
                            </div>

                            {/* Company description */}
                            <div className="space-y-6 max-w-3xl">
                                <p className="text-base sm:text-lg text-gray-200 leading-relaxed font-medium">
                                    SARL ALSA AUTO est une société spécialisée dans
                                    l’importation, la commercialisation et la distribution
                                    de pièces de rechange automobiles.
                                </p>

                                <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
                                    Nous proposons des produits destinés aux professionnels
                                    de l’automobile, notamment les grossistes, distributeurs
                                    et magasins de pièces de rechange. Notre objectif est de
                                    fournir des produits fiables et compétitifs tout en
                                    développant des relations commerciales durables avec nos
                                    clients et partenaires.
                                </p>
                            </div>

                            {/* Three values */}
                            <div className="pt-8 border-t border-white/5 flex flex-wrap gap-10 sm:gap-16">
                                {['Qualité', 'Fiabilité', 'Disponibilité'].map((v) => (
                                    <div key={v} className="flex flex-col gap-2">
                                        <div className="w-5 h-px bg-alsa-red" />

                                        <span className="text-xs font-bold uppercase tracking-widest text-white">
                                            {v}
                                        </span>
                                    </div>
                                ))}
                            </div>

                        </div>

                    </div>
                </div>
            </section>

            {/* ==========================================================
             * SECTION: NOS PRODUITS
             * Featured + secondary grid, editorial / industrial aesthetic
             * ========================================================== */}

            <section
                id="products"
                className="relative z-20 py-28 sm:py-36 px-4 sm:px-6 lg:px-12 border-t border-white/5 bg-alsa-dark overflow-hidden"
            >
                {/* Subtle ambient light */}
                <div className="absolute top-1/4 -right-64 w-[700px] h-[700px] bg-alsa-red/5 rounded-full blur-[140px] pointer-events-none" />

                <div className="relative max-w-7xl mx-auto">

                    {/* ======================================================
         * HEADER
         * ====================================================== */}
                    <div className="max-w-3xl mb-16 sm:mb-20">

                        <p className="text-xs font-black tracking-[0.25em] text-alsa-blue uppercase mb-4">
                            Nos produits
                        </p>

                        <h2 className="text-3xl max-sm:text-[2rem] sm:text-5xl lg:text-6xl font-black italic tracking-tight text-white uppercase leading-[1.05] sm:leading-[0.95]">
                            Une gamme pour les
                            <br />
                            <span className="text-gray-400">
                                professionnels
                            </span>
                        </h2>

                        <div className="w-14 h-1 bg-alsa-red rounded-full mt-6 mb-6" />

                        <p className="text-sm sm:text-base text-gray-400 leading-relaxed max-w-xl">
                            Découvrez notre gamme de pièces de rechange automobiles
                            destinée aux professionnels du secteur.
                        </p>
                    </div>


                    {/* ======================================================
         * FEATURED BRANDS / PRODUCT FAMILIES
         * ====================================================== */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-20">

                        {/* ==================================================
             * OMTECHT — FREINAGE
             * ================================================== */}
                        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/30">

                            {/* Consistent image frame */}
                            <div className="relative aspect-[4/3] overflow-hidden bg-white">

                                <img
                                    src="/images/products/omtecht/brake-pads.jpeg"
                                    alt="Plaquettes de frein OMTECHT"
                                    className="
                            w-full
                            h-full
                            object-contain
                            p-8
                            transition-transform
                            duration-700
                            ease-out
                            group-hover:scale-[1.04]
                        "
                                />

                                {/* subtle dark edge */}
                                <div className="absolute inset-0 ring-1 ring-inset ring-black/10 pointer-events-none" />
                            </div>

                            {/* Content */}
                            <div className="p-6 sm:p-8 bg-alsa-dark">

                                <div className="flex items-center justify-between gap-4 mb-4">

                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-alsa-red mb-2">
                                            OMTECHT
                                        </p>

                                        <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-white">
                                            Freinage
                                        </h3>
                                    </div>

                                    <span className="text-xs font-mono text-gray-600">
                                        01
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-400">
                                    <span>Plaquettes de frein</span>
                                    <span className="text-gray-700">•</span>
                                    <span>Disques de frein</span>
                                </div>
                            </div>
                        </div>


                        {/* ==================================================
             * SM MOTORENTEILE — MOTEUR
             * ================================================== */}
                        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/30">

                            <div className="relative aspect-[4/3] overflow-hidden bg-[#111]">

                                <img
                                    src="/images/products/sm/engine1.jpeg"
                                    alt="Pièces moteur SM MOTORENTEILE"
                                    className="
                            w-full
                            h-full
                            object-cover
                            transition-transform
                            duration-700
                            ease-out
                            group-hover:scale-[1.03]
                        "
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
                            </div>

                            <div className="p-6 sm:p-8 bg-alsa-dark">

                                <div className="flex items-center justify-between gap-4 mb-4">

                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-alsa-red mb-2">
                                            SM MOTORENTEILE
                                        </p>

                                        <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-white">
                                            Pièces moteur
                                        </h3>
                                    </div>

                                    <span className="text-xs font-mono text-gray-600">
                                        02
                                    </span>
                                </div>

                                <p className="text-xs text-gray-400">
                                    Pièces moteur
                                </p>
                            </div>
                        </div>
                    </div>


                    {/* ======================================================
         * SECONDARY BRAND CARDS
         * ====================================================== */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">

                        {/* ==================================================
             * ATEK
             * ================================================== */}
                        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/30">

                            <div className="relative aspect-[16/9] overflow-hidden bg-white">

                                <img
                                    src="/images/products/atek/suspension.jpeg"
                                    alt="Pièces de suspension ATEK"
                                    className="
                            w-full
                            h-full
                            object-contain
                            p-8
                            transition-transform
                            duration-700
                            ease-out
                            group-hover:scale-[1.04]
                        "
                                />
                            </div>

                            <div className="p-6 bg-alsa-dark">

                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-alsa-blue mb-2">
                                    ATEK
                                </p>

                                <h3 className="text-xl font-black italic uppercase tracking-tight text-white">
                                    Pièces de suspension
                                </h3>

                            </div>
                        </div>


                        {/* ==================================================
             * MGP
             * ================================================== */}
                        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/30">

                            <div className="relative aspect-[16/9] overflow-hidden bg-white">

                                <img
                                    src="/images/products/mgp/mgp1.jpeg"
                                    alt="Produits MGP"
                                    className="
                            w-full
                            h-full
                            object-contain
                            p-8
                            transition-transform
                            duration-700
                            ease-out
                            group-hover:scale-[1.04]
                        "
                                />
                            </div>

                            <div className="p-6 bg-alsa-dark">

                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-alsa-blue mb-2">
                                    MGP / MGP INDIA
                                </p>

                                <h3 className="text-xl font-black italic uppercase tracking-tight text-white">
                                    Gamme multi-catégories
                                </h3>

                            </div>
                        </div>
                    </div>


                    {/* ======================================================
         * PRODUCT CATEGORIES
         * ====================================================== */}
                    <div>

                        <div className="flex items-center gap-4 mb-8">

                            <div className="w-8 h-px bg-alsa-red" />

                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                                Catégories
                            </span>

                        </div>


                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/10">

                            {[
                                {
                                    category: 'Plaquettes de frein',
                                    brand: 'OMTECHT',
                                },
                                {
                                    category: 'Disques de frein',
                                    brand: 'OMTECHT',
                                },
                                {
                                    category: 'Pièces moteur',
                                    brand: 'SM MOTORENTEILE',
                                },
                                {
                                    category: 'Pièces de suspension',
                                    brand: 'ATEK',
                                },
                                {
                                    category: 'Filtres',
                                    brand: 'MGP INDIA',
                                },
                                {
                                    category: "Pièces d'embrayage",
                                    brand: 'MGP INDIA',
                                },
                                {
                                    category: 'Pièces de freinag',
                                    brand: 'MGP INDIA',
                                },
                                {
                                    category: 'Pièces moteur',
                                    brand: 'MGP INDIA',
                                },
                                {
                                    category: 'Pièces électriques',
                                    brand: 'MGP INDIA',
                                },
                                {
                                    category: 'Consommables automobiles',
                                    brand: 'MGP INDIA',
                                },
                                {
                                    category: 'Autres pièces de rechange',
                                    brand: 'MGP INDIA',
                                },
                                {
                                    category: 'TOUS TYPE DE TOLE',
                                    brand: 'MGP',
                                },
                            ].map(({ category, brand }, index) => (

                                <div
                                    key={category}
                                    className="
                            group
                            relative
                            min-h-[150px]
                            p-6
                            sm:p-8
                            border-r
                            border-b
                            border-white/10
                            bg-alsa-dark
                            hover:bg-white/[0.025]
                            transition-colors
                            duration-300
                        "
                                >

                                    {/* Number */}
                                    <span className="absolute top-6 right-6 text-[10px] font-mono text-gray-700 group-hover:text-alsa-blue/60 transition-colors">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>


                                    {/* Blue accent */}
                                    <div className="w-5 h-px bg-alsa-blue/60 mb-6 group-hover:w-10 transition-all duration-300" />


                                    {/* Category */}
                                    <h3 className="
                            text-sm
                            sm:text-base
                            font-black
                            uppercase
                            tracking-wide
                            text-gray-200
                            group-hover:text-white
                            transition-colors
                        ">
                                        {category}
                                    </h3>


                                    {/* Brand */}
                                    <p className="
                            mt-3
                            text-[10px]
                            font-bold
                            uppercase
                            tracking-[0.18em]
                            text-gray-600
                            group-hover:text-gray-400
                            transition-colors
                        ">
                                        {brand}
                                    </p>

                                </div>

                            ))}

                        </div>
                    </div>

                </div>
            </section>

            {/* ==========================================================
             * SECTION: NOS ENGAGEMENTS
             * ========================================================== */}
            <section
                id="engagements"
                className="relative z-20 py-24 sm:py-32 px-4 sm:px-6 lg:px-12 border-t border-white/5 bg-alsa-black overflow-hidden"
            >
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
                        <p className="text-xs font-black tracking-[0.25em] text-alsa-red uppercase mb-4">
                            Nos Engagements
                        </p>
                        <h2 className="text-3xl max-sm:text-[2rem] sm:text-4xl lg:text-5xl font-black italic tracking-tight text-white uppercase leading-tight">
                            L'excellence à votre <span className="text-gray-400">service</span>
                        </h2>
                        <div className="w-14 h-1 bg-alsa-blue rounded-full mx-auto mt-6" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                        {[
                            { title: 'Qualité', desc: 'Nous sélectionnons nos produits avec attention afin de répondre aux exigences du marché automobile.', color: 'alsa-red' },
                            { title: 'Fiabilité', desc: 'Nous privilégions des produits et des partenaires répondant à nos critères professionnels.', color: 'alsa-blue' },
                            { title: 'Disponibilité', desc: 'Nous travaillons à assurer une disponibilité régulière des références recherchées.', color: 'alsa-red' },
                            { title: 'Service', desc: 'Nous accompagnons nos clients dans leurs demandes de prix, commandes et besoins en pièces de rechange.', color: 'alsa-blue' },
                        ].map((item, idx) => (
                            <div
                                key={item.title}
                                className="group relative p-8 sm:p-10 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-colors duration-300"
                            >
                                <span className={`absolute top-0 left-8 w-12 h-1 bg-${item.color} rounded-b-full opacity-50 group-hover:opacity-100 group-hover:h-2 transition-all duration-300`} />

                                <span className="text-5xl font-black italic text-white/5 mb-6 block">
                                    0{idx + 1}
                                </span>

                                <h3 className="text-xl font-black uppercase tracking-wide text-white mb-3">
                                    {item.title}
                                </h3>

                                <p className="text-sm text-gray-400 leading-relaxed">
                                    {item.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            {/* ==========================================================
 * SECTION: NOTRE VISION
 * ========================================================== */}
            <section
                id="vision"
                className="relative z-20 py-24 sm:py-32 px-4 sm:px-6 lg:px-12 border-t border-white/5 bg-alsa-dark overflow-hidden"
            >
                <div className="max-w-7xl mx-auto">
                    <div className="max-w-4xl">
                        <p className="text-xs font-black tracking-[0.25em] text-alsa-blue uppercase mb-4">
                            Notre Vision
                        </p>

                        <h2 className="text-3xl max-sm:text-[2rem] sm:text-5xl lg:text-6xl font-black italic tracking-tight text-white uppercase leading-tight mb-6">
                            Un partenaire de référence
                        </h2>

                        <div className="w-14 h-1 bg-alsa-red rounded-full mb-8" />

                        <div className="space-y-5 text-sm sm:text-base text-gray-400 leading-relaxed">
                            <p>
                                Développer SARL ALSA AUTO comme un partenaire de référence dans le domaine
                                des pièces de rechange automobiles en Algérie et à l’international.
                            </p>

                            <p>
                                Nous souhaitons construire des partenariats solides et durables avec nos
                                clients et fournisseurs.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ==========================================================
             * SECTION: CONTACT
             * ========================================================== */}
            <section
                id="contact"
                className="relative z-20 py-24 sm:py-32 px-4 sm:px-6 lg:px-12 border-t border-white/5 bg-alsa-dark overflow-hidden"
            >
                {/* Subtle blue ambient light for contact */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-alsa-blue/5 rounded-full blur-[120px] pointer-events-none" />

                <div className="relative max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">

                        <div className="lg:col-span-5">
                            <p className="text-xs font-black tracking-[0.25em] text-alsa-blue uppercase mb-4">
                                Contactez-nous
                            </p>
                            <h2 className="text-3xl max-sm:text-[2.25rem] sm:text-5xl lg:text-6xl font-black italic tracking-tight text-white uppercase leading-[1.05] sm:leading-[0.95] mb-8">
                                Prêt à <span className="text-gray-400">collaborer ?</span>
                            </h2>
                            <p className="text-gray-400 leading-relaxed mb-8 max-w-md">
                                Pour toute demande concernant nos produits, tarifs, catalogue ou partenariat commercial, n’hésitez pas à nous contacter.
                            </p>
                            <a
                                href="mailto:Alsa-auto@hotmail.com"
                                className="inline-flex items-center justify-center w-full sm:w-auto gap-3 px-6 sm:px-8 py-3.5 sm:py-4 bg-white text-alsa-black hover:bg-gray-200 rounded-lg font-bold text-xs uppercase tracking-widest shadow-xl hover:gap-4 transition-all duration-300"
                            >
                                <span>NOUS ÉCRIRE</span>
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </a>
                        </div>

                        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                            {/* Address Card */}
                            <div className="p-6 sm:p-8 rounded-2xl border border-white/5 bg-black/40">
                                <div className="w-10 h-10 rounded-full bg-alsa-red/10 flex items-center justify-center mb-6">
                                    <svg className="w-5 h-5 text-alsa-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <h4 className="text-sm font-bold uppercase tracking-widest text-white mb-3">Siège Social & Dépôt</h4>
                                <p className="text-sm text-gray-400 leading-relaxed">
                                    Cité Laaroussi Hamoud N°64, Khraicia, Alger<br />
                                    Route Ouled Ibrahim, Hammadi, Boumerdès, Algérie
                                </p>
                            </div>
                            <div className="space-y-6">
                                {/* Phone Card */}
                                <div className="p-6 sm:p-8 rounded-2xl border border-white/5 bg-black/40">
                                    <div className="w-10 h-10 rounded-full bg-alsa-blue/10 flex items-center justify-center mb-6">
                                        <svg className="w-5 h-5 text-alsa-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                    </div>
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-white mb-3">WhatsApp / Téléphone</h4>
                                    <div className="space-y-2 text-sm text-gray-400 font-medium">
                                        <p>0551 49 32 19</p>
                                        <p>0560 48 95 83</p>
                                        <p>0560 49 46 55</p>
                                    </div>
                                </div>

                                {/* Email Card */}
                                <div className="p-6 sm:p-8 rounded-2xl border border-white/5 bg-black/40">
                                    <div className="w-10 h-10 rounded-full bg-alsa-red/10 flex items-center justify-center mb-6">
                                        <svg className="w-5 h-5 text-alsa-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-white mb-3">E-mail</h4>
                                    <div className="space-y-2 text-sm text-gray-400 font-medium break-all">
                                        <p>Alsa-auto@hotmail.com
                                            <span className="block text-xs text-gray-600 mt-1">
                                                GERANT
                                            </span>
                                        </p>
                                        <p>assistantealsaauto@gmail.com
                                            <span className="block text-xs text-gray-600 mt-1">
                                                ASSISTANTE COMMERCIALE
                                            </span>
                                        </p>
                                        <p>alsa.automobiles@gmail.com
                                            <span className="block text-xs text-gray-600 mt-1">
                                                DIRECTION DE VENTE ET COMMERCE
                                            </span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Footer */}
            <Footer />
        </div>
    );
}
