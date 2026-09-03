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
             * 1. IMMEDIATE PAGE-LOAD ENTRANCE ANIMATION
             *    The wheel starts moving immediately when the website opens.
             * ========================================================== */
            const entranceTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            // Initial positions before entrance
            gsap.set(wheelContainerRef.current, {
                xPercent: 25,
                yPercent: 10,
                scale: 0.82,
                rotation: -65,
                opacity: 0,
            });

            gsap.set(
                [
                    eyebrowRef.current,
                    titleRef.current,
                    subtitleRef.current,
                    dividerRef.current,
                    descRef.current,
                    badgesRef.current,
                    ctaRef.current,
                ],
                {
                    opacity: 0,
                    y: 28,
                }
            );

            gsap.set([counterRef.current, scrollerHintRef.current], {
                opacity: 0,
            });

            // Wheel entrance: spins and rolls dynamically into the hero position
            entranceTl.to(wheelContainerRef.current, {
                xPercent: 0,
                yPercent: 0,
                scale: 1,
                rotation: 0,
                opacity: 1,
                duration: 1.6,
                ease: 'power3.out',
            });

            // Text elements stagger into place
            entranceTl.to(
                [
                    eyebrowRef.current,
                    titleRef.current,
                    subtitleRef.current,
                    dividerRef.current,
                    descRef.current,
                    badgesRef.current,
                    ctaRef.current,
                ],
                {
                    opacity: 1,
                    y: 0,
                    duration: 1.1,
                    stagger: 0.08,
                    ease: 'power2.out',
                },
                0.3
            );

            // Counter and scroll hint appear
            entranceTl.to(
                [counterRef.current, scrollerHintRef.current],
                {
                    opacity: 1,
                    duration: 1.2,
                },
                0.8
            );

            /* ==========================================================
             * 2. SEAMLESS TRANSITION TO SCROLL-DRIVEN GSAP ANIMATION
             *    Controlled progressively by the user's scrolling.
             * ========================================================== */
            const scrollTl = gsap.timeline({
                scrollTrigger: {
                    trigger: heroPinRef.current,
                    start: 'top top',
                    end: '+=160%',
                    pin: true,
                    scrub: 1.2,
                    anticipatePin: 1,
                },
            });

            // As user scrolls:
            // 1. Wheel rotates progressively with scroll distance
            scrollTl.to(
                wheelContainerRef.current,
                {
                    rotation: 200,
                    scale: 1.06,
                    xPercent: -8,
                    ease: 'none',
                    duration: 3,
                },
                0
            );

            // 2. Red OMTECHT caliper flare intensifies
            scrollTl.to(
                '#omtecht-caliper-flare',
                {
                    opacity: 1,
                    scale: 1.35,
                    duration: 2,
                    ease: 'power1.inOut',
                },
                0.5
            );

            // 3. Left text gently shifts to give prominent focus to the OMTECHT brake system
            scrollTl.to(
                leftContentRef.current,
                {
                    xPercent: -4,
                    opacity: 0.85,
                    duration: 2.5,
                    ease: 'none',
                },
                0
            );

            // 4. Subtle rotation on the inner rotor for realistic depth
            scrollTl.to(
                '#wheel-rotor-group',
                {
                    rotation: 140,
                    transformOrigin: '50% 50%',
                    duration: 3,
                    ease: 'none',
                },
                0
            );

            // 5. Update slide counter visually
            scrollTl.to(
                counterRef.current,
                {
                    y: -10,
                    duration: 1.5,
                },
                0.5
            );

            /* ==========================================================
             * 3. RESTRAINED SCROLL-REVEAL FOR À PROPOS SECTION
             * ========================================================== */
            gsap.fromTo(
                '#about-left-col',
                { opacity: 0, y: 35 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: '#activite',
                        start: 'top 80%',
                    },
                }
            );

            gsap.fromTo(
                '#about-right-card',
                { opacity: 0, y: 45 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1.1,
                    delay: 0.15,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: '#activite',
                        start: 'top 80%',
                    },
                }
            );

            // Subtle parallax scroll movement on the editorial product visual
            gsap.to('#about-visual-parallax', {
                yPercent: -7,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#activite',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1.2,
                },
            });
        }, heroPinRef);

        return () => ctx.revert();
    }, []);

    return (
        <div className="bg-alsa-black text-gray-100 min-h-screen selection:bg-alsa-red selection:text-white font-sans antialiased overflow-x-hidden">
            <Head>
                <title>SARL ALSA AUTO • Pièces de Rechange Automobiles & Freinage OMTECHT</title>
                <meta
                    name="description"
                    content="SARL ALSA AUTO - Importation, commercialisation et distribution de pièces de rechange automobiles. Qualité • Fiabilité • Disponibilité. Focus sur la gamme de freinage OMTECHT."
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
                                className="text-xs sm:text-sm font-black tracking-widest text-alsa-red uppercase"
                            >
                                PIÈCES DE RECHANGE AUTOMOBILES
                            </div>

                            {/* Main Title: Slanted OMTECHT */}
                            <h1
                                ref={titleRef}
                                className="text-6xl sm:text-7xl lg:text-8xl font-black italic tracking-tighter text-white uppercase leading-none filter drop-shadow-2xl"
                            >
                                OMTECHT
                            </h1>

                            {/* Subtitle: Plaquettes & Disques de frein */}
                            <div
                                ref={subtitleRef}
                                className="text-xl sm:text-2xl font-bold tracking-tight text-gray-100"
                            >
                                Plaquettes & Disques de frein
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
                                SARL ALSA AUTO, votre partenaire de confiance pour des pièces de rechange automobiles fiables et performantes.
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
                                    <svg className="w-4 h-4 text-alsa-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                                    href="#omtecht-section"
                                    className="inline-flex items-center gap-3 px-6 py-3.5 bg-alsa-red hover:bg-alsa-red-dark text-white rounded-lg font-bold text-xs uppercase tracking-widest shadow-xl shadow-alsa-red/30 hover:shadow-alsa-red/50 hover:gap-4 transition-all duration-300"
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
                        <div className="lg:col-span-7 relative z-10 flex items-center justify-center w-full h-full min-h-[380px] sm:min-h-[500px]">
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
             * Natural continuation of the hero, split composition
             * ========================================================== */}
            <section
                id="activite"
                className="relative z-20 py-28 sm:py-36 px-4 sm:px-6 lg:px-12 border-t border-white/5 bg-alsa-black overflow-hidden"
            >
                {/* Subtle atmospheric ambient glow */}
                <div className="absolute top-1/3 -left-32 w-96 h-96 bg-alsa-red/5 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                        {/* LEFT COLUMN: COMPANY PRESENTATION & OBJECTIVES */}
                        <div id="about-left-col" className="lg:col-span-7 space-y-8">
                            {/* Section Header */}
                            <div className="space-y-3">
                                <div className="text-xs font-black tracking-widest text-alsa-red uppercase">
                                    À PROPOS
                                </div>
                                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black italic tracking-tight text-white uppercase leading-none">
                                    SARL ALSA AUTO
                                </h2>
                                <div className="w-16 h-1 bg-alsa-red rounded-full" />
                            </div>

                            {/* Core Activity Lead */}
                            <p className="text-base sm:text-lg text-gray-200 leading-relaxed font-medium">
                                Spécialisée dans l'importation, la commercialisation et la distribution de pièces de rechange automobiles, SARL ALSA AUTO développe une offre dédiée aux professionnels exigeants du secteur automobile.
                            </p>

                            {/* 2 Strategic Blocks: Public Cible & Objectif */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                                {/* Block 1: Professionnels de l'Automobile */}
                                <div className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/15 transition-colors">
                                    <div className="w-10 h-10 rounded-xl bg-alsa-steel flex items-center justify-center mb-4 text-alsa-red">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
                                        Clientèle Professionnelle
                                    </h3>
                                    <p className="text-xs text-gray-400 leading-relaxed">
                                        Une gamme destinée principalement aux professionnels de l'automobile : grossistes, distributeurs et magasins de pièces de rechange.
                                    </p>
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-white/5 text-gray-300 border border-white/10 font-semibold">
                                            Grossistes
                                        </span>
                                        <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-white/5 text-gray-300 border border-white/10 font-semibold">
                                            Distributeurs
                                        </span>
                                        <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-white/5 text-gray-300 border border-white/10 font-semibold">
                                            Magasins
                                        </span>
                                    </div>
                                </div>

                                {/* Block 2: Objectif & Partenariats */}
                                <div className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/15 transition-colors">
                                    <div className="w-10 h-10 rounded-xl bg-alsa-steel flex items-center justify-center mb-4 text-alsa-red">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                        </svg>
                                    </div>
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
                                        Objectif Stratégique
                                    </h3>
                                    <p className="text-xs text-gray-400 leading-relaxed">
                                        Fournir des produits fiables et compétitifs tout en développant des relations commerciales durables avec l'ensemble des clients et partenaires.
                                    </p>
                                    <div className="mt-4 flex items-center gap-2 text-xs font-bold text-alsa-red">
                                        <span>Partenariat Durable</span>
                                        <span>•</span>
                                        <span className="text-gray-300">Compétitivité</span>
                                    </div>
                                </div>
                            </div>

                            {/* 3 Core Commitments Pills */}
                            <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-semibold uppercase tracking-wider text-gray-400">
                                <span className="flex items-center gap-2 text-white">
                                    <span className="w-2 h-2 rounded-full bg-alsa-red" />
                                    Qualité
                                </span>
                                <span className="text-gray-700">•</span>
                                <span className="flex items-center gap-2 text-white">
                                    <span className="w-2 h-2 rounded-full bg-alsa-red" />
                                    Fiabilité
                                </span>
                                <span className="text-gray-700">•</span>
                                <span className="flex items-center gap-2 text-white">
                                    <span className="w-2 h-2 rounded-full bg-alsa-red" />
                                    Disponibilité
                                </span>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: STRONG VISUAL SHOWCASE ELEMENT */}
                        <div id="about-right-card" className="lg:col-span-5 relative">
                            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden shadow-2xl shadow-black/80">
                                {/* Corner accent glow */}
                                <div className="absolute -top-12 -right-12 w-48 h-48 bg-alsa-red/15 rounded-full blur-2xl pointer-events-none" />

                                {/* Card Header */}
                                <div className="flex items-center justify-between pb-6 border-b border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-alsa-red/20 border border-alsa-red/30 flex items-center justify-center text-alsa-red font-black text-xs">
                                            AA
                                        </div>
                                        <div>
                                            <div className="text-xs font-black tracking-wider text-white uppercase">
                                                SARL ALSA AUTO
                                            </div>
                                            <div className="text-[10px] text-gray-400 tracking-widest uppercase">
                                                Distribution Automobile B2B
                                            </div>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-medium text-emerald-400 uppercase tracking-widest">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                        Actif
                                    </span>
                                </div>

                                {/* Central Showcase Illustration / Product Representation */}
                                <div className="py-8 my-2 relative flex flex-col items-center justify-center">
                                    {/* High-Precision Automotive Disc & Brake Schematic Visual */}
                                    <div className="w-full max-w-[280px] aspect-square relative flex items-center justify-center">
                                        <svg
                                            viewBox="0 0 300 300"
                                            className="w-full h-full filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)]"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <defs>
                                                <radialGradient id="aboutDiscGrad" cx="50%" cy="50%" r="50%">
                                                    <stop offset="40%" stopColor="#181B22" />
                                                    <stop offset="60%" stopColor="#2E3544" />
                                                    <stop offset="75%" stopColor="#64748B" />
                                                    <stop offset="90%" stopColor="#334155" />
                                                    <stop offset="100%" stopColor="#0F172A" />
                                                </radialGradient>
                                                <linearGradient id="aboutCaliperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                                    <stop offset="0%" stopColor="#FF334B" />
                                                    <stop offset="60%" stopColor="#E61E2B" />
                                                    <stop offset="100%" stopColor="#7A0A12" />
                                                </linearGradient>
                                            </defs>

                                            {/* Ventilated Rotor Disc */}
                                            <circle cx="150" cy="150" r="130" fill="url(#aboutDiscGrad)" stroke="#475569" strokeWidth="2" />
                                            <circle cx="150" cy="150" r="124" stroke="#334155" strokeWidth="1" strokeDasharray="6 4" opacity="0.6" />
                                            <circle cx="150" cy="150" r="110" stroke="#64748B" strokeWidth="1.2" opacity="0.7" />
                                            <circle cx="150" cy="150" r="95" stroke="#334155" strokeWidth="1" strokeDasharray="8 6" opacity="0.6" />
                                            
                                            {/* Rotor Vents */}
                                            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                                                <circle
                                                    key={deg}
                                                    cx={150 + 102 * Math.cos((deg * Math.PI) / 180)}
                                                    cy={150 + 102 * Math.sin((deg * Math.PI) / 180)}
                                                    r="2.5"
                                                    fill="#0B0D12"
                                                    stroke="#475569"
                                                    strokeWidth="0.5"
                                                />
                                            ))}

                                            {/* Center Hub */}
                                            <circle cx="150" cy="150" r="62" fill="#11141B" stroke="#334155" strokeWidth="2.5" />
                                            <circle cx="150" cy="150" r="32" fill="#0A0C10" stroke="#E61E2B" strokeWidth="1.5" opacity="0.8" />
                                            
                                            {/* Hub Bolts */}
                                            {[0, 72, 144, 216, 288].map((deg) => (
                                                <circle
                                                    key={`bolt-${deg}`}
                                                    cx={150 + 46 * Math.cos((deg * Math.PI) / 180)}
                                                    cy={150 + 46 * Math.sin((deg * Math.PI) / 180)}
                                                    r="5"
                                                    fill="#475569"
                                                    stroke="#94A3B8"
                                                    strokeWidth="1"
                                                />
                                            ))}

                                            {/* Racing Caliper on Side */}
                                            <path
                                                d="M 185 50 C 235 75, 265 115, 265 170 C 265 200, 250 220, 230 225 L 210 210 C 225 185, 230 155, 225 130 C 220 95, 200 70, 175 60 Z"
                                                fill="url(#aboutCaliperGrad)"
                                                stroke="#FF6B7A"
                                                strokeWidth="2"
                                            />
                                            <text
                                                x="245"
                                                y="145"
                                                fill="#FFFFFF"
                                                fontSize="10"
                                                fontWeight="900"
                                                letterSpacing="2"
                                                transform="rotate(90 245 145)"
                                            >
                                                OMTECHT
                                            </text>
                                        </svg>
                                    </div>

                                    {/* Asset Slot Notice (Clean & ready for real photography) */}
                                    <div className="mt-4 px-3 py-1 rounded-full bg-black/60 border border-white/5 text-[9px] uppercase tracking-widest text-gray-400">
                                        Structure Prête pour Visuel / Photo Produit
                                    </div>
                                </div>

                                {/* Card Footer Indicators */}
                                <div className="pt-5 border-t border-white/5 space-y-2 text-xs">
                                    <div className="flex items-center justify-between text-gray-300">
                                        <span className="font-semibold text-white">Activité Principale</span>
                                        <span className="text-gray-400">Pièces de rechange auto</span>
                                    </div>
                                    <div className="flex items-center justify-between text-gray-300">
                                        <span className="font-semibold text-white">Positionnement</span>
                                        <span className="text-alsa-red font-medium">Qualité • Fiabilité</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ==========================================================
             * OMTECHT PRODUCT SPOTLIGHT SECTION
             * ========================================================== */}
            <section
                id="omtecht-section"
                className="relative z-20 py-24 px-4 sm:px-6 lg:px-8 bg-alsa-dark border-t border-white/5"
            >
                <div className="max-w-7xl mx-auto">
                    <div className="glass-panel p-8 sm:p-14 rounded-3xl border border-white/10 relative overflow-hidden">
                        {/* Background subtle red glow */}
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-alsa-red/10 rounded-full blur-3xl pointer-events-none" />

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                            {/* Left Product Description */}
                            <div className="lg:col-span-6 space-y-6">
                                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-alsa-red/15 border border-alsa-red/30 text-xs font-bold tracking-wider text-alsa-red uppercase">
                                    Gamme en Vedette
                                </div>
                                <h3 className="text-3xl sm:text-5xl font-black italic text-white uppercase tracking-tight">
                                    Freinage <span className="text-alsa-red">OMTECHT</span>
                                </h3>
                                <div className="text-lg font-bold text-gray-200">
                                    Plaquettes et Disques de frein automobile
                                </div>
                                <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
                                    SARL ALSA AUTO assure la distribution professionnelle des composants de freinage de la marque OMTECHT. Des pièces de haute précision destinées à garantir une réponse de freinage fiable et durable.
                                </p>

                                <div className="space-y-3.5 pt-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-5 h-5 rounded bg-alsa-red/20 text-alsa-red flex items-center justify-center text-xs font-bold flex-shrink-0">
                                            ✓
                                        </div>
                                        <span className="text-sm text-gray-300 font-medium">
                                            Disques ventilés, perforés et rainurés
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-5 h-5 rounded bg-alsa-red/20 text-alsa-red flex items-center justify-center text-xs font-bold flex-shrink-0">
                                            ✓
                                        </div>
                                        <span className="text-sm text-gray-300 font-medium">
                                            Plaquettes de frein à coefficient de friction stable
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-5 h-5 rounded bg-alsa-red/20 text-alsa-red flex items-center justify-center text-xs font-bold flex-shrink-0">
                                            ✓
                                        </div>
                                        <span className="text-sm text-gray-300 font-medium">
                                            Approvisionnement régulier pour les professionnels
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Technical Wheel & Caliper Preview */}
                            <div className="lg:col-span-6 relative flex items-center justify-center bg-alsa-black/70 rounded-2xl p-6 sm:p-10 border border-white/5 shadow-2xl">
                                <div className="w-full max-w-[360px] sm:max-w-[420px] aspect-square flex items-center justify-center">
                                    <HeroWheel className="w-full h-full" />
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
