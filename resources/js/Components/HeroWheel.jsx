import React, { forwardRef } from 'react';

/**
 * HeroWheel Component
 *
 * Cinematic automotive wheel & OMTECHT brake assembly inspired directly by the reference image.
 * Features:
 * - Deep concave gunmetal/matte alloy rim
 * - Multi-layer motion blur & high-detail spokes
 * - Cross-drilled & slotted high-carbon steel brake rotor
 * - Vibrant racing red 6-piston OMTECHT caliper positioned at 2-3 o'clock
 * - Realistic surrounding tire smoke/mist plumes and asphalt floor reflection
 * - Clean drop-in slot for photographic transparent asset (imageSrc)
 */
const HeroWheel = forwardRef(function HeroWheel(
    {
        imageSrc = null,
        className = '',
    },
    ref
) {
    return (
        <div
            ref={ref}
            className={`relative w-full h-full flex items-center justify-center select-none transform-gpu ${className}`}
            style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
        >
            {/* 1. ATMOSPHERIC SMOKE / TIRE MIST PLUMES */}
            <div className="absolute -inset-16 pointer-events-none overflow-visible">
                {/* Top-Right Smoke Cloud */}
                <div className="smoke-cloud-1 absolute top-[5%] right-[5%] w-[420px] h-[380px] rounded-full opacity-60 animate-pulse max-sm:opacity-35 max-sm:scale-75" style={{ animationDuration: '6s' }} />
                {/* Left Smoke Cloud wrapping around wheel */}
                <div className="smoke-cloud-2 absolute bottom-[10%] -left-[15%] w-[480px] h-[400px] rounded-full opacity-50 max-sm:opacity-30 max-sm:scale-75" />
                {/* Center Road Friction Mist */}
                <div className="absolute inset-0 bg-radial-smoke opacity-75 max-sm:opacity-40 blur-xl sm:blur-3xl pointer-events-none" />
            </div>

            {/* 2. OMTECHT BRAKE GLOW HIGHLIGHT */}
            <div
                id="omtecht-caliper-flare"
                className="absolute top-[28%] right-[10%] w-60 h-60 rounded-full bg-alsa-red/25 blur-xl sm:blur-3xl pointer-events-none transition-all duration-300"
            />

            {/* 3. WET ASPHALT GROUND REFLECTION BENEATH TIRE */}
            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-[85%] h-20 asphalt-reflection rounded-full blur-sm pointer-events-none" />

            {/* 4. WHEEL & BRAKE ASSEMBLY */}
            {imageSrc ? (
                /* Transparent photographic asset drop-in container */
                <div className="relative z-10 w-full h-full flex items-center justify-center">
                    <img
                        src={imageSrc}
                        alt="Roue et Frein OMTECHT - SARL ALSA AUTO"
                        className="w-full h-full object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.85)] sm:drop-shadow-[0_30px_60px_rgba(0,0,0,0.95)]"
                    />
                </div>
            ) : (
                /* Cinematic SVG Wheel & OMTECHT Caliper */
                <div className="relative z-10 w-full max-w-[580px] sm:max-w-[650px] lg:max-w-[740px] aspect-square flex items-center justify-center">

                    <svg
                        viewBox="0 0 800 800"
                        className="w-full h-full filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.85)] sm:drop-shadow-[0_35px_65px_rgba(0,0,0,0.98)]"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <defs>
                            {/* Deep Concave Rim Gradients */}
                            <radialGradient id="tireTread" cx="50%" cy="50%" r="50%">
                                <stop offset="82%" stopColor="#0B0D11" />
                                <stop offset="90%" stopColor="#14171F" />
                                <stop offset="95%" stopColor="#0E1015" />
                                <stop offset="100%" stopColor="#050608" />
                            </radialGradient>

                            <linearGradient id="steppedLip" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#64748B" />
                                <stop offset="20%" stopColor="#1E293B" />
                                <stop offset="50%" stopColor="#94A3B8" />
                                <stop offset="80%" stopColor="#0F172A" />
                                <stop offset="100%" stopColor="#475569" />
                            </linearGradient>

                            {/* Rotor Steel Disc Gradient */}
                            <radialGradient id="steelRotor" cx="50%" cy="50%" r="50%">
                                <stop offset="38%" stopColor="#181B22" />
                                <stop offset="46%" stopColor="#3B4252" />
                                <stop offset="52%" stopColor="#8892B0" />
                                <stop offset="70%" stopColor="#B4BDD4" />
                                <stop offset="82%" stopColor="#647196" />
                                <stop offset="92%" stopColor="#9AA5C4" />
                                <stop offset="100%" stopColor="#1E222D" />
                            </radialGradient>

                            {/* Spoke Gunmetal Gradient */}
                            <linearGradient id="gunmetalSpoke" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#475569" />
                                <stop offset="30%" stopColor="#1E293B" />
                                <stop offset="70%" stopColor="#0F172A" />
                                <stop offset="100%" stopColor="#334155" />
                            </linearGradient>

                            <linearGradient id="spokeEdgeGleam" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.8" />
                                <stop offset="100%" stopColor="#475569" stopOpacity="0.2" />
                            </linearGradient>

                            {/* Racing Red OMTECHT Caliper Gradient */}
                            <linearGradient id="racingRedCaliper" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#FF334B" />
                                <stop offset="25%" stopColor="#E61E2B" />
                                <stop offset="65%" stopColor="#A80D17" />
                                <stop offset="100%" stopColor="#5E060C" />
                            </linearGradient>

                            <linearGradient id="caliperTopGlint" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#FFA3AA" />
                                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.9" />
                                <stop offset="100%" stopColor="#FF4D5E" />
                            </linearGradient>

                            {/* Cross-Drilled Holes Pattern */}
                            <pattern id="rotorHoles" x="0" y="0" width="36" height="36" patternUnits="userSpaceOnUse">
                                <circle cx="8" cy="8" r="2.8" fill="#0C0E14" stroke="#475569" strokeWidth="0.8" />
                                <circle cx="26" cy="22" r="2.8" fill="#0C0E14" stroke="#475569" strokeWidth="0.8" />
                            </pattern>

                            {/* Motion Blur Spoke Filter */}
                            <filter id="motionBlurSpokes" x="-20%" y="-20%" width="140%" height="140%">
                                <feGaussianBlur in="SourceGraphic" stdDeviation="4 1" />
                            </filter>
                        </defs>

                        {/* 1. TIRE CASING & TREAD */}
                        <circle cx="400" cy="400" r="392" fill="url(#tireTread)" stroke="#11141B" strokeWidth="6" />
                        <circle cx="400" cy="400" r="384" stroke="#2D3748" strokeWidth="3" strokeDasharray="14 12" opacity="0.45" />
                        <circle cx="400" cy="400" r="372" stroke="#0E121A" strokeWidth="3" />
                        <circle cx="400" cy="400" r="312" fill="#090B0E" stroke="url(#steppedLip)" strokeWidth="8" />

                        {/* 2. INNER CONCAVE BARREL */}
                        <circle cx="400" cy="400" r="298" fill="#0D1017" stroke="#252D3D" strokeWidth="4" />

                        {/* 3. ROTATING ROTOR & SPOKES CONTAINER (Animatable by GSAP) */}
                        <g id="wheel-rotor-group">
                            {/* Steel Brake Rotor */}
                            <circle cx="400" cy="400" r="256" fill="url(#steelRotor)" stroke="#64748B" strokeWidth="2.5" />
                            {/* Machined Friction Rings */}
                            <circle cx="400" cy="400" r="248" stroke="#334155" strokeWidth="1.5" opacity="0.7" />
                            <circle cx="400" cy="400" r="236" stroke="#64748B" strokeWidth="1" opacity="0.6" />
                            <circle cx="400" cy="400" r="222" stroke="#1E293B" strokeWidth="1.8" opacity="0.7" />
                            <circle cx="400" cy="400" r="206" stroke="#475569" strokeWidth="1.2" opacity="0.6" />
                            <circle cx="400" cy="400" r="188" stroke="#334155" strokeWidth="1" opacity="0.5" />

                            {/* Cross-Drilled Holes Overlay */}
                            <circle cx="400" cy="400" r="246" fill="url(#rotorHoles)" opacity="0.9" />

                            {/* Curved Rotor Cooling Vanes */}
                            <g stroke="#181D26" strokeWidth="3" opacity="0.8" strokeLinecap="round">
                                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                                    <path
                                        key={deg}
                                        d="M 400 170 Q 422 198 412 226"
                                        transform={`rotate(${deg} 400 400)`}
                                    />
                                ))}
                            </g>

                            {/* Black Anodized Rotor Hat */}
                            <circle cx="400" cy="400" r="142" fill="#12151E" stroke="#3B4252" strokeWidth="3" />
                            <circle cx="400" cy="400" r="134" stroke="#0B0D12" strokeWidth="2" />
                        </g>

                        {/* 4. RACING RED OMTECHT 6-PISTON CALIPER (POSITIONED AT 2 TO 3 O'CLOCK LIKE REFERENCE) */}
                        <g id="omtecht-caliper-assembly" className="filter drop-shadow-[0_16px_32px_rgba(0,0,0,0.9)]">
                            {/* Caliper Back Bracket */}
                            <path
                                d="M 470 180 Q 560 250 560 440 L 500 445 Q 495 280 435 210 Z"
                                fill="#260407"
                                stroke="#120204"
                                strokeWidth="2"
                            />

                            {/* Main High-Performance Red Caliper Body */}
                            <path
                                d="M 475 190 
                                   C 565 240, 600 320, 595 440 
                                   C 592 505, 560 545, 520 550 
                                   L 485 520 
                                   C 515 480, 525 430, 520 370 
                                   C 515 290, 480 240, 440 215 
                                   Z"
                                fill="url(#racingRedCaliper)"
                                stroke="#FF6B7A"
                                strokeWidth="2.5"
                            />

                            {/* Top Metallic Glint Edge */}
                            <path
                                d="M 485 205 C 570 260, 590 340, 580 445"
                                stroke="url(#caliperTopGlint)"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                opacity="0.95"
                            />

                            {/* 3 Dual Piston Housings (6-Piston Caliper) */}
                            <circle cx="535" cy="275" r="18" fill="#800A12" stroke="#FFA3AA" strokeWidth="1.5" />
                            <circle cx="535" cy="275" r="9" fill="#3D0307" />

                            <circle cx="548" cy="360" r="20" fill="#800A12" stroke="#FFA3AA" strokeWidth="1.5" />
                            <circle cx="548" cy="360" r="10" fill="#3D0307" />

                            <circle cx="535" cy="445" r="18" fill="#800A12" stroke="#FFA3AA" strokeWidth="1.5" />
                            <circle cx="535" cy="445" r="9" fill="#3D0307" />

                            {/* Hardware Pins & Fluid Crossover Line */}
                            <circle cx="495" cy="215" r="4.5" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
                            <circle cx="505" cy="520" r="4.5" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
                            <path d="M 525 240 L 535 480" stroke="#CBD5E1" strokeWidth="1.8" opacity="0.6" />

                            {/* OMTECHT BOLD VERTICAL/CURVED RACING LETTERING */}
                            <g transform="translate(554, 380) rotate(88)">
                                <text
                                    x="0"
                                    y="0"
                                    textAnchor="middle"
                                    fill="#FFFFFF"
                                    fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
                                    fontSize="26"
                                    fontWeight="900"
                                    letterSpacing="4.5"
                                    className="filter drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
                                >
                                    OMTECHT
                                </text>
                            </g>
                        </g>

                        {/* 5. 5-TWIN-SPOKE ALLOY RIM (WITH MOTION BLUR & CRISP OVERLAY) */}
                        <g id="wheel-spokes-group">
                            {/* Motion Blur Spoke Trail (creates realistic spinning sensation) */}
                            <g filter="url(#motionBlurSpokes)" opacity="0.65">
                                {[0, 72, 144, 216, 288].map((deg) => (
                                    <g key={`blur-${deg}`} transform={`rotate(${deg + 12} 400 400)`}>
                                        <path
                                            d="M 380 320 L 360 135 L 435 135 L 415 320 Z"
                                            fill="#1E293B"
                                        />
                                    </g>
                                ))}
                            </g>

                            {/* Crisp Machined Gunmetal Spokes */}
                            {[0, 72, 144, 216, 288].map((deg) => (
                                <g key={`spoke-${deg}`} transform={`rotate(${deg} 400 400)`}>
                                    {/* Main Spoke Body */}
                                    <path
                                        d="M 380 320 L 358 135 C 362 125, 375 122, 385 122 L 392 318 Z"
                                        fill="url(#gunmetalSpoke)"
                                        stroke="#1E293B"
                                        strokeWidth="1.5"
                                    />
                                    {/* Left Spoke Gleam */}
                                    <path
                                        d="M 360 135 L 382 316"
                                        stroke="url(#spokeEdgeGleam)"
                                        strokeWidth="1.8"
                                    />

                                    {/* Right Twin Sub-Spoke */}
                                    <path
                                        d="M 408 318 L 415 122 C 425 122, 438 125, 442 135 L 420 320 Z"
                                        fill="url(#gunmetalSpoke)"
                                        stroke="#1E293B"
                                        strokeWidth="1.5"
                                    />
                                    {/* Right Spoke Gleam */}
                                    <path
                                        d="M 438 135 L 418 316"
                                        stroke="url(#spokeEdgeGleam)"
                                        strokeWidth="1.8"
                                    />

                                    {/* Center Window Cutout */}
                                    <path
                                        d="M 390 142 L 410 142 L 404 275 L 396 275 Z"
                                        fill="#07090D"
                                        opacity="0.95"
                                    />
                                </g>
                            ))}
                        </g>

                        {/* 6. CENTER HUB & BOLTS */}
                        <circle cx="400" cy="400" r="86" fill="#141822" stroke="#475569" strokeWidth="3" />
                        <circle cx="400" cy="400" r="78" stroke="#1E293B" strokeWidth="2" />

                        {/* 5 Wheel Lug Nuts */}
                        {[0, 72, 144, 216, 288].map((deg) => (
                            <g key={`nut-${deg}`} transform={`rotate(${deg} 400 400)`}>
                                <circle cx="400" cy="342" r="10.5" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
                                <polygon
                                    points="400,336 406,340 406,346 400,350 394,346 394,340"
                                    fill="#CBD5E1"
                                    stroke="#1E293B"
                                    strokeWidth="1"
                                />
                            </g>
                        ))}

                        {/* Center Cap with Red Automotive Ring */}
                        <circle cx="400" cy="400" r="44" fill="#0A0C10" stroke="#64748B" strokeWidth="2.5" />
                        <circle cx="400" cy="400" r="39" stroke="#E61E2B" strokeWidth="1.5" opacity="0.85" />
                        <circle cx="400" cy="400" r="18" fill="#1A1E29" stroke="#94A3B8" strokeWidth="1" />
                        <polygon
                            points="400,388 404,396 412,400 404,404 400,412 396,404 388,400 396,396"
                            fill="#E61E2B"
                        />
                    </svg>

                    {/* Asset Slot Indicator Badge (Subtle & clean) */}
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-alsa-black/90 border border-white/10 text-[9px] uppercase tracking-widest text-gray-400 opacity-60 hover:opacity-100 transition-opacity">
                        Slot Asset Réel (PNG Transparent)
                    </div>
                </div>
            )}
        </div>
    );
});

export default HeroWheel;
