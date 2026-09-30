@extends('admin.layout')

@section('title', 'Catégories')
@section('page-title', 'Catégories')
@section('page-subtitle', 'Gérer les catégories de produits')

@section('content')

<div class="mb-6 flex justify-end">
    <a
        href="{{ route('admin.categories.create') }}"
        class="w-full sm:w-auto bg-alsa-red hover:bg-alsa-red-d text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors text-center justify-center"
    >
        + Ajouter une catégorie
    </a>
</div>

<div class="bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl overflow-hidden max-w-full">

@if($categories->count() > 0)

    <div class="overflow-x-auto w-full" style="-webkit-overflow-scrolling: touch;">
        <table class="w-full text-left text-sm admin-table min-w-[420px]">

            <thead class="bg-[#1e222d] border-b border-white/[0.06] text-gray-400">
                <tr>
                    <th class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium">Nom</th>
                    <th class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium">Produits</th>
                    <th class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium text-right">Actions</th>
                </tr>
            </thead>

            <tbody class="divide-y divide-white/[0.06] text-gray-300">

                @foreach($categories as $category)

                    <tr>

                        <!-- Nom -->
                        <td class="px-4 sm:px-6 py-3.5 sm:py-4 font-medium text-white">
                            {{ $category->name }}
                        </td>

                        <!-- Nombre de produits -->
                        <td class="px-4 sm:px-6 py-3.5 sm:py-4 whitespace-nowrap">
                            <span class="bg-gray-800 text-gray-300 py-1 px-2.5 rounded text-xs">
                                {{ $category->products_count }}
                            </span>
                        </td>

                        <!-- Actions -->
                        <td class="px-4 sm:px-6 py-3.5 sm:py-4 text-right whitespace-nowrap">
                            <div class="flex items-center justify-end gap-3">

                                <a
                                    href="{{ route('admin.categories.edit', $category) }}"
                                    class="text-blue-400 hover:text-blue-300 transition-colors p-1"
                                >
                                    Modifier
                                </a>

                                <form
                                    action="{{ route('admin.categories.destroy', $category) }}"
                                    method="POST"
                                    onsubmit="return confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')"
                                >
                                    @csrf
                                    @method('DELETE')

                                    <button
                                        type="submit"
                                        class="text-red-400 hover:text-red-300 transition-colors p-1"
                                    >
                                        Supprimer
                                    </button>

                                </form>

                            </div>
                        </td>

                    </tr>

                @endforeach

            </tbody>

        </table>
    </div>

    <div class="px-4 sm:px-6 py-4 border-t border-white/[0.06] overflow-x-auto">
        {{ $categories->links() }}
    </div>

@else

    <div class="py-12 text-center text-gray-500">
        Aucune catégorie trouvée.
    </div>

@endif

</div>

@endsection
