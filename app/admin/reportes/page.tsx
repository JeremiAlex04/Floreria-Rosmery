"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { FiDownload, FiAlertTriangle, FiTrendingUp, FiCreditCard, FiPlus } from "react-icons/fi";
import { api, json, result } from "@/lib/api-client";

interface ReportData {
    summary: {
        total_revenue: number;
        avg_ticket: number;
        valid_orders: number;
        cancelled_orders: number;
    };
    byMethod: { method: string; count: number; revenue: number }[];
    byStatus: { status: string; count: number }[];
    topProducts: {
        id: number;
        nombre: string;
        categoria: string;
        imagen: string;
        units_sold: number;
        revenue: number;
    }[];
    lowStock: {
        id: number;
        nombre: string;
        categoria: string;
        stock: number;
        precio: number;
        imagen: string;
    }[];
}

export default function AdminReportsPage() {
    const [data, setData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [restockingId, setRestockingId] = useState<number | null>(null);

    const loadReport = async () => {
        setLoading(true);
        const { data: res } = await result(api<ReportData>("admin/reports"));
        if (res) setData(res);
        setLoading(false);
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadReport();
    }, []);

    const handleQuickRestock = async (id: number, currentStock: number) => {
        setRestockingId(id);
        const nextStock = currentStock + 10;
        const { error } = await result(
            api(`catalog/products?id=${id}`, json("PATCH", { stock: nextStock }))
        );
        if (error) {
            alert("No se pudo actualizar el stock: " + error.message);
        } else {
            await loadReport();
        }
        setRestockingId(null);
    };

    const handleExportCsv = async () => {
        const { data: orders, error } = await result(
            api<{ id: number; created_at: string; customer_name: string; payment_method: string; status: string; total: number }[]>("orders")
        );
        if (error || !orders) {
            alert("No se pudieron exportar los pedidos.");
            return;
        }
        const headers = ["ID", "Fecha", "Cliente", "Metodo", "Estado", "Total"];
        const rows = orders.map((o) => [
            o.id,
            new Date(o.created_at).toISOString().slice(0, 10),
            `"${(o.customer_name || "").replace(/"/g, '""')}"`,
            `"${(o.payment_method || "").replace(/"/g, '""')}"`,
            `"${o.status}"`,
            Number(o.total).toFixed(2),
        ]);
        const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `reporte-pedidos-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (loading || !data) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-11 h-11 border-4 border-[#D4145A] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const maxMethodRevenue = Math.max(...data.byMethod.map((m) => Number(m.revenue)), 1);

    return (
        <div className="space-y-8">
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-6">
                <div>
                    <h1 className="font-editorial text-4xl font-bold text-stone-900">
                        Reportes y Stock
                    </h1>
                    <p className="text-base text-stone-500 mt-1">
                        Métricas reales de ventas, métodos de pago y control de inventario.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1c1316] hover:bg-[#D4145A] text-white text-sm font-semibold transition-colors shadow-sm"
                >
                    <FiDownload size={16} /> Exportar pedidos CSV
                </button>
            </header>

            {/* Resumen */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white rounded-3xl border border-stone-200/70 p-6 shadow-sm">
                    <p className="text-sm font-semibold text-stone-500">Ingresos válidos</p>
                    <p className="text-3xl font-bold text-stone-900 mt-2 tabular-nums">
                        S/ {Number(data.summary.total_revenue).toFixed(2)}
                    </p>
                </div>
                <div className="bg-white rounded-3xl border border-stone-200/70 p-6 shadow-sm">
                    <p className="text-sm font-semibold text-stone-500">Ticket promedio</p>
                    <p className="text-3xl font-bold text-stone-900 mt-2 tabular-nums">
                        S/ {Number(data.summary.avg_ticket).toFixed(2)}
                    </p>
                </div>
                <div className="bg-white rounded-3xl border border-stone-200/70 p-6 shadow-sm">
                    <p className="text-sm font-semibold text-stone-500">Pedidos válidos</p>
                    <p className="text-3xl font-bold text-emerald-700 mt-2 tabular-nums">
                        {data.summary.valid_orders}
                    </p>
                </div>
                <div className="bg-white rounded-3xl border border-stone-200/70 p-6 shadow-sm">
                    <p className="text-sm font-semibold text-stone-500">Pedidos cancelados</p>
                    <p className="text-3xl font-bold text-red-600 mt-2 tabular-nums">
                        {data.summary.cancelled_orders}
                    </p>
                </div>
            </section>

            {/* Métodos de pago + Top productos */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/70 p-6 shadow-sm space-y-5">
                    <div className="flex items-center gap-2.5">
                        <FiCreditCard className="text-[#D4145A]" size={20} />
                        <h2 className="font-editorial text-2xl font-bold text-stone-900">
                            Ventas por Método de Pago
                        </h2>
                    </div>

                    {data.byMethod.length === 0 ? (
                        <p className="text-sm text-stone-500">Sin ventas registradas aún.</p>
                    ) : (
                        <div className="space-y-4">
                            {data.byMethod.map((m) => {
                                const pct = Math.round((Number(m.revenue) / maxMethodRevenue) * 100);
                                return (
                                    <div key={m.method} className="space-y-1.5">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="font-semibold text-stone-800">
                                                {m.method} <span className="text-stone-400 font-normal">({m.count})</span>
                                            </span>
                                            <span className="font-bold text-stone-900 tabular-nums">
                                                S/ {Number(m.revenue).toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full bg-stone-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-[#D4145A] rounded-full"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/70 p-6 shadow-sm space-y-5">
                    <div className="flex items-center gap-2.5">
                        <FiTrendingUp className="text-[#D4145A]" size={20} />
                        <h2 className="font-editorial text-2xl font-bold text-stone-900">
                            Productos Más Vendidos
                        </h2>
                    </div>

                    {data.topProducts.length === 0 ? (
                        <p className="text-sm text-stone-500">Aún no hay productos vendidos.</p>
                    ) : (
                        <div className="divide-y divide-stone-100">
                            {data.topProducts.map((p) => (
                                <div key={p.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-12 h-12 relative rounded-xl overflow-hidden bg-stone-100 shrink-0">
                                            <Image src={p.imagen} alt={p.nombre} fill className="object-cover" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-stone-900 truncate">{p.nombre}</p>
                                            <p className="text-xs text-stone-500">{p.categoria}</p>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-sm font-bold text-stone-900 tabular-nums">
                                            {p.units_sold} {p.units_sold === 1 ? "unidad" : "unidades"}
                                        </p>
                                        <p className="text-xs text-[#D4145A] font-semibold tabular-nums">
                                            S/ {Number(p.revenue).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Stock bajo */}
            <section className="bg-white rounded-3xl border border-stone-200/70 p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2.5">
                    <FiAlertTriangle className="text-amber-600" size={20} />
                    <h2 className="font-editorial text-2xl font-bold text-stone-900">
                        Alertas de Stock Bajo (15 unidades o menos)
                    </h2>
                </div>

                {data.lowStock.length === 0 ? (
                    <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 font-medium">
                        Todo el catálogo cuenta con stock suficiente.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {data.lowStock.map((p) => (
                            <div
                                key={p.id}
                                className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-stone-50 border border-stone-200/70"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-stone-900 truncate">{p.nombre}</p>
                                    <p className="text-xs text-red-600 font-semibold mt-0.5 tabular-nums">
                                        Stock actual: {p.stock}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    disabled={restockingId === p.id}
                                    onClick={() => handleQuickRestock(p.id, p.stock)}
                                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#D4145A] hover:bg-[#B0124A] disabled:opacity-50 text-white text-xs font-semibold shrink-0 transition-colors"
                                >
                                    <FiPlus size={14} /> 10 unid.
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
