@extends('admin.layout')

@section('title', $product->name)
@section('page-title', $product->name)
@section('page-subtitle', 'Détails du produit')

@section('content')
    @php($isOmtecht = strtolower(trim($product->brand)) === 'omtecht')

    <div class="max-w-5xl bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8">
        <div class="flex flex-col md:flex-row gap-6 lg:gap-10">
            <div class="w-full md:w-72 h-64 rounded-xl bg-white flex items-center justify-center overflow-hidden shrink-0">
                @if($product->image_url)
                    <img src="{{ $product->image_url }}" alt="{{ $product->name }}" class="max-w-full max-h-full object-contain p-4">
                @else
                    <span class="text-gray-400">Aucune image</span>
                @endif
            </div>

            <div class="flex-1 min-w-0">
                <div class="flex flex-wrap items-start justify-between gap-4 mb-6">
                    <div>
                        <p class="text-sm text-gray-400">{{ $product->brand }}</p>
                        <h1 class="text-2xl font-bold text-white mt-1">{{ $product->name }}</h1>
                    </div>
                    <span class="px-3 py-1 rounded-full text-xs font-semibold uppercase {{ $product->is_active ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-500/15 text-gray-400' }}">
                        {{ $product->is_active ? 'Actif' : 'Inactif' }}
                    </span>
                </div>

                <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                    <div>
                        <dt class="text-xs uppercase tracking-wide text-gray-500">{{ $isOmtecht ? 'REF-OMTECHT' : 'Référence' }}</dt>
                        <dd class="text-sm text-gray-200 mt-1">{{ $product->part_number ?: '—' }}</dd>
                    </div>
                    @if($isOmtecht)
                        <div>
                            <dt class="text-xs uppercase tracking-wide text-gray-500">REF GDB</dt>
                            <dd class="text-sm text-gray-200 mt-1">{{ $product->ref_gdb ?: '—' }}</dd>
                        </div>
                        <div>
                            <dt class="text-xs uppercase tracking-wide text-gray-500">REF OEM</dt>
                            <dd class="text-sm text-gray-200 mt-1">{{ $product->ref_oem ?: '—' }}</dd>
                        </div>
                    @endif
                    <div>
                        <dt class="text-xs uppercase tracking-wide text-gray-500">Catégorie</dt>
                        <dd class="text-sm text-gray-200 mt-1">{{ $product->categoryRelation?->name ?? $product->category ?? '—' }}</dd>
                    </div>
                    @if($product->description)
                        <div class="sm:col-span-2">
                            <dt class="text-xs uppercase tracking-wide text-gray-500">Description</dt>
                            <dd class="text-sm text-gray-200 mt-1 whitespace-pre-line">{{ $product->description }}</dd>
                        </div>
                    @endif
                </dl>

                <div class="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t border-white/[0.06]">
                    <a href="{{ route('admin.products.edit', $product) }}" class="bg-alsa-red hover:bg-alsa-red-d text-white px-5 py-2.5 rounded-lg text-sm font-medium text-center">Modifier le produit</a>
                    <a href="{{ route('admin.products.index') }}" class="px-5 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/[0.05] text-center">Retour aux produits</a>
                </div>
            </div>
        </div>
    </div>
@endsection
