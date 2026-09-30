<div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

<!-- Nom -->
<div class="md:col-span-2">
    <label class="block text-sm font-medium text-gray-300 mb-2">
        Nom du produit <span class="text-alsa-red">*</span>
    </label>

    <input
        type="text"
        name="name"
        value="{{ old('name', $product->name ?? '') }}"
        required
        class="w-full bg-[#1e222d] border border-white/[0.06] rounded-lg px-4 py-2.5 text-white focus:border-alsa-red focus:ring-1 focus:ring-alsa-red transition-colors"
    >

    @error('name')
        <p class="text-red-400 text-xs mt-1">{{ $message }}</p>
    @enderror
</div>


<!-- Marque -->
<div>
    <label class="block text-sm font-medium text-gray-300 mb-2">
        Marque <span class="text-alsa-red">*</span>
    </label>

    <input
        type="text"
        name="brand"
        value="{{ old('brand', $product->brand ?? '') }}"
        required
        class="w-full bg-[#1e222d] border border-white/[0.06] rounded-lg px-4 py-2.5 text-white focus:border-alsa-red focus:ring-1 focus:ring-alsa-red transition-colors"
    >

    @error('brand')
        <p class="text-red-400 text-xs mt-1">{{ $message }}</p>
    @enderror
</div>


<!-- Référence -->
<div>
    <label class="block text-sm font-medium text-gray-300 mb-2">
        Référence / Part Number
    </label>

    <input
        type="text"
        name="part_number"
        value="{{ old('part_number', $product->part_number ?? '') }}"
        class="w-full bg-[#1e222d] border border-white/[0.06] rounded-lg px-4 py-2.5 text-white focus:border-alsa-red focus:ring-1 focus:ring-alsa-red transition-colors"
    >

    @error('part_number')
        <p class="text-red-400 text-xs mt-1">{{ $message }}</p>
    @enderror
</div>


<!-- Catégorie -->
<div class="md:col-span-2">
    <label class="block text-sm font-medium text-gray-300 mb-2">
        Catégorie <span class="text-alsa-red">*</span>
    </label>

    <select
        name="category_id"
        required
        class="w-full bg-[#1e222d] border border-white/[0.06] rounded-lg px-4 py-2.5 text-white focus:border-alsa-red focus:ring-1 focus:ring-alsa-red transition-colors"
    >
        <option value="">-- Sélectionner une catégorie --</option>

        @foreach($categories as $category)
            <option
                value="{{ $category->id }}"
                {{ old('category_id', $product->category_id ?? '') == $category->id ? 'selected' : '' }}
            >
                {{ $category->name }}
            </option>
        @endforeach
    </select>

    @error('category_id')
        <p class="text-red-400 text-xs mt-1">{{ $message }}</p>
    @enderror
</div>


<!-- Statut -->
<div class="md:col-span-2">
    <label class="flex items-center gap-3 cursor-pointer">
        <input
            type="checkbox"
            name="is_active"
            value="1"
            {{ old('is_active', $product->is_active ?? true) ? 'checked' : '' }}
            class="w-5 h-5 rounded border-gray-600 bg-gray-700 text-alsa-red focus:ring-alsa-red"
        >

        <span class="text-sm font-medium text-gray-300">
            Produit actif (visible sur le site public)
        </span>
    </label>

    @error('is_active')
        <p class="text-red-400 text-xs mt-1">{{ $message }}</p>
    @enderror
</div>


<!-- Description -->
<div class="md:col-span-2">
    <label class="block text-sm font-medium text-gray-300 mb-2">
        Description
    </label>

    <textarea
        name="description"
        rows="4"
        class="w-full bg-[#1e222d] border border-white/[0.06] rounded-lg px-4 py-2.5 text-white focus:border-alsa-red focus:ring-1 focus:ring-alsa-red transition-colors"
    >{{ old('description', $product->description ?? '') }}</textarea>

    @error('description')
        <p class="text-red-400 text-xs mt-1">{{ $message }}</p>
    @enderror
</div>


<!-- Image -->
<div class="md:col-span-2">
    <label class="block text-sm font-medium text-gray-300 mb-2">
        Image du produit
    </label>

    @if(isset($product) && $product->image)
        <div class="mb-3">
            <img
                src="{{ $product->image_url }}"
                alt="Image"
                class="h-24 w-24 object-contain bg-white rounded-lg p-2 border border-white/[0.1]"
            >

            <p class="text-xs text-gray-500 mt-1">
                Image actuelle
            </p>
        </div>
    @endif

    <input
        type="file"
        name="image"
        accept="image/*"
        class="w-full bg-[#1e222d] border border-white/[0.06] rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-gray-400 file:mr-2 sm:file:mr-4 file:py-1.5 sm:file:py-2 file:px-3 sm:file:px-4 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-[#13161f] file:text-white hover:file:bg-white/[0.1] transition-colors"
    >

    @error('image')
        <p class="text-red-400 text-xs mt-1">{{ $message }}</p>
    @enderror
</div>

</div>

<!-- Actions -->
<div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-8 pt-6 border-t border-white/[0.06]">

<button
    type="submit"
    class="w-full sm:w-auto bg-alsa-red hover:bg-alsa-red-d text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors text-center justify-center"
>
   {{ $product->exists ? 'Mettre à jour le produit' : 'Ajouter le produit' }}
</button>

<a
    href="{{ route('admin.products.index') }}"
    class="w-full sm:w-auto px-5 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors text-center justify-center"
>
    Annuler
</a>

</div>
