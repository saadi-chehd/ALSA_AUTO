import React from 'react';

export default function Footer() {
    return (
        <footer id="contact" className="border-t border-white/10 bg-alsa-black text-gray-400 py-16 relative z-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-12 border-b border-white/5">
                    {/* Brand & Activity */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-alsa-copper to-amber-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-alsa-copper/20">
                                A
                            </div>
                            <span className="text-xl font-bold tracking-wider text-white">
                                SARL ALSA AUTO
                            </span>
                        </div>
                        <p className="text-sm text-gray-400 leading-relaxed">
                            Importation, commercialisation et distribution de pièces de rechange automobiles.
                        </p>
                        <div className="pt-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-gray-300 uppercase">
                            <span className="text-alsa-copper">Qualité</span>
                            <span>•</span>
                            <span className="text-gray-100">Fiabilité</span>
                            <span>•</span>
                            <span className="text-alsa-copper">Disponibilité</span>
                        </div>
                    </div>

                    {/* Featured Product Line */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-white">
                            Gamme en Vedette
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li className="text-gray-300 font-medium flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-alsa-copper"></span>
                                Système de Freinage OMTECHT
                            </li>
                            <li className="text-gray-400 text-xs">
                                Disques, plaquettes et composants de freinage automobile.
                            </li>
                        </ul>
                    </div>

                    {/* Activity & Presence */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-white">
                            Réseau de Distribution
                        </h4>
                        <p className="text-sm text-gray-400 leading-relaxed">
                            Approvisionnement régulier et distribution dédiée aux professionnels de l'automobile et de la pièce détachée.
                        </p>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/5 border border-white/10 text-xs text-gray-300">
                            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                            Distribution Active
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
                    <div>
                        © {new Date().getFullYear()} SARL ALSA AUTO. Tous droits réservés.
                    </div>
                    <div className="text-gray-500 text-xs">
                        Pièces de rechange automobiles • OMTECHT
                    </div>
                </div>
            </div>
        </footer>
    );
}
