@extends('admin.layout')

@section('title', 'Modifier la catégorie')
@section('page-title', 'Modifier la catégorie')
@section('page-subtitle', 'Modification de ' . $category->name)

@section('content')

<div class="max-w-2xl bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8">
    <form action="{{ route('admin.categories.update', $category) }}" method="POST">
        @csrf
        @method('PUT')

        <div class="mb-5">
            <label for="name" class="block text-sm font-medium text-gray-300 mb-2">Nom de la catégorie</label>
            <input type="text" name="name" id="name" value="{{ old('name', $category->name) }}" required 
                   class="w-full bg-[#1e222d] border border-white/[0.06] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-alsa-red focus:ring-1 focus:ring-alsa-red transition-colors">
            @error('name')
                <p class="text-red-400 text-xs mt-1">{{ $message }}</p>
            @enderror
        </div>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-8">
            <button type="submit" class="w-full sm:w-auto bg-alsa-red hover:bg-alsa-red-d text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors text-center justify-center">
                Mettre à jour
            </button>
            <a href="{{ route('admin.categories.index') }}" class="w-full sm:w-auto px-5 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors text-center justify-center">
                Annuler
            </a>
        </div>
    </form>
</div>

@endsection
