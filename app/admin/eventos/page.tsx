"use client";

import React, { useEffect, useState } from "react";
import { FiSearch, FiCalendar, FiPhone, FiMail, FiTrash2, FiMessageCircle } from "react-icons/fi";
import { api, json, result } from "@/lib/api-client";

interface EventQuote {
    id: number;
    full_name: string;
    phone: string | null;
    email: string | null;
    event_type: string;
    event_date: string | null;
    details: string | null;
    status: string;
    created_at: string;
}

const QUOTE_STATUSES = ["Pendiente", "Contactado", "Cotizado", "Confirmado", "Cancelado"];

function badgeClass(status: string) {
    switch (status) {
        case "Confirmado":
            return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "Cotizado":
            return "bg-blue-50 text-blue-700 border-blue-200";
        case "Contactado":
            return "bg-amber-50 text-amber-700 border-amber-200";
        case "Cancelado":
            return "bg-red-50 text-red-700 border-red-200";
        default:
            return "bg-stone-100 text-stone-700 border-stone-200";
    }
}

export default function AdminEventosPage() {
    const [quotes, setQuotes] = useState<EventQuote[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("Todos");

    const loadQuotes = async () => {
        setLoading(true);
        const { data, error } = await result(api<EventQuote[]>("events"));
        if (!error && data) setQuotes(data);
        setLoading(false);
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadQuotes();
    }, []);

    const updateStatus = async (id: number, status: string) => {
        const { error } = await result(api("events", json("PATCH", { id, status })));
        if (error) {
            alert("No se pudo actualizar: " + error.message);
            return;
        }
        setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    };

    const deleteQuote = async (id: number) => {
        if (!confirm("¿Eliminar esta solicitud de cotización?")) return;
        const { error } = await result(api(`events?id=${id}`, { method: "DELETE" }));
        if (error) {
            alert("No se pudo eliminar: " + error.message);
            return;
        }
        setQuotes((prev) => prev.filter((q) => q.id !== id));
    };

    const filtered = quotes.filter((q) => {
        const term = search.toLowerCase();
        const matchesSearch =
            q.full_name.toLowerCase().includes(term) ||
            q.event_type.toLowerCase().includes(term) ||
            (q.email || "").toLowerCase().includes(term) ||
            (q.phone || "").toLowerCase().includes(term);
        const matchesStatus = statusFilter === "Todos" || q.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-8">
            <header className="border-b border-stone-200 pb-6">
                <h1 className="font-editorial text-4xl font-bold text-stone-900">
                    Cotizaciones de Eventos
                </h1>
                <p className="text-base text-stone-500 mt-1">
                    Solicitudes enviadas desde la página de eventos y bodas.
                </p>
            </header>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por cliente, evento, teléfono o correo..."
                        className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200 rounded-2xl text-sm focus:border-[#D4145A] focus:outline-none"
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {["Todos", ...QUOTE_STATUSES].map((opt) => (
                        <button
                            key={opt}
                            type="button"
                            onClick={() => setStatusFilter(opt)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                                statusFilter === opt
                                    ? "bg-[#D4145A] text-white border-[#D4145A]"
                                    : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                            }`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="bg-white rounded-3xl border border-stone-200/70 p-12 text-center text-stone-400">
                    Cargando cotizaciones...
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-3xl border border-stone-200/70 p-12 text-center text-stone-500">
                    No se encontraron cotizaciones con los filtros actuales.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filtered.map((q) => {
                        const phoneDigits = (q.phone || "").replace(/\D/g, "");
                        const waNumber = phoneDigits.startsWith("51") ? phoneDigits : `51${phoneDigits}`;
                        return (
                            <div
                                key={q.id}
                                className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6 flex flex-col justify-between gap-5"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="text-xs font-semibold text-stone-400 tabular-nums">
                                                Solicitud #{q.id} · {new Date(q.created_at).toLocaleDateString()}
                                            </span>
                                            <h2 className="font-editorial text-2xl font-bold text-stone-900 mt-0.5">
                                                {q.full_name}
                                            </h2>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full border text-xs font-semibold ${badgeClass(q.status)}`}>
                                            {q.status}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-3 py-1 rounded-full bg-pink-50 text-[#D4145A] text-xs font-semibold">
                                            {q.event_type}
                                        </span>
                                        {q.event_date && (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-semibold">
                                                <FiCalendar size={13} /> {new Date(q.event_date).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>

                                    {q.details && (
                                        <p className="text-sm text-stone-600 bg-stone-50 rounded-2xl p-3.5 leading-relaxed">
                                            {q.details}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-4 text-sm text-stone-600 pt-1">
                                        {q.phone && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <FiPhone size={15} className="text-[#D4145A]" /> {q.phone}
                                            </span>
                                        )}
                                        {q.email && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <FiMail size={15} className="text-[#D4145A]" /> {q.email}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                                    <select
                                        value={q.status}
                                        onChange={(e) => updateStatus(q.id, e.target.value)}
                                        aria-label={`Estado de cotización ${q.id}`}
                                        className="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm font-semibold text-stone-700 focus:border-[#D4145A] focus:outline-none"
                                    >
                                        {QUOTE_STATUSES.map((st) => (
                                            <option key={st} value={st}>
                                                {st}
                                            </option>
                                        ))}
                                    </select>

                                    <div className="flex items-center gap-2">
                                        {phoneDigits.length >= 7 && (
                                            <a
                                                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                                                    `Hola ${q.full_name}, recibimos tu solicitud de cotización para ${q.event_type} en Florería Rosmery.`
                                                )}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm font-semibold transition-colors"
                                            >
                                                <FiMessageCircle size={16} /> WhatsApp
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => deleteQuote(q.id)}
                                            aria-label={`Eliminar cotización ${q.id}`}
                                            className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                                        >
                                            <FiTrash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
