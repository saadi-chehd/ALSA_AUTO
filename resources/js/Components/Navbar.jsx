import React, { useState, useEffect } from 'react';

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 40);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleNavClick = (e, href) => {
        if (!href.startsWith('#')) return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (!target) return;
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
        history.pushState(null, '', href);
        setMobileMenuOpen(false);
    };

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
                ? 'glass-panel py-4 shadow-2xl shadow-black/80 border-b border-white/5'
                : 'bg-transparent py-6'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    {/* Brand Logo & Name */}
                    <a
                        href="#hero"
                        className="flex items-center gap-3.5 group"
                    >
                        {/* ALSA Logo */}
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-lg shadow-black/20 ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105">
                            <img
                                src="/images/company/alsa-logo.png"
                                alt="SARL ALSA AUTO"
                                className="w-[85%] h-[85%] object-contain"
                            />
                        </div>

                        {/* Company Name */}
                        <span className="text-base sm:text-lg font-black tracking-wider text-white uppercase italic">
                            SARL ALSA AUTO
                        </span>
                    </a>
                    {/* Navigation Links */}
                    <nav className="hidden md:flex items-center gap-8">
                        <a
                            href="#hero"
                            onClick={(e) => handleNavClick(e, '#hero')}
                            className="text-xs font-semibold tracking-wide text-white hover:text-alsa-red transition-colors"
                        >
                            Accueil
                        </a>
                        <a
                            href="#about"
                            onClick={(e) => handleNavClick(e, '#about')}
                            className="text-xs font-semibold tracking-wide text-gray-300 hover:text-alsa-blue transition-colors"
                        >
                            À propos
                        </a>
                        <a
                            href="#products"
                            onClick={(e) => handleNavClick(e, '#products')}
                            className="text-xs font-semibold tracking-wide text-gray-300 hover:text-alsa-blue transition-colors"
                        >
                            Nos produits
                        </a>
                        <a
                            href="#engagements"
                            onClick={(e) => handleNavClick(e, '#engagements')}
                            className="text-xs font-semibold tracking-wide text-gray-300 hover:text-white transition-colors"
                        >
                            Nos engagements
                        </a>
                        <a
                            href="#vision"
                            onClick={(e) => handleNavClick(e, '#vision')}
                            className="text-xs font-semibold tracking-wide text-gray-300 hover:text-white transition-colors"
                        >
                            Notre vision
                        </a>

                    </nav>

                    {/* Contact Action Pill Button (Desktop) & Mobile Toggle */}
                    <div className="flex items-center gap-4">
                        <a
                            href="#contact"
                            onClick={(e) => handleNavClick(e, '#contact')}
                            className="hidden sm:inline-flex glass-pill items-center gap-2.5 px-4 py-2 text-xs font-medium tracking-wide text-white hover:border-alsa-blue/50 hover:bg-white/5 rounded-full transition-all duration-200"
                        >
                            <svg
                                className="w-3.5 h-3.5 text-gray-300"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                />
                            </svg>
                            <span>Nous contacter</span>
                        </a>

                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden text-white p-2 focus:outline-none"
                            aria-label="Toggle menu"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {mobileMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden absolute top-full left-0 right-0 bg-alsa-black/95 backdrop-blur-lg border-b border-white/10 shadow-2xl p-4 flex flex-col gap-2">
                    {[
                        { href: '#hero', label: 'Accueil' },
                        { href: '#about', label: 'À propos' },
                        { href: '#products', label: 'Nos produits' },
                        { href: '#engagements', label: 'Nos engagements' },
                        { href: '#vision', label: 'Notre vision' },
                        { href: '#contact', label: 'Contact' },
                    ].map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            onClick={(e) => handleNavClick(e, link.href)}
                            className="text-sm font-semibold tracking-wide text-white px-4 py-3 rounded-lg hover:bg-white/5 transition-colors"
                        >
                            {link.label}
                        </a>
                    ))}
                </div>
            )}
        </header>
    );
}
