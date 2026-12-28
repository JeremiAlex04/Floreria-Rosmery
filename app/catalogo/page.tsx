"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { FiSearch, FiX, FiSliders, FiRotateCcw } from "react-icons/fi";
import type { Plant } from "../API_Plantas";
import PlantCard from "../CardPlantas";
import { useCart } from "../../context/CartContext";
import { fetchProductsCached } from "@/hooks/useProducts";

function CatalogContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { addToCart } = useCart();

    const [allPlants, setAllPlants] = useState<Plant[]>([]);
    const [loading, setLoading] = useState(true);

    // Filtros
    const [query, setQuery] = useState(searchParams.get("q") || "");
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get("categoria") || "");
    const [selectedOccasion, setSelectedOccasion] = useState(searchParams.get("ocasion") || "");
    const [onlyPopular, setOnlyPopular] = useState(searchParams.get("popular") === "true");
    const [onlyInStock, setOnlyInStock] = useState(false);
    const [minPrice, setMinPrice] = useState(0);
    const [maxPrice, setMaxPrice] = useState(500);
    const [sortBy, setSortBy] = useState("default");
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    // Sincronizar si el usuario navega con query params distintos
    useEffect(() => {
        setQuery(searchParams.get("q") || "");
        setSelectedCategory(searchParams.get("categoria") || "");
        setSelectedOccasion(searchParams.get("ocasion") || "");
        setOnlyPopular(searchParams.get("popular") === "true");
    }, [searchParams]);

    useEffect(() => {
        let active = true;
        fetchProductsCached()
            .then((data) => {
                if (!active) return;
                setAllPlants(data);
                const highest = Math.max(...data.map((p) => Number(p.precio) || 0), 300);
                setMaxPrice(Math.ceil(highest / 10) * 10);
            })
            .catch(() => {
                if (active) setAllPlants([]);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    // Opciones dinámicas calculadas desde PostgreSQL
    const catalogMaxPrice = useMemo(() => {
        if (!allPlants.length) return 500;
        const highest = Math.max(...allPlants.map((p) => Number(p.precio) || 0), 300);
        return Math.ceil(highest / 10) * 10;
    }, [allPlants]);

    const categoriesWithCount = useMemo(() => {
        const map = new Map<string, number>();
        for (const p of allPlants) {
            if (!p.categoria) continue;
            map.set(p.categoria, (map.get(p.categoria) || 0) + 1);
        }
        return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    }, [allPlants]);

    const availableOccasions = useMemo(() => {
        const set = new Set<string>();
        for (const p of allPlants) {
            for (const o of p.ocasion || []) {
                if (o.trim()) set.add(o.trim().toLowerCase());
            }
        }
        return [...set].sort((a, b) => a.localeCompare(b));
    }, [allPlants]);

    const filteredPlants = useMemo(() => {
        let items = [...allPlants];

        if (query.trim()) {
            const q = query.trim().toLowerCase();
            items = items.filter(
                (p) =>
                    p.nombre.toLowerCase().includes(q) ||
                    (p.categoria || "").toLowerCase().includes(q) ||
                    (p.descripcion || "").toLowerCase().includes(q) ||
                    (p.ocasion || []).some((o) => o.toLowerCase().includes(q))
            );
        }

        if (selectedCategory) {
            items = items.filter((p) => p.categoria.toLowerCase() === selectedCategory.toLowerCase());
        }

        if (selectedOccasion) {
            const occ = selectedOccasion.toLowerCase();
            items = items.filter(
                (p) =>
                    (p.ocasion || []).some((o) => o.toLowerCase() === occ) ||
                    p.categoria.toLowerCase().includes(occ)
            );
        }

        if (onlyPopular) {
            items = items.filter((p) => Boolean(p.popular));
        }

        if (onlyInStock) {
            items = items.filter((p) => (p.stock ?? 0) > 0);
        }

        items = items.filter((p) => p.precio >= minPrice && p.precio <= maxPrice);

        if (sortBy === "price_asc") {
            items.sort((a, b) => a.precio - b.precio);
        } else if (sortBy === "price_desc") {
            items.sort((a, b) => b.precio - a.precio);
        } else if (sortBy === "name_asc") {
            items.sort((a, b) => a.nombre.localeCompare(b.nombre));
        }

        return items;
    }, [allPlants, query, selectedCategory, selectedOccasion, onlyPopular, onlyInStock, minPrice, maxPrice, sortBy]);

    const hasActiveFilters = Boolean(
        query.trim() ||
            selectedCategory ||
            selectedOccasion ||
            onlyPopular ||
            onlyInStock ||
            minPrice > 0 ||
            maxPrice < catalogMaxPrice ||
            sortBy !== "default"
    );

    const resetFilters = () => {
        setQuery("");
        setSelectedCategory("");
        setSelectedOccasion("");
        setOnlyPopular(false);
        setOnlyInStock(false);
        setMinPrice(0);
        setMaxPrice(catalogMaxPrice);
        setSortBy("default");
        router.replace("/catalogo", { scroll: false });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
                <div className="w-11 h-11 border-4 border-[#D4145A] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const filtersPanel = (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-bold text-stone-900">Filtros</h2>
                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4145A] hover:underline"
                    >
                        <FiRotateCcw size={13} /> Limpiar todo
                    </button>
                )}
            </div>

            {/* Rango de precio */}
            <div className="pt-4 border-t border-stone-100 space-y-3">
                <h3 className="text-sm font-semibold text-stone-800">Rango de precio (S/)</h3>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="min-price" className="block text-xs text-stone-500 mb-1">
                            Mínimo
                        </label>
                        <input
                            id="min-price"
                            type="number"
                            min={0}
                            max={maxPrice}
                            value={minPrice}
                            onChange={(e) => setMinPrice(Math.max(0, Number(e.target.value) || 0))}
                            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm font-semibold text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none tabular-nums"
                        />
                    </div>
                    <div>
                        <label htmlFor="max-price" className="block text-xs text-stone-500 mb-1">
                            Máximo
                        </label>
                        <input
                            id="max-price"
                            type="number"
                            min={minPrice}
                            max={catalogMaxPrice}
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(Math.min(catalogMaxPrice, Number(e.target.value) || 0))}
                            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm font-semibold text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none tabular-nums"
                        />
                    </div>
                </div>
                <input
                    type="range"
                    min={0}
                    max={catalogMaxPrice}
                    step={5}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    aria-label="Precio máximo"
                    className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-[#D4145A]"
                />
            </div>

            {/* Opciones rápidas */}
            <div className="pt-4 border-t border-stone-100 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-800">Disponibilidad y destacados</h3>
                <label className="flex items-center gap-3 cursor-pointer text-sm text-stone-700">
                    <input
                        type="checkbox"
                        checked={onlyPopular}
                        onChange={(e) => setOnlyPopular(e.target.checked)}
                        className="w-4 h-4 accent-[#D4145A] rounded"
                    />
                    <span>Solo arreglos destacados</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer text-sm text-stone-700">
                    <input
                        type="checkbox"
                        checked={onlyInStock}
                        onChange={(e) => setOnlyInStock(e.target.checked)}
                        className="w-4 h-4 accent-[#D4145A] rounded"
                    />
                    <span>Solo disponibles en stock</span>
                </label>
            </div>

            {/* Ocasiones */}
            {availableOccasions.length > 0 && (
                <div className="pt-4 border-t border-stone-100 space-y-3">
                    <h3 className="text-sm font-semibold text-stone-800">Ocasión</h3>
                    <div className="flex flex-wrap gap-2">
                        {availableOccasions.map((occ) => {
                            const active = selectedOccasion.toLowerCase() === occ;
                            return (
                                <button
                                    key={occ}
                                    type="button"
                                    onClick={() => setSelectedOccasion(active ? "" : occ)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize border transition-colors ${
                                        active
                                            ? "bg-[#D4145A] text-white border-[#D4145A]"
                                            : "bg-stone-50 text-stone-700 border-stone-200 hover:border-[#D4145A]/50 hover:text-[#D4145A]"
                                    }`}
                                >
                                    {occ}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Categorías */}
            <div className="pt-4 border-t border-stone-100 space-y-2">
                <h3 className="text-sm font-semibold text-stone-800 mb-2">Categoría</h3>
                <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
                    <button
                        type="button"
                        onClick={() => setSelectedCategory("")}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                            !selectedCategory
                                ? "bg-pink-50 text-[#D4145A] font-semibold"
                                : "text-stone-700 hover:bg-stone-50"
                        }`}
                    >
                        <span>Todas las categorías</span>
                        <span className="text-xs text-stone-400 tabular-nums">{allPlants.length}</span>
                    </button>
                    {categoriesWithCount.map(([cat, count]) => {
                        const active = selectedCategory.toLowerCase() === cat.toLowerCase();
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedCategory(active ? "" : cat)}
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                                    active
                                        ? "bg-pink-50 text-[#D4145A] font-semibold"
                                        : "text-stone-700 hover:bg-stone-50"
                                }`}
                            >
                                <span className="truncate">{cat}</span>
                                <span className="text-xs text-stone-400 tabular-nums">{count}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#faf9f7] pt-28 pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Encabezado */}
                <header className="relative overflow-hidden rounded-[2rem] bg-[#1c1316] text-white px-6 py-10 md:px-12 md:py-14 mb-8 shadow-xl">
                    <div
                        className="absolute inset-0 bg-[url('/img/img-catalogo/BnCatalogo.png')] bg-cover bg-center opacity-25"
                        aria-hidden="true"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#1c1316]/95 via-[#1c1316]/75 to-transparent" aria-hidden="true" />
                    <div className="relative z-10 max-w-2xl">
                        <div className="w-12 h-0.5 bg-[#FF6F91] mb-5 rounded-full" />
                        <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white">
                            {selectedCategory || (selectedOccasion ? `Ocasión: ${selectedOccasion}` : "Encuentra el Arreglo Ideal")}
                        </h1>
                        <p className="text-stone-300 text-base mt-3 max-w-xl leading-relaxed">
                            Busca por nombre y combina filtros de categoría, ocasión, precio y disponibilidad.
                        </p>
                    </div>
                </header>

                {/* Barra superior de búsqueda + ordenamiento + toggle móvil */}
                <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-4 sm:p-5 mb-8 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4145A]" size={20} />
                        <input
                            type="text"
                            placeholder="Buscar rosas, tulipanes, girasoles, cumpleaños..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-base text-stone-800 placeholder:text-stone-400 focus:bg-white focus:border-[#D4145A] focus:outline-none transition-colors"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                aria-label="Limpiar búsqueda"
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-stone-400 hover:text-[#D4145A]"
                            >
                                <FiX size={18} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileFiltersOpen((v) => !v)}
                            className="lg:hidden inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-sm font-semibold"
                        >
                            <FiSliders size={16} /> Filtros
                        </button>

                        <select
                            aria-label="Ordenar productos"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="flex-1 md:flex-none py-3.5 px-4 rounded-2xl bg-stone-50 border border-stone-200 text-stone-700 text-sm font-semibold focus:bg-white focus:border-[#D4145A] focus:outline-none"
                        >
                            <option value="default">Orden: Relevancia</option>
                            <option value="price_asc">Precio: Menor a Mayor</option>
                            <option value="price_desc">Precio: Mayor a Menor</option>
                            <option value="name_asc">Nombre: A - Z</option>
                        </select>
                    </div>
                </div>

                {/* Filtros desplegables en móvil */}
                {mobileFiltersOpen && (
                    <div className="lg:hidden bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6 mb-8">
                        {filtersPanel}
                    </div>
                )}

                {/* Cuerpo principal: Sidebar filtros + Grilla de resultados */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <aside className="hidden lg:block lg:col-span-3 bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6 sticky top-28">
                        {filtersPanel}
                    </aside>

                    <div className="lg:col-span-9 space-y-6">
                        {/* Resumen de resultados y filtros activos */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-stone-600 tabular-nums">
                                Mostrando <span className="text-stone-900">{filteredPlants.length}</span> de {allPlants.length} arreglos
                            </p>

                            {hasActiveFilters && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {selectedCategory && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedCategory("")}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#D4145A] text-xs font-semibold border border-pink-200"
                                        >
                                            {selectedCategory} <FiX size={13} />
                                        </button>
                                    )}
                                    {selectedOccasion && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedOccasion("")}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#D4145A] text-xs font-semibold border border-pink-200 capitalize"
                                        >
                                            {selectedOccasion} <FiX size={13} />
                                        </button>
                                    )}
                                    {onlyPopular && (
                                        <button
                                            type="button"
                                            onClick={() => setOnlyPopular(false)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#D4145A] text-xs font-semibold border border-pink-200"
                                        >
                                            Destacados <FiX size={13} />
                                        </button>
                                    )}
                                    {onlyInStock && (
                                        <button
                                            type="button"
                                            onClick={() => setOnlyInStock(false)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#D4145A] text-xs font-semibold border border-pink-200"
                                        >
                                            En stock <FiX size={13} />
                                        </button>
                                    )}
                                    {(minPrice > 0 || maxPrice < catalogMaxPrice) && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMinPrice(0);
                                                setMaxPrice(catalogMaxPrice);
                                            }}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#D4145A] text-xs font-semibold border border-pink-200 tabular-nums"
                                        >
                                            S/ {minPrice} - S/ {maxPrice} <FiX size={13} />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {filteredPlants.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                                {filteredPlants.map((plant) => (
                                    <PlantCard key={plant.id} {...plant} onAddToCart={() => addToCart(plant)} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 px-6 bg-white rounded-3xl border border-stone-200/70 shadow-sm">
                                <FiSearch className="text-[#D4145A] size-12 mx-auto mb-4 opacity-30" />
                                <h2 className="font-editorial text-2xl font-bold text-stone-900 mb-2">
                                    No encontramos arreglos con esos filtros
                                </h2>
                                <p className="text-base text-stone-500 mb-6">
                                    Prueba ampliando el rango de precio o quitando alguno de los filtros activos.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="px-7 py-3.5 bg-[#D4145A] hover:bg-[#B0124A] text-white rounded-full text-sm font-semibold transition-colors"
                                >
                                    Restablecer filtros
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CatalogPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
                    <div className="w-11 h-11 border-4 border-[#D4145A] border-t-transparent rounded-full animate-spin" />
                </div>
            }
        >
            <CatalogContent />
        </Suspense>
    );
}
