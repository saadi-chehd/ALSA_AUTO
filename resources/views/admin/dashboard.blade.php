@extends('admin.layout')

@section('title', 'Tableau de bord')
@section('page-title', 'Tableau de bord')
@section('page-subtitle', 'Bienvenue, ' . auth()->user()->name . ' — vue d\'ensemble du catalogue')

@section('content'){{-- ================================================================
     STAT CARDS
     ================================================================ --}}
<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">

    {{-- Total Products --}}
    <div class="bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-5 col-span-1">
        <div class="flex items-center justify-between mb-2 sm:mb-3">
            <p class="text-[11px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider">Total produits</p>
            <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/>
                </svg>
            </div>
        </div>
        <p class="text-2xl sm:text-3xl font-bold text-white">{{ $stats['total_products'] }}</p>
        <p class="text-[11px] sm:text-xs text-gray-600 mt-0.5 sm:mt-1">dans le catalogue</p>
    </div>

    {{-- Active Products --}}
    <div class="bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-5 col-span-1">
        <div class="flex items-center justify-between mb-2 sm:mb-3">
            <p class="text-[11px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider">Actifs</p>
            <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            </div>
        </div>
        <p class="text-2xl sm:text-3xl font-bold text-white">{{ $stats['active_products'] }}</p>
        <p class="text-[11px] sm:text-xs text-gray-600 mt-0.5 sm:mt-1">visibles sur le site</p>
    </div>

    {{-- Inactive Products --}}
    <div class="bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-5 col-span-1">
        <div class="flex items-center justify-between mb-2 sm:mb-3">
            <p class="text-[11px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider">Inactifs</p>
            <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gray-500/10 flex items-center justify-center flex-shrink-0">
                <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"/>
                </svg>
            </div>
        </div>
        <p class="text-2xl sm:text-3xl font-bold text-white">{{ $stats['inactive_products'] }}</p>
        <p class="text-[11px] sm:text-xs text-gray-600 mt-0.5 sm:mt-1">masqués</p>
    </div>

    {{-- Categories --}}
    <div class="bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-5 col-span-1">
        <div class="flex items-center justify-between mb-2 sm:mb-3">
            <p class="text-[11px] sm:text-xs font-medium text-gray-500 uppercase tracking-wider">Catégories</p>
            <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z"/>
                </svg>
            </div>
        </div>
        <p class="text-2xl sm:text-3xl font-bold text-white">{{ $stats['total_categories'] }}</p>
        <p class="text-[11px] sm:text-xs text-gray-600 mt-0.5 sm:mt-1">catégories actives</p>
    </div>
</div>

{{-- ================================================================
     QUICK ACTIONS + RECENT PRODUCTS
     ================================================================ --}}
<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

    {{-- Quick Actions --}}
    <div class="bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-6">
        <h2 class="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Actions rapides</h2>
        <div class="space-y-3">
            <a href="{{ route('admin.products.create') }}"
               class="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-[#e61e2b] hover:bg-[#b0121c] text-white text-sm font-medium transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
                </svg>
                Ajouter un produit
            </a>
            <a href="{{ route('admin.products.index') }}"
               class="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-[#1e222d] hover:bg-[#252a38] text-gray-300 text-sm font-medium transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4"/>
                </svg>
                Gérer les produits
            </a>
            <a href="{{ route('admin.categories.index') }}"
               class="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-[#1e222d] hover:bg-[#252a38] text-gray-300 text-sm font-medium transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3zM6 6h.008v.008H6V6z"/>
                </svg>
                Gérer les catégories
            </a>
            <a href="{{ route('admin.categories.create') }}"
               class="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-[#1e222d] hover:bg-[#252a38] text-gray-300 text-sm font-medium transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
                </svg>
                Ajouter une catégorie
            </a>
        </div>
    </div>

    {{-- Recent Products --}}
    <div class="lg:col-span-2 bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-6 min-w-0">
        <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-semibold text-white uppercase tracking-wider">Produits récents</h2>
            <a href="{{ route('admin.products.index') }}"
               class="text-xs text-[#e61e2b] hover:text-[#b0121c] font-medium transition-colors">
                Voir tout →
            </a>
        </div>

        @if($recentProducts->count())
            <div class="space-y-2">
                @foreach($recentProducts as $product)
                    <div class="flex items-center gap-3 sm:gap-4 px-2 sm:px-3 py-2.5 sm:py-3 rounded-xl hover:bg-white/[0.03] transition-colors min-w-0">
                        {{-- Image --}}
                        <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-lg overflow-hidden bg-[#1e222d] flex-shrink-0">
                            @if($product->image)
                                <img src="{{ $product->image_url }}"
                                     alt="{{ $product->name }}"
                                     class="w-full h-full object-contain">
                            @else
                                <div class="w-full h-full flex items-center justify-center text-gray-600">
                                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"/>
                                    </svg>
                                </div>
                            @endif
                        </div>
                        {{-- Info --}}
                        <div class="flex-1 min-w-0">
                            <p class="text-xs sm:text-sm font-medium text-white truncate">{{ $product->name }}</p>
                            <p class="text-[11px] sm:text-xs text-gray-500 truncate">
                                {{ $product->brand }}
                                @if($product->categoryRelation)
                                    &middot; {{ $product->categoryRelation->name }}
                                @elseif($product->category)
                                    &middot; {{ $product->category }}
                                @endif
                            </p>
                        </div>
                        {{-- Status --}}
                        <div class="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                            @if($product->is_active)
                                <span class="px-2 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 uppercase tracking-wide">Actif</span>
                            @else
                                <span class="px-2 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-semibold bg-gray-500/15 text-gray-400 uppercase tracking-wide">Inactif</span>
                            @endif
                            {{-- Edit --}}
                            <a href="{{ route('admin.products.edit', $product) }}"
                               class="text-gray-500 hover:text-white transition-colors p-1"
                               aria-label="Modifier le produit">
                                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125"/>
                                </svg>
                            </a>
                        </div>
                    </div>
                @endforeach
            </div>
        @else
            <div class="py-12 text-center">
                <div class="w-12 h-12 rounded-2xl bg-[#1e222d] flex items-center justify-center mx-auto mb-4">
                    <svg class="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4"/>
                    </svg>
                </div>
                <p class="text-gray-500 text-sm">Aucun produit dans le catalogue.</p>
                <a href="{{ route('admin.products.create') }}"
                   class="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-[#e61e2b] hover:bg-[#b0121c] text-white text-sm font-medium transition-colors">
                    Ajouter le premier produit
                </a>
            </div>
        @endif
    </div>

</div>

@endsection
