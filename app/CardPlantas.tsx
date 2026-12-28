"use client";

import { useState } from "react";
import Image from "next/image";
import { FiShoppingBag, FiEye, FiRotateCcw, FiCheck, FiTag } from "react-icons/fi";
import { Plant } from "./API_Plantas";

export interface PlantCardProps extends Plant {
    onAddToCart?: () => void;
    showButton?: boolean;
}

export default function PlantCard({
    nombre,
    precio,
    imagen,
    categoria,
    descripcion,
    ocasion,
    stock,
    popular,
    onAddToCart,
    showButton = true,
}: PlantCardProps) {
    const [flipped, setFlipped] = useState(false);
    const [added, setAdded] = useState(false);

    const handleAdd = () => {
        if (!onAddToCart) return;
        onAddToCart();
        setAdded(true);
        setTimeout(() => setAdded(false), 1400);
    };

    return (
        <div
            className="h-full select-none"
            style={{ perspective: "1200px" }}
        >
            <div
                className="relative w-full h-full transition-transform duration-600 ease-[var(--ease-out-expo)] will-change-transform motion-reduce:transition-none"
                style={{
                    transformStyle: "preserve-3d",
                    transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
            >
                {/* CARA FRONTAL */}
                <div
                    aria-hidden={flipped}
                    className={`group relative p-2 rounded-[2rem] bg-stone-200/50 hover:bg-pink-100/40 ring-1 ring-stone-900/5 hover:ring-pink-300/40 transition-colors duration-300 flex flex-col h-full ${
                        flipped ? "pointer-events-none" : "pointer-events-auto"
                    }`}
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                >
                    <div className="relative rounded-[calc(2rem-0.5rem)] bg-white overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] group-hover:shadow-[0_16px_36px_-6px_rgba(212,20,90,0.12)] transition-shadow duration-300 flex flex-col flex-grow">
                        <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-stone-100">
                            <Image
                                src={imagen}
                                alt={nombre}
                                width={400}
                                height={500}
                                loading="lazy"
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105 will-change-transform"
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                            {categoria && (
                                <div className="absolute top-3.5 left-3.5 z-10">
                                    <span className="inline-block px-3.5 py-1.5 bg-white/95 backdrop-blur-md rounded-full text-xs font-semibold tracking-wider uppercase text-stone-800 shadow-sm border border-white/60">
                                        {categoria}
                                    </span>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => setFlipped(true)}
                                aria-label={`Ver presentación de ${nombre}`}
                                title="Ver presentación"
                                style={{ touchAction: "manipulation" }}
                                className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-[#D4145A] text-stone-800 hover:text-white backdrop-blur-md text-sm font-semibold shadow-sm border border-white/60 transition-colors"
                            >
                                <FiEye size={17} />
                                <span>Ver</span>
                            </button>
                        </div>

                        <div className="p-5 flex flex-col flex-grow text-left justify-between">
                            <div>
                                <h3 className="font-editorial text-xl md:text-2xl font-bold text-stone-800 group-hover:text-[#D4145A] transition-colors duration-200 line-clamp-2 min-h-[3.2rem] leading-snug">
                                    {nombre}
                                </h3>
                            </div>

                            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                                <div className="flex flex-col">
                                    <span className="text-xs uppercase font-semibold text-stone-400 tracking-wider">
                                        Precio
                                    </span>
                                    <span className="text-xl md:text-2xl font-bold text-stone-900 tracking-tight tabular-nums">
                                        S/ {precio.toFixed(2)}
                                    </span>
                                </div>

                                {showButton && (
                                    <button
                                        type="button"
                                        onClick={handleAdd}
                                        style={{ touchAction: "manipulation" }}
                                        aria-label={`Añadir ${nombre} al carrito`}
                                        className="group/btn inline-flex items-center gap-2 pl-4 pr-2 py-2 bg-stone-900 hover:bg-[#D4145A] text-white text-sm font-semibold rounded-full shadow-sm hover:shadow-md active:scale-95 transition-all duration-200 ease-[var(--ease-out-expo)]"
                                    >
                                        <span className="hidden sm:inline">{added ? "Añadido" : "Añadir"}</span>
                                        <span className="w-9 h-9 rounded-full bg-white/15 group-hover/btn:bg-white/25 flex items-center justify-center transition-colors">
                                            {added ? <FiCheck className="text-base" /> : <FiShoppingBag className="text-base" />}
                                        </span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* CARA TRASERA (PRESENTACIÓN) */}
                <div
                    aria-hidden={!flipped}
                    className={`absolute inset-0 p-2 rounded-[2rem] bg-pink-100/50 ring-1 ring-pink-300/50 flex flex-col h-full ${
                        flipped ? "pointer-events-auto" : "pointer-events-none"
                    }`}
                    style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                    }}
                >
                    <div className="relative rounded-[calc(2rem-0.5rem)] bg-white shadow-[0_16px_36px_-6px_rgba(212,20,90,0.14)] p-5 flex flex-col justify-between h-full text-left overflow-y-auto">
                        <div className="space-y-3.5">
                            {/* Cabecera trasera */}
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-50 border border-pink-200/60 text-[#D4145A] text-xs font-semibold">
                                        <FiTag size={12} /> {categoria}
                                    </span>
                                    {popular && (
                                        <span className="px-2.5 py-1 rounded-full bg-[#D4145A] text-white text-xs font-semibold">
                                            Destacado
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setFlipped(false)}
                                    aria-label={`Volver al frente de ${nombre}`}
                                    title="Volver"
                                    style={{ touchAction: "manipulation" }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold shrink-0 transition-colors"
                                >
                                    <FiRotateCcw size={14} />
                                    <span>Volver</span>
                                </button>
                            </div>

                            <h3 className="font-editorial text-2xl font-bold text-stone-900 leading-snug">
                                {nombre}
                            </h3>

                            <p className="text-base text-stone-600 leading-relaxed">
                                {descripcion?.trim() ||
                                    `Arreglo floral fresco de nuestra colección ${categoria}, diseñado a mano con flores seleccionadas del día.`}
                            </p>

                            {typeof stock === "number" && (
                                <p
                                    className={`text-sm font-semibold ${
                                        stock > 0 ? "text-emerald-700" : "text-red-600"
                                    }`}
                                >
                                    {stock > 0 ? `Disponible en tienda (${stock} unid.)` : "Agotado temporalmente"}
                                </p>
                            )}

                            {ocasion && ocasion.length > 0 && (
                                <div>
                                    <span className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                                        Ideal para
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {ocasion.map((item) => (
                                            <span
                                                key={item}
                                                className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-sm font-medium capitalize"
                                            >
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                            <div className="flex flex-col">
                                <span className="text-xs uppercase font-semibold text-stone-400 tracking-wider">
                                    Precio
                                </span>
                                <span className="text-xl md:text-2xl font-bold text-stone-900 tabular-nums">
                                    S/ {precio.toFixed(2)}
                                </span>
                            </div>

                            {showButton && onAddToCart && (
                                <button
                                    type="button"
                                    onClick={handleAdd}
                                    disabled={stock === 0}
                                    style={{ touchAction: "manipulation" }}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4145A] hover:bg-[#B0124A] disabled:opacity-50 text-white text-sm font-semibold rounded-full shadow-sm active:scale-95 transition-all"
                                >
                                    {added ? <FiCheck size={16} /> : <FiShoppingBag size={16} />}
                                    <span>{added ? "Añadido" : "Añadir"}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
