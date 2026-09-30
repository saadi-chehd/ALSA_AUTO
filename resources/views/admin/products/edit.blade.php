@extends('admin.layout')

@section('title', 'Modifier le produit')
@section('page-title', 'Modifier le produit')
@section('page-subtitle', 'Modification de ' . $product->name)

@section('content')

<div class="max-w-4xl bg-[#13161f] border border-white/[0.06] rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8">
    <form action="{{ route('admin.products.update', $product) }}" method="POST" enctype="multipart/form-data">
        @csrf
        @method('PUT')
        @include('admin.partials.product-form', ['product' => $product])
    </form>
</div>

@endsection