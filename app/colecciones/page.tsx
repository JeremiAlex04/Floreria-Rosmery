"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiHeart, FiGift, FiSun, FiAward, FiGrid, FiClock, FiArrowUpRight, FiArrowRight } from "react-icons/fi";
import { api, result } from "@/lib/api-client";
import type { Plant } from "@/app/API_Plantas";
import PlantCard from "@/app/CardPlantas";
import { useCart } from "@/context/CartContext";

const occasionCollections = [
    {
        title: "Aniversario Romántico",
        description: "Rosas y arreglos diseñados para celebrar el amor y las fechas especiales.",
        href: "/catalogo?categoria=Aniversario",
        image: "/img/img-catalogo/C-Aniversario.jpg",
        icon: FiHeart,
        iconColor: "text-[#FF6F91]",
    },
    {
        title: "Celebración Cumpleaños",
        description: "Composiciones vibrantes y llenas de color para sorprender en su día.",
        href: "/catalogo?categoria=Cumpleaños",
        image: "/img/img-catalogo/C-Cumpleaños.jpg",
        icon: FiGift,
        iconColor: "text-[#D4145A]",
    },
    {
        title: "Condolencias y Respeto",
        description: "Arreglos sobrios y delicados para acompañar con serenidad y aprecio.",
        href: "/catalogo?categoria=Condolencias",
        image: "/img/img-catalogo/C-Condolencias.jpg",
        icon: FiSun,
        iconColor: "text-amber-600",
    },
];

const featuredLinks = [
    {
        title: "Colección Bestsellers",
        description: "Los arreglos más elegidos y mejor valorados por nuestros clientes.",
        href: "/catalogo?popular=true",
        icon: FiAward,
        badge: "Top",
    },
    {
        title: "Catálogo Completo",
        description: "Explora todas nuestras categorías, flores de temporada y precios.",
        href: "/catalogo",
        icon: FiGrid,
        badge: null,
    },
];

