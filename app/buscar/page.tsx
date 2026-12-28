"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiSearch, FiArrowLeft } from "react-icons/fi";
import { useProducts } from "@/hooks/useProducts";
import PlantCard from "@/app/CardPlantas";
import { useCart } from "@/context/CartContext";

export default function SearchPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
                    <div className="w-11 h-11 border-4 border-[#D4145A] border-t-transparent rounded-full animate-spin" />
                </div>
            }
        >
            <Results />
        </Suspense>
    );
}

function Results() {
    const plants = useProducts();
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";
    const { addToCart } = useCart();

    const filteredPlants = plants.filter(
        (plant) =>
            plant.nombre.toLowerCase().includes(query.toLowerCase()) ||
            plant.categoria?.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <main className="min-h-screen bg-[#faf9f7] pt-28 pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-6">
                    <div>
                        <Link
                            href="/catalogo"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-[#D4145A] mb-3 transition-colors"
                        >
                            <FiArrowLeft size={16} /> Volver al catálogo
                        </Link>
                        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900">
                            Resultados para <span className="text-[#D4145A]">&ldquo;{query}&rdquo;</span>
                        </h1>
                    </div>
                    <p className="text-sm font-semibold text-stone-500">
                        {filteredPlants.length} {filteredPlants.length === 1 ? "arreglo encontrado" : "arreglos encontrados"}
                    </p>
                </div>

                {filteredPlants.length > 0 ? (
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7">
                        {filteredPlants.map((plant) => (
                            <PlantCard key={plant.id} {...plant} onAddToCart={() => addToCart(plant)} />
                        ))}
                    </section>
                ) : (
                    <div className="text-center py-20 px-6 bg-white rounded-3xl border border-stone-200/70 shadow-sm">
                        <FiSearch className="text-[#D4145A] size-12 mx-auto mb-4 opacity-30" />
                        <h2 className="font-editorial text-2xl font-bold text-stone-900 mb-2">
                            Sin coincidencias
                        </h2>
                        <p className="text-base text-stone-500 mb-6">
                            No encontramos arreglos florales para tu búsqueda.
                        </p>
                        <Link
                            href="/catalogo"
                            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#D4145A] hover:bg-[#B0124A] text-white text-sm font-semibold transition-colors"
                        >
                            Explorar catálogo completo
                        </Link>
                    </div>
                )}
            </div>
        </main>
    );
}
