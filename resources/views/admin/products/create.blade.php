@extends('admin.layout')

@section('title', 'Ajouter un produit')
@section('page-title', 'Ajouter un produit')
@section('page-subtitle', 'Ajouter un nouveau produit au catalogue')

@section('content')

<div class="max-w-4xl bg-[#13161f] border border-white/[0.06] rounded-2xl p-6">
    <form action="{{ route('admin.products.store') }}" method="POST" enctype="multipart/form-data">
        @csrf
        @include('admin.partials.product-form', ['product' => new \App\Models\Product])
    </form>
</div>

@endsection