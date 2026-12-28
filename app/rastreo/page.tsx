"use client";

import React, { useState } from "react";
import { FiSearch, FiClock, FiPackage, FiTruck, FiCheck } from "react-icons/fi";
import { api } from "@/lib/api-client";

const stepsOrder = [
    { label: "Pendiente", icon: <FiClock /> },
    { label: "Recibido", icon: <FiPackage /> },
    { label: "Preparando", icon: <FiCheck /> },
    { label: "En Camino", icon: <FiTruck /> },
    { label: "Entregado", icon: <FiCheck /> },
];

export default function RastreoPage() {
    const [orderId, setOrderId] = useState("");
    const [status, setStatus] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);
        setMessage("");
        try {
            const data = await api<{ status: string }>(`orders?id=${encodeURIComponent(orderId.trim())}`);
            const step = stepsOrder.findIndex((item) => item.label === data.status);
            if (step >= 0) setStatus(step);
            setMessage(`Estado actual del pedido: ${data.status}`);
        } catch (cause) {
            setMessage(cause instanceof Error ? cause.message : "No se pudo consultar el pedido.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#faf9f7] pt-28 pb-24 px-4 flex items-center justify-center">
            <div className="max-w-2xl w-full bg-white rounded-3xl border border-stone-200/70 shadow-lg overflow-hidden">
                <div className="bg-[#1c1316] p-8 md:p-10 text-center relative overflow-hidden">
                    <div className="absolute -top-12 -left-12 w-40 h-40 bg-[#D4145A]/30 rounded-full blur-3xl" />
                    <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-white mb-2 relative z-10">
                        Rastrea tu Pedido
                    </h1>
                    <p className="text-stone-300 text-sm sm:text-base relative z-10">
                        Ingresa tu número de orden para consultar su estado actual.
                    </p>
                </div>

                <div className="p-8 md:p-10">
                    <form onSubmit={handleSearch} className="mb-8 space-y-4">
                        <div className="relative">
                            <input
                                type="text"
                                value={orderId}
                                onChange={(e) => setOrderId(e.target.value)}
                                placeholder="Ej. 1 o 2"
                                className="w-full pl-12 pr-5 py-4 bg-stone-50 border border-stone-200 focus:bg-white focus:border-[#D4145A] rounded-2xl outline-none text-base font-semibold text-stone-800 transition-colors placeholder:font-normal placeholder:text-stone-400"
                            />
                            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-xl" />
                        </div>
                        <button
                            disabled={!orderId || loading}
                            className="w-full bg-[#D4145A] hover:bg-[#B0124A] disabled:opacity-50 disabled:cursor-not-allowed text-white text-base font-semibold py-4 rounded-full transition-colors shadow-lg shadow-[#D4145A]/20"
                        >
                            {loading ? "Buscando..." : "Consultar estado"}
                        </button>
                    </form>

                    {message && (
                        <p role="status" className="mb-6 text-center text-base font-semibold text-stone-800 bg-stone-50 border border-stone-200/70 rounded-xl px-4 py-3">
                            {message}
                        </p>
                    )}

                    {status !== null && (
                        <div className="pt-2">
                            <div className="flex justify-between relative">
                                <div className="absolute top-5 left-0 right-0 h-1 bg-stone-200 -z-0 rounded-full" />
                                <div
                                    className="absolute top-5 left-0 h-1 bg-[#D4145A] -z-0 rounded-full transition-all duration-700"
                                    style={{ width: `${(status / (stepsOrder.length - 1)) * 100}%` }}
                                />

                                {stepsOrder.map((step, idx) => (
                                    <div key={step.label} className="flex flex-col items-center gap-2 z-10">
                                        <div
                                            className={`w-10 h-10 rounded-full flex items-center justify-center text-base border-2 transition-colors ${
                                                idx <= status
                                                    ? "border-[#D4145A] bg-[#D4145A] text-white"
                                                    : "border-stone-200 bg-white text-stone-400"
                                            }`}
                                        >
                                            {step.icon}
                                        </div>
                                        <span
                                            className={`text-xs font-semibold text-center ${
                                                idx <= status ? "text-[#D4145A]" : "text-stone-400"
                                            }`}
                                        >
                                            {step.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
