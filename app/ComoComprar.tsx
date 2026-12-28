"use client";

import { useEffect, useState } from "react";
import { FiSearch, FiCreditCard, FiSmile, FiShoppingBag, FiGift, FiStar } from "react-icons/fi";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { fetchHomeData, type BuyingStep } from "@/lib/homeDataClient";

function renderStepIcon(name: string | null) {
    const key = (name || "").toLowerCase();
    if (key.includes("search")) return <FiSearch className="text-2xl text-[#D4145A] group-hover:text-white" />;
    if (key.includes("cart") || key.includes("bag")) return <FiShoppingBag className="text-2xl text-[#D4145A] group-hover:text-white" />;
    if (key.includes("card")) return <FiCreditCard className="text-2xl text-[#D4145A] group-hover:text-white" />;
    if (key.includes("gift")) return <FiGift className="text-2xl text-[#D4145A] group-hover:text-white" />;
    if (key.includes("smile")) return <FiSmile className="text-2xl text-[#D4145A] group-hover:text-white" />;
    return <FiStar className="text-2xl text-[#D4145A] group-hover:text-white" />;
}

export default function ComoComprar() {
    const { ref, isVisible } = useScrollReveal();
    const [steps, setSteps] = useState<BuyingStep[]>([]);

    useEffect(() => {
        let mounted = true;
        fetchHomeData().then((data) => {
            if (mounted && data.buyingSteps) setSteps(data.buyingSteps);
        });
        return () => {
            mounted = false;
        };
    }, []);

    if (steps.length === 0) return null;

    return (
        <section
            ref={ref}
            className={`transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] will-change-transform ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
        >
            <div className="text-center max-w-2xl mx-auto mb-14">
                <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 tracking-tight leading-tight">
                    ¿Cómo Preparamos tu Detalle?
                </h2>
                <p className="text-stone-500 text-sm sm:text-base mt-3 leading-relaxed">
                    Acompañamos cada pedido con dedicación, cuidando cada flor desde el cultivo hasta la entrega.
                </p>
            </div>

            <div className={`grid grid-cols-1 md:grid-cols-2 ${steps.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"} gap-6 md:gap-8`}>
                {steps.map((step, index) => (
                    <div
                        key={step.id}
                        className="group relative p-3 rounded-[2.2rem] bg-stone-100/70 hover:bg-pink-100/30 ring-1 ring-stone-900/5 hover:ring-pink-300/40 transition-all duration-300 ease-[var(--ease-out-expo)] select-none"
                    >
                        <div className="relative rounded-[calc(2.2rem-0.6rem)] bg-white p-7 md:p-8 shadow-sm flex flex-col h-full text-left">
                            <div className="flex items-center justify-between mb-8">
                                <div className="w-14 h-14 rounded-2xl bg-pink-50 border border-pink-100/80 flex items-center justify-center group-hover:scale-105 group-hover:bg-[#D4145A] group-hover:text-white transition-all duration-300">
                                    {renderStepIcon(step.icon)}
                                </div>
                                <span className="text-xs font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-stone-50 text-stone-400 group-hover:text-[#D4145A] group-hover:bg-pink-50 transition-colors border border-stone-100">
                                    Paso {index + 1}
                                </span>
                            </div>

                            <h3 className="font-editorial text-2xl font-bold text-stone-900 mb-3 tracking-tight">
                                {step.title}
                            </h3>
                            <p className="text-stone-600 text-base leading-relaxed">
                                {step.description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
