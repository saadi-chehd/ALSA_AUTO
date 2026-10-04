import React, { useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '@/Components/Navbar';
import HeroWheel from '@/Components/HeroWheel';
import Footer from '@/Components/Footer';
import ProductsSection from '@/Components/ProductsSection';

gsap.registerPlugin(ScrollTrigger);

export default function Welcome({ brands, brandCounts, totalProductCount }) {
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
             * HERO — INITIAL STATE
             * ========================================================== */


            gsap.set(eyebrowRef.current, {
                opacity: 0,
                y: 25,
            });

            gsap.set(titleRef.current, {
                opacity: 0,
                y: 45,
            });

            gsap.set(subtitleRef.current, {
                opacity: 0,
                y: 30,
            });

            gsap.set(dividerRef.current, {
                opacity: 0,
                scaleX: 0,
                transformOrigin: 'left center',
            });

            gsap.set(descRef.current, {
                opacity: 0,
                y: 25,
            });

            gsap.set(badgesRef.current, {
                opacity: 0,
                y: 20,
            });

            gsap.set(ctaRef.current, {
                opacity: 0,
                y: 20,
            });


            /* ==========================================================
             * HERO — ENTRANCE & SCROLL (RESPONSIVE GSAP)
             * ========================================================== */

            const heroEntrance = gsap.timeline({
                defaults: {
                    ease: 'power3.out',
                },
            });

            heroEntrance
                .to(eyebrowRef.current, {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                })
                .to(
                    titleRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.9,
                    },
                    '-=0.35'
                )
                .to(
                    subtitleRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.6,
                    },
                    '-=0.45'
                )
                .to(
                    dividerRef.current,
                    {
                        opacity: 1,
                        scaleX: 1,
                        duration: 0.5,
                    },
                    '-=0.3'
                )
                .to(
                    descRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.6,
                    },
                    '-=0.25'
                )
                .to(
                    badgesRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.5,
                    },
                    '-=0.3'
                )
                .to(
                    ctaRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.5,
                    },
                    '-=0.25'
                );

            const mm = gsap.matchMedia();

            // Desktop (1024px+): Exact original cinematic animations and timings
            mm.add('(min-width: 1024px)', () => {
                gsap.set(wheelContainerRef.current, {
                    rotation: 0,
                    scale: 0.92,
                    opacity: 0,
                });

                gsap.to(wheelContainerRef.current, {
                    opacity: 1,
                    scale: 1,
                    duration: 1.4,
                    ease: 'power3.out',
                    delay: 0.2,
                });

                const heroTimeline = gsap.timeline({
                    scrollTrigger: {
                        trigger: heroPinRef.current,
                        start: 'top top',
                        end: '+=80%',
                        pin: true,
                        scrub: 1.5,
                        anticipatePin: 1,
                    },
                });

                heroTimeline.to(
                    wheelContainerRef.current,
                    {
                        rotation: 180,
                        scale: 1.08,
                        ease: 'none',
                    },
                    0
                );

                heroTimeline.to(
                    leftContentRef.current,
                    {
                        yPercent: -10,
                        ease: 'none',
                    },
                    0
                );
            });

            // Mobile (<1024px): Fast, fluid, immediate start without lag
            mm.add('(max-width: 1023px)', () => {
                gsap.set(wheelContainerRef.current, {
                    rotation: 0,
                    scale: 0.96,
                    opacity: 0.35,
                });

                gsap.to(wheelContainerRef.current, {
                    opacity: 1,
                    scale: 1,
                    duration: 0.45,
                    ease: 'power2.out',
                    delay: 0,
                });

                const mobileHeroTimeline = gsap.timeline({
                    scrollTrigger: {
                        trigger: heroPinRef.current,
                        start: 'top top',
                        end: '+=60%',
                        pin: false,
                        scrub: 0.4,
                    },
                });

                mobileHeroTimeline.to(
                    wheelContainerRef.current,
                    {
                        rotation: 140,
                        scale: 1.04,
                        ease: 'none',
                        force3D: true,
                    },
                    0
                );
            });


            /* ==========================================================
             * ABOUT — REVEAL
             * ========================================================== */

            const aboutItems = gsap.utils.toArray(
                '#about-left-col > *'
            );

            gsap.set(aboutItems, {
                opacity: 0,
                y: 60,
            });

            gsap.to(aboutItems, {
                opacity: 1,
                y: 0,
                duration: 0.9,
                stagger: 0.15,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '#about',
                    start: 'top 75%',
                    toggleActions: 'play none none reset',
                },
            });


            /* ==========================================================
             * ABOUT — PARALLAX
             * ========================================================== */

            gsap.to('#about-left-col h2', {
                y: -20,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#about',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1,
                },
            });


            /* ==========================================================
             * ENGAGEMENTS — HEADER
             * ========================================================== */

            gsap.fromTo(
                '#engagements .text-center',
                {
                    opacity: 0,
                    y: 70,
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '#engagements',
                        start: 'top 80%',
                        toggleActions: 'play none none reset',
                    },
                }
            );


            /* ==========================================================
             * ENGAGEMENTS — CARDS
             * ========================================================== */

            const engagementCards = gsap.utils.toArray(
                '#engagements .grid > div'
            );

            gsap.fromTo(
                engagementCards,
                {
                    opacity: 0,
                    y: 80,
                    scale: 0.95,
                },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.9,
                    stagger: 0.15,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '#engagements',
                        start: 'top 75%',
                        toggleActions: 'play none none reset',
                    },
                }
            );


            /* ==========================================================
             * VISION — REVEAL
             * ========================================================== */

            gsap.fromTo(
                '#vision .max-w-4xl',
                {
                    opacity: 0,
                    x: -100,
                },
                {
                    opacity: 1,
                    x: 0,
                    duration: 1.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '#vision',
                        start: 'top 80%',
                        toggleActions: 'play none none reset',
                    },
                }
            );


            /* ==========================================================
             * VISION — PARALLAX
             * ========================================================== */

            gsap.to('#vision h2', {
                x: 40,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#vision',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1,
                },
            });


            /* ==========================================================
             * CONTACT — LEFT
             * ========================================================== */

            gsap.fromTo(
                '#contact .lg\\:col-span-5',
                {
                    opacity: 0,
                    x: -100,
                },
                {
                    opacity: 1,
                    x: 0,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '#contact',
                        start: 'top 85%',
                        end: 'top 30%',
                        scrub: 1.5,
                    },
                }
            );


            /* ==========================================================
             * CONTACT — RIGHT
             * ========================================================== */

            gsap.fromTo(
                '#contact .lg\\:col-span-7',
                {
                    opacity: 0,
                    x: 100,
                },
                {
                    opacity: 1,
                    x: 0,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '#contact',
                        start: 'top 85%',
                        end: 'top 30%',
                        scrub: 1.5,
                    },
                }
            );


            /* ==========================================================
             * CONTACT — CARDS
             * ========================================================== */

            const contactCards = gsap.utils.toArray(
                '#contact .lg\\:col-span-7 > *'
            );

            gsap.fromTo(
                contactCards,
                {
                    opacity: 0,
                    y: 50,
                },
                {
                    opacity: 1,
                    y: 0,
                    ease: 'power3.out',
                    stagger: 0.2,
                    scrollTrigger: {
                        trigger: '#contact .lg\\:col-span-7',
                        start: 'top 85%',
                        end: 'top 25%',
                        scrub: 1.5,
                    },
                }
            );


            /* ==========================================================
             * REFRESH SCROLLTRIGGER
             * ========================================================== */

            ScrollTrigger.refresh();

        });

        return () => ctx.revert();

    }, []);
    return (
        <div className="bg-alsa-black text-gray-100 min-h-screen selection:bg-alsa-red selection:text-white font-sans antialiased overflow-x-clip">
            <Head>
                <title>SARL ALSA AUTO • Pièces de Rechange Automobiles</title>
                <link
                    rel="icon"
                    type="image/png"
                    href="/images/company/alsa-logo.png"

                />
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
                className="relative h-screen w-full flex items-center justify-between px-4 sm:px-6 lg:px-12 overflow-visible overflow-x-clip bg-radial-hero automotive-grid pt-20"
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
                                    href="/catalogue"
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
                        <div className="max-lg:absolute max-lg:top-1/2 max-lg:-translate-y-1/2 max-lg:right-[-25%] max-lg:w-[120%] max-sm:right-[-40%] max-sm:w-[160%] lg:col-span-7 relative z-50 flex items-center justify-center w-full h-full min-h-[380px] sm:min-h-[500px] opacity-15 sm:opacity-25 lg:opacity-100 pointer-events-none lg:pointer-events-auto">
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
                className="relative z-20 py-28 sm:py-36 px-4 sm:px-6 lg:px-12 border-t border-white/5 bg-alsa-black overflow-visible"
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
             * SECTION: NOS PRODUITS (BRAND-FOCUSED SPARE PARTS CATALOGUE)
             * ========================================================== */}
            <ProductsSection
                brands={brands}
                brandCounts={brandCounts}
                totalProductCount={totalProductCount}
            />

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
                                        <a href="tel:+213551493218" className="block text-gray-300 transition-colors hover:text-alsa-red">0551 49 32 18</a>
                                        <a href="tel:+213560489583" className="block text-gray-300 transition-colors hover:text-alsa-red">0560 48 95 83</a>
                                        <a href="tel:+213560494655" className="block text-gray-300 transition-colors hover:text-alsa-red">0560 49 46 55</a>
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
                                        <a href="mailto:Alsa-auto@hotmail.com"
                                            className="block text-gray-300 transition-colors hover:text-alsa-red"
                                        >Alsa-auto@hotmail.com
                                            <span className="block text-xs text-gray-600 mt-1">
                                                GERANT
                                            </span>
                                        </a>
                                        <a href="mailto:assistantealsaauto@gmail.com" className="block text-gray-300 transition-colors hover:text-alsa-red">assistantealsaauto@gmail.com
                                            <span className="block text-xs text-gray-600 mt-1">
                                                ASSISTANTE COMMERCIALE
                                            </span>
                                        </a>
                                        <a href="mailto:alsa.automobiles@gmail.com" className="block text-gray-300 transition-colors hover:text-alsa-red">alsa.automobiles@gmail.com
                                            <span className="block text-xs text-gray-600 mt-1">
                                                DIRECTION DE VENTE ET COMMERCE
                                            </span>
                                        </a>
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
