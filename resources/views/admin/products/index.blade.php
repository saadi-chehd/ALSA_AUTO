@extends('admin.layout')

@section('title', 'Produits')
@section('page-title', 'Produits')
@section('page-subtitle', 'Gérer les produits du catalogue')

@section('content')

<div class="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
    <!-- Filter/Search -->
    <form action="{{ route('admin.products.index') }}" method="GET" class="flex flex-wrap items-center gap-2 sm:gap-3 flex-1">
        <input type="text" name="search" value="{{ request('search') }}" placeholder="Rechercher..." 
               class="bg-[#13161f] border border-white/[0.06] rounded-lg px-3 sm:px-4 py-2 text-sm text-white focus:outline-none focus:border-alsa-red transition-colors w-full sm:w-auto flex-1 min-w-[140px]">
        
        <select name="category_id" class="bg-[#13161f] border border-white/[0.06] rounded-lg px-3 sm:px-4 py-2 text-sm text-white focus:outline-none focus:border-alsa-red transition-colors w-full sm:w-auto flex-1 min-w-[130px]">
            <option value="">Toutes les catégories</option>
            @foreach($categories as $category)
                <option value="{{ $category->id }}" {{ request('category_id') == $category->id ? 'selected' : '' }}>
                    {{ $category->name }}
                </option>
            @endforeach
        </select>

        <select name="brand" class="bg-[#13161f] border border-white/[0.06] rounded-lg px-3 sm:px-4 py-2 text-sm text-white focus:outline-none focus:border-alsa-red transition-colors w-full sm:w-auto flex-1 min-w-[130px]">
            <option value="">Toutes les marques</option>
            @foreach($brands as $brand)
                <option value="{{ $brand }}" {{ request('brand') === $brand ? 'selected' : '' }}>
                    {{ $brand }}
                </option>
            @endforeach
        </select>

        <select name="is_active" class="bg-[#13161f] border border-white/[0.06] rounded-lg px-3 sm:px-4 py-2 text-sm text-white focus:outline-none focus:border-alsa-red transition-colors w-full sm:w-auto flex-1 min-w-[110px]">
            <option value="">Tous les statuts</option>
            <option value="1" {{ request('is_active') === '1' ? 'selected' : '' }}>Actifs</option>
            <option value="0" {{ request('is_active') === '0' ? 'selected' : '' }}>Inactifs</option>
        </select>

        <div class="flex items-center gap-2 w-full sm:w-auto">
            <button type="submit" class="flex-1 sm:flex-initial bg-[#1e222d] hover:bg-[#252a38] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors text-center justify-center">
                Filtrer
            </button>
            
            @if(request()->anyFilled(['search', 'category_id', 'brand', 'is_active']))
                <a href="{{ route('admin.products.index') }}" class="text-gray-400 hover:text-white text-sm flex items-center px-2">Effacer</a>
            @endif
        </div>
    </form>

    <a href="{{ route('admin.products.create') }}" class="w-full sm:w-auto bg-alsa-red hover:bg-alsa-red-d text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap text-center justify-center">
        + Ajouter un produit
    </a>
</div>

<div class="bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl overflow-hidden max-w-full">
    @if($products->count() > 0)
        <div class="overflow-x-auto w-full" style="-webkit-overflow-scrolling: touch;">
            <table class="w-full text-left text-sm admin-table min-w-[650px]">
                <thead class="bg-[#1e222d] border-b border-white/[0.06] text-gray-400">
                    <tr>
                        <th class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium">Produit</th>
                        <th class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium">Marque</th>
                        <th class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium">Catégorie</th>
                        <th class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium">Statut</th>
                        <th class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-white/[0.06] text-gray-300">
                    @foreach($products as $product)
                        <tr>
                            <td class="px-4 sm:px-6 py-3.5 sm:py-4">
                                <div class="flex items-center gap-3 sm:gap-4">
                                    <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden bg-white flex-shrink-0 border border-white/[0.1]">
                                        @if($product->image)
                                            <img src="{{ $product->image_url }}" alt="{{ $product->name }}" class="w-full h-full object-contain p-1">
                                        @else
                                            <div class="w-full h-full flex items-center justify-center text-gray-400">
                                                —
                                            </div>
                                        @endif
                                    </div>
                                    <div class="min-w-0">
                                        <p class="font-medium text-white truncate max-w-[200px] sm:max-w-none">{{ $product->name }}</p>
                                        <p class="text-xs text-gray-500 truncate">{{ $product->part_number ?? '—' }}</p>
                                        @if($product->ref_gdb || $product->ref_oem)
                                            <p class="text-[11px] text-gray-500 truncate">GDB: {{ $product->ref_gdb ?? '—' }} · OEM: {{ $product->ref_oem ?? '—' }}</p>
                                        @endif
                                    </div>
                                </div>
                            </td>
                            <td class="px-4 sm:px-6 py-3.5 sm:py-4 whitespace-nowrap">{{ $product->brand }}</td>
                            <td class="px-4 sm:px-6 py-3.5 sm:py-4 whitespace-nowrap">{{ $product->category?->name ?? $product->category ?? '—' }}</td>
                            <td class="px-4 sm:px-6 py-3.5 sm:py-4 whitespace-nowrap">
                                @if($product->is_active)
                                    <span class="px-2 py-0.5 sm:py-1 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 uppercase">Actif</span>
                                @else
                                    <span class="px-2 py-0.5 sm:py-1 rounded-full text-[10px] font-semibold bg-gray-500/15 text-gray-400 uppercase">Inactif</span>
                                @endif
                            </td>
                            <td class="px-4 sm:px-6 py-3.5 sm:py-4 text-right whitespace-nowrap">
                                <div class="flex items-center justify-end gap-3">
                                    <a href="{{ route('admin.products.edit', $product) }}" class="text-blue-400 hover:text-blue-300 transition-colors p-1">Modifier</a>
                                    <form action="{{ route('admin.products.destroy', $product) }}" method="POST" onsubmit="return confirm('Supprimer ce produit ?')">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="text-red-400 hover:text-red-300 transition-colors p-1">Supprimer</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
        <div class="px-4 sm:px-6 py-4 border-t border-white/[0.06] overflow-x-auto">
            {{ $products->links() }}
        </div>
    @else
        <div class="py-16 text-center">
            <div class="w-12 h-12 rounded-2xl bg-[#1e222d] flex items-center justify-center mx-auto mb-4">
                <svg class="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4"/>
                </svg>
            </div>
            <p class="text-gray-500 mb-4">Aucun produit trouvé.</p>
            <a href="{{ route('admin.products.create') }}" class="inline-flex bg-alsa-red text-white px-4 py-2 rounded-lg text-sm font-medium">
                Ajouter un produit
            </a>
        </div>
    @endif
</div>

@endsection
