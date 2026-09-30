<!DOCTYPE html>
<html lang="fr" class="h-full">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Admin') — ALSA AUTO</title>
    <meta name="description" content="ALSA AUTO Admin Panel — Product & Category Management">

    <!-- Google Fonts: Inter -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">

    <!-- Tailwind CSS CDN (admin-only, does not affect Inertia/React bundle) -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'system-ui', 'sans-serif'],
                    },
                    colors: {
                        alsa: {
                            red:      '#e61e2b',
                            'red-d':  '#b0121c',
                            dark:     '#0d0f14',
                            card:     '#13161f',
                            steel:    '#1e222d',
                            silver:   '#c2c7d0',
                            amber:    '#f59e0b',
                        },
                    },
                },
            },
        }
    </script>

    <style>
        body { font-family: 'Inter', system-ui, sans-serif; }

        .sidebar-link {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.625rem 1rem;
            border-radius: 0.5rem;
            font-size: 0.875rem;
            font-weight: 500;
            color: #9ca3af;
            transition: all 0.15s ease;
            text-decoration: none;
        }
        .sidebar-link:hover {
            color: #f9fafb;
            background: rgba(255,255,255,0.06);
        }
        .sidebar-link.active {
            color: #f9fafb;
            background: rgba(230, 30, 43, 0.15);
            border-left: 3px solid #e61e2b;
            padding-left: calc(1rem - 3px);
        }
        .sidebar-link svg { flex-shrink: 0; }

        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0d0f14; }
        ::-webkit-scrollbar-thumb { background: #1e222d; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #2d3344; }

        /* Flash message animation */
        @keyframes slideDown {
            from { opacity: 0; transform: translateY(-10px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        .flash-msg { animation: slideDown 0.3s ease forwards; }

        /* Table hover */
        .admin-table tbody tr { transition: background 0.1s ease; }
        .admin-table tbody tr:hover { background: rgba(255,255,255,0.025); }
    </style>
</head>
<body class="h-full bg-[#07080a] text-gray-100 flex min-h-screen overflow-x-hidden">

    <!-- ================================================================
         MOBILE SIDEBAR BACKDROP
         ================================================================ -->
    <div id="sidebar-backdrop"
         onclick="toggleSidebar(false)"
         class="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 hidden lg:hidden transition-opacity"
         aria-hidden="true"></div>

    <!-- ================================================================
         SIDEBAR
         ================================================================ -->
    <aside id="admin-sidebar"
           class="fixed inset-y-0 left-0 w-64 bg-[#0d0f14] border-r border-white/[0.06] flex flex-col z-50 overflow-y-auto transform -translate-x-full lg:translate-x-0 transition-transform duration-300 ease-in-out">

        <!-- Logo & Mobile Close -->
        <div class="px-6 py-5 border-b border-white/[0.06] flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-alsa-red flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z"/>
                    </svg>
                </div>
                <div>
                    <p class="text-sm font-bold text-white tracking-wide">ALSA AUTO</p>
                    <p class="text-[10px] text-gray-500 uppercase tracking-widest">Admin Panel</p>
                </div>
            </div>

            <!-- Close button for mobile -->
            <button type="button"
                    onclick="toggleSidebar(false)"
                    class="lg:hidden p-1.5 -mr-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                    aria-label="Fermer le menu">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                </svg>
            </button>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 px-3 py-4 space-y-1">
            <p class="px-3 pt-2 pb-1 text-[10px] font-semibold text-gray-600 uppercase tracking-widest">Menu</p>

            <a href="{{ route('admin.dashboard') }}"
               class="sidebar-link {{ request()->routeIs('admin.dashboard') ? 'active' : '' }}">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 018.25 20.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/>
                </svg>
                Tableau de bord
            </a>

            <a href="{{ route('admin.products.index') }}"
               class="sidebar-link {{ request()->routeIs('admin.products.*') ? 'active' : '' }}">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/>
                </svg>
                Produits
            </a>

            <a href="{{ route('admin.categories.index') }}"
               class="sidebar-link {{ request()->routeIs('admin.categories.*') ? 'active' : '' }}">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z"/>
                </svg>
                Catégories
            </a>

            <div class="pt-4">
                <p class="px-3 pb-1 text-[10px] font-semibold text-gray-600 uppercase tracking-widest">Compte</p>

                <a href="{{ route('profile.edit') }}"
                   class="sidebar-link {{ request()->routeIs('profile.*') ? 'active' : '' }}">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round"
                              d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
                    </svg>
                    Profil
                </a>

                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit" class="sidebar-link w-full text-left">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"/>
                        </svg>
                        Déconnexion
                    </button>
                </form>
            </div>
        </nav>

        <!-- View Public Site link -->
        <div class="px-3 pb-4 border-t border-white/[0.06] pt-4">
            <a href="{{ url('/') }}"
               target="_blank"
               class="sidebar-link text-alsa-red hover:text-alsa-red">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"/>
                </svg>
                Voir le site public
            </a>
        </div>
    </aside>

    <!-- ================================================================
         MAIN CONTENT AREA
         ================================================================ -->
    <div class="flex-1 lg:ml-64 ml-0 flex flex-col min-h-screen min-w-0 w-full overflow-x-hidden">

        <!-- Top bar -->
        <header class="sticky top-0 z-30 bg-[#0d0f14]/90 backdrop-blur border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
                <!-- Hamburger button for mobile -->
                <button type="button"
                        onclick="toggleSidebar(true)"
                        class="lg:hidden p-2 -ml-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-colors focus:outline-none"
                        aria-label="Ouvrir le menu">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"/>
                    </svg>
                </button>

                <div class="min-w-0">
                    <h1 class="text-base sm:text-lg font-semibold text-white truncate">@yield('page-title', 'Admin')</h1>
                    <p class="text-[11px] sm:text-xs text-gray-500 truncate">@yield('page-subtitle', 'ALSA AUTO — Panneau d\'administration')</p>
                </div>
            </div>

            <div class="flex items-center gap-3 flex-shrink-0">
                <div class="text-right hidden sm:block">
                    <p class="text-sm font-medium text-white">{{ auth()->user()->name }}</p>
                    <p class="text-xs text-alsa-red">Administrateur</p>
                </div>
                <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-alsa-red flex items-center justify-center text-white font-semibold text-xs sm:text-sm">
                    {{ strtoupper(substr(auth()->user()->name, 0, 1)) }}
                </div>
            </div>
        </header>

        <!-- Flash Messages -->
        @if(session('success'))
            <div class="flash-msg mx-4 sm:mx-6 lg:mx-8 mt-4 sm:mt-5 flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 sm:px-5 py-3.5 rounded-xl text-sm font-medium">
                <svg class="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <span>{{ session('success') }}</span>
            </div>
        @endif

        @if(session('error'))
            <div class="flash-msg mx-4 sm:mx-6 lg:mx-8 mt-4 sm:mt-5 flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-400 px-4 sm:px-5 py-3.5 rounded-xl text-sm font-medium">
                <svg class="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
                </svg>
                <span>{{ session('error') }}</span>
            </div>
        @endif

        @if(session('warning'))
            <div class="flash-msg mx-4 sm:mx-6 lg:mx-8 mt-4 sm:mt-5 flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 px-4 sm:px-5 py-3.5 rounded-xl text-sm font-medium">
                <svg class="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
                </svg>
                <span>{{ session('warning') }}</span>
            </div>
        @endif

        <!-- Page Content -->
        <main class="flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-8 min-w-0 max-w-full">
            @yield('content')
        </main>

        <!-- Footer -->
        <footer class="px-4 sm:px-6 lg:px-8 py-4 border-t border-white/[0.04] text-center text-xs text-gray-600">
            ALSA AUTO Admin Panel &mdash; {{ date('Y') }}
        </footer>
    </div>

    <script>
        function toggleSidebar(show) {
            const sidebar = document.getElementById('admin-sidebar');
            const backdrop = document.getElementById('sidebar-backdrop');
            if (!sidebar || !backdrop) return;

            if (show) {
                sidebar.classList.remove('-translate-x-full');
                backdrop.classList.remove('hidden');
                document.body.classList.add('overflow-hidden', 'lg:overflow-auto');
            } else {
                sidebar.classList.add('-translate-x-full');
                backdrop.classList.add('hidden');
                document.body.classList.remove('overflow-hidden', 'lg:overflow-auto');
            }
        }

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                toggleSidebar(false);
            }
        });
    </script>

    @stack('scripts')
</body>
</html>
