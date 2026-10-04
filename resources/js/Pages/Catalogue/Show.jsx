import { Head, Link } from '@inertiajs/react';
import Footer from '@/Components/Footer';
import Navbar from '@/Components/Navbar';

export default function CatalogueProduct({ product }) {
    const isOmtecht = product.brand === 'omtecht';

    return (
        <>
            <Head title={`${product.name} | Catalogue ALSA AUTO`} />
            <Navbar />
            <main className="min-h-screen bg-alsa-dark px-4 pb-20 pt-32 text-white sm:px-6 sm:pt-36 lg:px-12">
                <div className="mx-auto max-w-7xl">
                    <nav className="mb-8 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500" aria-label="Fil d’Ariane">
                        <Link href="/" className="hover:text-white">Accueil</Link>
                        <span aria-hidden="true">/</span>
                        <Link href="/catalogue" className="hover:text-white">Catalogue</Link>
                        <span aria-hidden="true">/</span>
                        <Link href={`/catalogue/${product.brand}`} className="hover:text-white">{product.brandName}</Link>
                        <span aria-hidden="true">/</span>
                        <span className="text-alsa-red">{product.part_number || product.name}</span>
                    </nav>

                    <div className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#10131a] lg:grid-cols-2">
                        <div className="flex aspect-square items-center justify-center border-b border-white/10 bg-[radial-gradient(ellipse_24%_9%_at_50%_58%,rgba(38,50,64,0.11)_0%,rgba(38,50,64,0.04)_45%,transparent_78%),radial-gradient(ellipse_at_center,#ffffff_0%,#f5f7f9_50%,#e9eef2_100%)] p-8 lg:aspect-auto lg:min-h-[540px] lg:border-b-0 lg:border-r">
                            {product.image
                                ? <img src={product.image} alt={`${product.brandName} — ${product.name}`} className="h-[42%] w-[42%] object-contain" />
                                : <span className="text-center text-sm font-semibold uppercase tracking-wider text-slate-500">Image non disponible</span>}
                        </div>

                        <div className="flex flex-col p-6 sm:p-10 lg:p-12">
                            <p className="text-[10px] font-black tracking-[0.25em] text-alsa-blue">CATALOGUE / {product.brandName}</p>
                            <div className="mt-6 flex flex-wrap items-center gap-3">
                                <span className="text-xs font-black uppercase tracking-widest text-alsa-red">{product.brandName}</span>
                                {product.category && <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-300">{product.category}</span>}
                            </div>
                            <h1 className="mt-5 text-2xl font-black italic uppercase leading-tight tracking-tight sm:text-4xl">{product.name}</h1>

                            {(product.part_number || (isOmtecht && (product.ref_gdb || product.ref_oem))) && (
                                <dl className="mt-8 grid grid-cols-1 gap-3 border-y border-white/10 py-6 sm:grid-cols-2">
                                    {product.part_number && <div><dt className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{isOmtecht ? 'REF-OMTECHT' : 'Référence'}</dt><dd className="mt-1 break-words text-sm font-semibold text-white">{product.part_number}</dd></div>}
                                    {isOmtecht && product.ref_gdb && <div><dt className="text-[10px] font-bold uppercase tracking-wider text-gray-500">REF GDB</dt><dd className="mt-1 break-words text-sm font-semibold text-white">{product.ref_gdb}</dd></div>}
                                    {isOmtecht && product.ref_oem && <div><dt className="text-[10px] font-bold uppercase tracking-wider text-gray-500">REF OEM</dt><dd className="mt-1 break-words text-sm font-semibold text-white">{product.ref_oem}</dd></div>}
                                </dl>
                            )}

                            {product.description && <p className="mt-6 text-sm leading-relaxed text-gray-300">{product.description}</p>}

                            <div className="mt-auto flex flex-col gap-3 pt-10 sm:flex-row">
                                <a href="/#contact" className="inline-flex items-center justify-center gap-3 rounded-lg bg-alsa-red px-5 py-3.5 text-xs font-black uppercase tracking-widest text-white transition-colors hover:bg-red-800">
                                    Demander une disponibilité <span aria-hidden="true">→</span>
                                </a>
                                <Link href={`/catalogue/${product.brand}`} className="inline-flex items-center justify-center rounded-lg border border-white/15 px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-gray-300 transition-colors hover:border-white/30 hover:text-white">
                                    Retour au catalogue
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}
