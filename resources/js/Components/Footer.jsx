import React from 'react';

export default function Footer() {
    return (
        <footer
            id="contact"
            className="relative z-20 border-t border-white/10 bg-alsa-black text-gray-400 py-16"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-12 border-b border-white/5">

                    {/* Brand */}
                    <div className="space-y-5">
                        <div>
                            <h2 className="text-l font-black tracking-widest text-alsa-blue uppercase mb-3">
                                SARL
                            </h2>

                            <h3 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white uppercase">
                                ALSA AUTO
                            </h3>
                        </div>

                        <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
                            Importation, commercialisation et distribution
                            de pièces de rechange automobiles.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-widest">
                            <span className="text-alsa-red">Qualité</span>
                            <span className="text-gray-600">•</span>
                            <span className="text-white">Fiabilité</span>
                            <span className="text-gray-600">•</span>
                            <span className="text-alsa-red">Disponibilité</span>
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="space-y-5">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-white">
                            Navigation
                        </h4>

                        <ul className="space-y-3 text-sm">
                            <li>
                                <a
                                    href="/#hero"
                                    className="transition-colors hover:text-white"
                                >
                                    Accueil
                                </a>
                            </li>

                            <li>
                                <a
                                    href="/#about"
                                    className="transition-colors hover:text-white"
                                >
                                    À propos
                                </a>
                            </li>

                            <li>
                                <a
                                    href="/catalogue"
                                    className="transition-colors hover:text-white"
                                >
                                    Nos produits
                                </a>
                            </li>

                            <li>
                                <a
                                    href="#contact"
                                    className="transition-colors hover:text-white"
                                >
                                    Contact
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="space-y-5">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-white">
                            Contactez-nous
                        </h4>

                        <div className="space-y-5 text-sm">

                            {/* Address */}
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                                    Adresse
                                </p>

                                <p className="text-gray-300 leading-relaxed">
                                    Cité Laaroussi Hamoud N°64, Khraicia, Alger
                                    <br />
                                    Route Ouled Ibrahim, Hammadi,
                                    <br />
                                    Boumerdès, Algérie
                                </p>
                            </div>

                            {/* Phone */}
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                                    WhatsApp / Téléphone
                                </p>

                                <div className="space-y-1">
                                    <a
                                        href="tel:0551493218"
                                        className="block text-gray-300 transition-colors hover:text-alsa-red"
                                    >
                                        0551 49 32 18
                                    </a>

                                    <a
                                        href="tel:0560489583"
                                        className="block text-gray-300 transition-colors hover:text-alsa-red"
                                    >
                                        0560 48 95 83
                                    </a>

                                    <a
                                        href="tel:0560494655"
                                        className="block text-gray-300 transition-colors hover:text-alsa-red"
                                    >
                                        0560 49 46 55
                                    </a>
                                </div>
                            </div>

                            {/* Emails */}
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                                    E-mail
                                </p>

                                <div className="space-y-1">
                                    <a
                                        href="mailto:Alsa-auto@hotmail.com"
                                        className="block text-gray-300 transition-colors hover:text-alsa-red break-all"
                                    >
                                        Alsa-auto@hotmail.com
                                    </a>

                                    <a
                                        href="mailto:assistantealsaauto@gmail.com"
                                        className="block text-gray-300 transition-colors hover:text-alsa-red break-all"
                                    >
                                        assistantealsaauto@gmail.com
                                    </a>

                                    <a
                                        href="mailto:alsa.automobiles@gmail.com"
                                        className="block text-gray-300 transition-colors hover:text-alsa-red break-all"
                                    >
                                        alsa.automobiles@gmail.com
                                    </a>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">

                    <p>
                        © {new Date().getFullYear()} SARL ALSA AUTO.
                        Tous droits réservés.
                    </p>

                    <p className="text-gray-600">
                        Pièces de rechange automobiles
                    </p>

                </div>
            </div>
        </footer>
    );
}