export default function ColeccionesPage() {
    const { addToCart } = useCart();
    const [popular, setPopular] = useState<Plant[]>([]);

    useEffect(() => {
        result(api<Plant[]>("catalog/products?popular=1")).then(({ data }) => {
            if (data) setPopular(data);
        });
    }, []);

    return (
        <div className="min-h-screen bg-[#faf9f7] pb-24">
            {/* Hero */}
            <section className="relative min-h-[48vh] bg-[#1c1316] pt-28 pb-16 flex items-center overflow-hidden">
                <div
                    className="absolute inset-0 bg-[url('/img/img-carrusel/foto1.jpg')] bg-cover bg-center opacity-35"
                    aria-hidden="true"
                />
                <div
                    className="absolute inset-0 bg-gradient-to-r from-[#1c1316]/90 via-[#1c1316]/65 to-[#1c1316]/35"
                    aria-hidden="true"
                />

                <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 w-full">
                    <div className="max-w-2xl">
                        <div className="w-12 h-0.5 bg-[#FF6F91] mb-6 rounded-full" />
                        <h1 className="font-editorial text-4xl sm:text-6xl md:text-7xl font-bold text-white leading-[1.06] mb-5">
                            Colecciones Florales
                        </h1>
                        <p className="text-stone-200 text-base sm:text-lg md:text-xl leading-relaxed">
                            Explora nuestras líneas por ocasión, selecciones destacadas y el arreglo de la semana.
                        </p>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 space-y-20">
                {/* 1. Por Ocasión */}
                <section>
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                        <div>
                            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900">
                                Por Ocasión
                            </h2>
                            <p className="text-base text-stone-500 mt-2">
                                Selecciona el momento que deseas celebrar.
                            </p>
                        </div>
                        <Link
                            href="/catalogo"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4145A] hover:underline"
                        >
                            Ver todas las categorías <FiArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                        {occasionCollections.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    className="group bg-white rounded-3xl border border-stone-200/70 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
                                >
                                    <div className="relative h-60 w-full overflow-hidden bg-stone-100">
                                        <Image
                                            src={item.image}
                                            alt={item.title}
                                            fill
                                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                                            sizes="(max-width: 768px) 100vw, 33vw"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                                        <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 text-stone-800 group-hover:bg-[#D4145A] group-hover:text-white flex items-center justify-center transition-colors shadow-sm">
                                            <FiArrowUpRight size={20} />
                                        </div>
                                    </div>

                                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="w-10 h-10 rounded-xl bg-stone-50 border border-stone-200/70 flex items-center justify-center shrink-0">
                                                    <Icon className={item.iconColor} size={20} />
                                                </div>
                                                <h3 className="font-editorial text-2xl font-bold text-stone-900 group-hover:text-[#D4145A] transition-colors">
                                                    {item.title}
                                                </h3>
                                            </div>
                                            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                                                {item.description}
                                            </p>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D4145A]">
                                            Explorar colección <FiArrowRight size={16} />
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* 2. Destacados + Arreglo de la Semana */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                    {/* Columna Destacados y Nota 24h */}
                    <div className="lg:col-span-6 flex flex-col justify-between gap-6">
                        <div className="space-y-4">
                            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-stone-900">
                                Selección Destacada
                            </h2>
                            <div className="space-y-4">
                                {featuredLinks.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.title}
                                            href={item.href}
                                            className="group flex items-start justify-between gap-4 p-6 rounded-3xl bg-white border border-stone-200/70 hover:border-[#D4145A]/40 shadow-sm hover:shadow-md transition-all"
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-pink-50 border border-pink-100 text-[#D4145A] flex items-center justify-center shrink-0">
                                                    <Icon size={22} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2.5">
                                                        <h3 className="font-editorial text-2xl font-bold text-stone-900 group-hover:text-[#D4145A] transition-colors">
                                                            {item.title}
                                                        </h3>
                                                        {item.badge && (
                                                            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-[#D4145A] text-xs font-semibold border border-rose-200/60">
                                                                {item.badge}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm sm:text-base text-stone-600 mt-1">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                            <FiArrowUpRight
                                                size={22}
                                                className="text-stone-400 group-hover:text-[#D4145A] shrink-0 mt-1 transition-colors"
                                            />
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="p-5 rounded-2xl bg-white border border-stone-200/70 flex items-center gap-4">
                            <div className="w-11 h-11 rounded-xl bg-stone-100 text-[#D4145A] flex items-center justify-center shrink-0">
                                <FiClock size={22} />
                            </div>
                            <p className="text-sm sm:text-base text-stone-700 font-medium">
                                Pedidos personalizados con <strong className="text-stone-900">24h de anticipación</strong>.
                            </p>
                        </div>
                    </div>

                    {/* Arreglo de la Semana */}
                    <div className="lg:col-span-6">
                        <div className="h-full bg-white rounded-3xl border border-stone-200/70 shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-2">
                            <div className="relative min-h-[260px] bg-stone-100">
                                <Image
                                    src="/img/productos_nuevos/1.jpg"
                                    alt="Rosas Amor Eterno"
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 640px) 100vw, 50vw"
                                />
                                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-[#D4145A] text-xs font-semibold shadow-sm">
                                    Arreglo de la semana
                                </span>
                            </div>

                            <div className="p-7 flex flex-col justify-between gap-6">
                                <div className="space-y-3">
                                    <h3 className="font-editorial text-3xl font-bold text-stone-900 leading-tight">
                                        Rosas Amor Eterno
                                    </h3>
                                    <p className="text-base text-stone-600 leading-relaxed">
                                        36 rosas rojas importadas preparadas a mano con follaje fresco de estación.
                                    </p>
                                </div>

                                <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-4">
                                    <div>
                                        <span className="block text-xs font-semibold uppercase tracking-wider text-stone-400">
                                            Precio
                                        </span>
                                        <span className="text-2xl font-bold text-[#D4145A] tabular-nums">
                                            S/ 180.00
                                        </span>
                                    </div>
                                    <Link
                                        href="/catalogo?categoria=Aniversario"
                                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1c1316] hover:bg-[#D4145A] text-white text-sm font-semibold transition-colors"
                                    >
                                        <span>Ver</span>
                                        <FiArrowUpRight size={18} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Arreglos Populares de la BD */}
                {popular.length > 0 && (
                    <section>
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900">
                                Favoritos de la Temporada
                            </h2>
                            <Link
                                href="/catalogo?popular=true"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4145A] hover:underline"
                            >
                                Ver más populares <FiArrowRight size={16} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7">
                            {popular.map((plant) => (
                                <PlantCard key={plant.id} {...plant} onAddToCart={() => addToCart(plant)} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
