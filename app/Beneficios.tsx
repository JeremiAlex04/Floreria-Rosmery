"use client";

import { useEffect, useState } from "react";
import { FiTruck, FiShield, FiHeart, FiClock, FiAward, FiStar } from "react-icons/fi";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { fetchHomeData, type BenefitItem } from "@/lib/homeDataClient";

function renderIcon(name: string | null) {
    const key = (name || "").toLowerCase();
    if (key.includes("truck")) return <FiTruck className="text-2xl" />;
    if (key.includes("clock")) return <FiClock className="text-2xl" />;
    if (key.includes("heart")) return <FiHeart className="text-2xl" />;
    if (key.includes("shield")) return <FiShield className="text-2xl" />;
    if (key.includes("award")) return <FiAward className="text-2xl" />;
    return <FiStar className="text-2xl" />;
}

export default function Beneficios() {
    const { ref, isVisible } = useScrollReveal(0.05);
    const [beneficios, setBeneficios] = useState<BenefitItem[]>([]);

    useEffect(() => {
        let mounted = true;
        fetchHomeData().then((data) => {
            if (mounted && data.benefits) setBeneficios(data.benefits);
        });
        return () => {
            mounted = false;
        };
    }, []);

    if (beneficios.length === 0) return null;

    return (
        <section
            ref={ref}
            className={`py-12 border-y border-stone-200/60 bg-white/70 backdrop-blur-sm transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] will-change-transform ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
        >
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    {beneficios.map((item) => (
                        <div
                            key={item.id}
                            className="group p-5 rounded-[1.5rem] bg-stone-50/70 hover:bg-pink-50/50 border border-stone-200/50 hover:border-pink-200/60 transition-all duration-300 ease-[var(--ease-out-expo)] flex items-start gap-4 select-none"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-stone-200/60 flex items-center justify-center text-[#D4145A] group-hover:scale-105 group-hover:bg-[#D4145A] group-hover:text-white transition-all duration-300 shrink-0">
                                {renderIcon(item.icon)}
                            </div>
                            <div className="flex flex-col">
                                <h3 className="font-bold text-stone-900 text-lg tracking-tight">
                                    {item.title}
                                </h3>
                                <p className="text-base text-stone-600 mt-1 leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
