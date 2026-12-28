"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    FiBox,
    FiUsers,
    FiDollarSign,
    FiPlus,
    FiShoppingCart,
    FiArrowRight,
    FiImage,
    FiSettings,
    FiCalendar,
} from "react-icons/fi";
import { api } from "@/lib/api-client";

type RecentOrder = {
    id: number;
    created_at: string;
    total: number;
    status: string;
    payment_method?: string;
    customerName: string;
};

type RecentQuote = {
    id: number;
    full_name: string;
    event_type: string;
    phone: string | null;
    email: string | null;
    created_at: string;
};

interface DashboardStats {
    totalSales: number | null;
    orderCount: number;
    activeOrders: number;
    productCount: number;
    lowStockCount: number;
    customerCount: number;
    quoteCount: number;
}

function statusBadge(status: string) {
    switch (status) {
        case "Entregado":
            return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "Cancelado":
            return "bg-red-50 text-red-700 border-red-200";
        case "En Camino":
            return "bg-blue-50 text-blue-700 border-blue-200";
        case "Preparando":
            return "bg-amber-50 text-amber-700 border-amber-200";
        default:
            return "bg-stone-100 text-stone-700 border-stone-200";
    }
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats>({
        totalSales: 0,
        orderCount: 0,
        activeOrders: 0,
        productCount: 0,
        lowStockCount: 0,
        customerCount: 0,
        quoteCount: 0,
    });
    const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
    const [recentQuotes, setRecentQuotes] = useState<RecentQuote[]>([]);
    const [role, setRole] = useState<string>("admin");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                const dashboard = await api<{
                    role?: string;
                    stats: DashboardStats;
                    orders: RecentOrder[];
                    quotes: RecentQuote[];
                }>("admin/dashboard");
                if (dashboard.role) setRole(dashboard.role);
                setStats(dashboard.stats);
                setRecentOrders(dashboard.orders);
                setRecentQuotes(dashboard.quotes || []);
            } catch (err) {
                console.error("Error loading dashboard data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-11 h-11 border-4 border-[#D4145A] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const isAdmin = role === "admin";

    const statCards = [
        ...(isAdmin && stats.totalSales !== null
            ? [
                  {
                      label: "Ingresos acumulados",
                      value: `S/ ${Number(stats.totalSales).toFixed(2)}`,
                      note: "Pedidos no cancelados",
                      icon: FiDollarSign,
                  },
              ]
            : []),
        {
            label: "Pedidos totales",
            value: String(stats.orderCount),
            note: `${stats.activeOrders} en proceso`,
            icon: FiShoppingCart,
        },
        {
            label: "Catálogo activo",
            value: String(stats.productCount),
            note: stats.lowStockCount > 0 ? `${stats.lowStockCount} con stock bajo` : "Stock saludable",
            icon: FiBox,
        },
        {
            label: "Clientes registrados",
            value: String(stats.customerCount),
            note: `${stats.quoteCount} cotizaciones de eventos`,
            icon: FiUsers,
        },
    ];

    const quickActions = [
        { label: "Gestionar pedidos", href: "/admin/pedidos", icon: FiShoppingCart },
        { label: "Administrar productos", href: "/admin/productos", icon: FiBox },
        { label: "Cotizaciones de eventos", href: "/admin/eventos", icon: FiCalendar },
        ...(isAdmin
            ? [
                  { label: "Editar contenido web", href: "/admin/contenido", icon: FiImage },
                  { label: "Configuración", href: "/admin/config", icon: FiSettings },
              ]
            : []),
    ];

    return (
        <div className="space-y-8">
            {/* Cabecera */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-6">
                <div>
                    <h1 className="font-editorial text-4xl font-bold text-stone-900">
                        Panel de Control
                    </h1>
                    <p className="text-base text-stone-500 mt-1">
                        Resumen operativo de ventas, pedidos e inventario en tiempo real.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        href="/admin/pedidos"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-stone-200 hover:border-stone-300 text-stone-700 text-sm font-semibold transition-colors"
                    >
                        <FiShoppingCart size={16} /> Ver pedidos
                    </Link>
                    {isAdmin && (
                        <Link
                            href="/admin/productos/nuevo"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D4145A] hover:bg-[#B0124A] text-white text-sm font-semibold shadow-md shadow-[#D4145A]/20 transition-colors"
                        >
                            <FiPlus size={18} /> Nuevo producto
                        </Link>
                    )}
                </div>
            </header>

            {/* KPIs */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {statCards.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={stat.label}
                            className="bg-white p-6 rounded-3xl border border-stone-200/70 shadow-sm flex flex-col justify-between gap-4"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-stone-500">{stat.label}</span>
                                <div className="w-11 h-11 rounded-2xl bg-pink-50 border border-pink-100 text-[#D4145A] flex items-center justify-center">
                                    <Icon size={20} />
                                </div>
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-stone-900 tabular-nums">{stat.value}</p>
                                <p className="text-sm text-stone-500 mt-1">{stat.note}</p>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Contenido principal: Pedidos recientes + Lateral */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* Tabla de pedidos recientes */}
                <div className="lg:col-span-8 bg-white rounded-3xl border border-stone-200/70 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
                        <h2 className="font-editorial text-2xl font-bold text-stone-900">
                            Pedidos Recientes
                        </h2>
                        <Link
                            href="/admin/pedidos"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D4145A] hover:underline"
                        >
                            Ver todos <FiArrowRight size={15} />
                        </Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <div className="py-14 text-center text-base text-stone-400">
                            No hay pedidos registrados aún.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-stone-50 border-b border-stone-100">
                                    <tr>
                                        <th className="px-6 py-3.5 text-xs font-semibold text-stone-500 uppercase tracking-wider">Pedido</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold text-stone-500 uppercase tracking-wider">Cliente</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold text-stone-500 uppercase tracking-wider">Fecha</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold text-stone-500 uppercase tracking-wider">Estado</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold text-stone-500 uppercase tracking-wider text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                    {recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-stone-50/70 transition-colors">
                                            <td className="px-6 py-4 text-sm font-bold text-stone-900 tabular-nums">
                                                #{order.id}
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-semibold text-stone-800">{order.customerName}</p>
                                                {order.payment_method && (
                                                    <p className="text-xs text-stone-500">{order.payment_method}</p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-stone-600 tabular-nums">
                                                {new Date(order.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full border text-xs font-semibold ${statusBadge(order.status)}`}
                                                >
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right text-sm font-bold text-stone-900 tabular-nums">
                                                S/ {Number(order.total).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Columna derecha: Accesos rápidos + Cotizaciones de eventos */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6">
                        <h2 className="font-editorial text-2xl font-bold text-stone-900 mb-4">
                            Accesos Rápidos
                        </h2>
                        <div className="space-y-2">
                            {quickActions.map((action) => {
                                const Icon = action.icon;
                                return (
                                    <Link
                                        key={action.href}
                                        href={action.href}
                                        className="group flex items-center justify-between px-4 py-3 rounded-2xl bg-stone-50 hover:bg-pink-50/70 text-stone-700 hover:text-[#D4145A] transition-colors"
                                    >
                                        <span className="flex items-center gap-3 text-sm font-semibold">
                                            <Icon size={18} />
                                            {action.label}
                                        </span>
                                        <FiArrowRight size={16} className="text-stone-400 group-hover:text-[#D4145A]" />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6">
                        <div className="flex items-center gap-2.5 mb-4">
                            <FiCalendar className="text-[#D4145A]" size={18} />
                            <h2 className="font-editorial text-2xl font-bold text-stone-900">
                                Cotizaciones de Eventos
                            </h2>
                        </div>
                        {recentQuotes.length === 0 ? (
                            <p className="text-sm text-stone-500">
                                Aún no hay solicitudes enviadas desde /eventos.
                            </p>
                        ) : (
                            <div className="divide-y divide-stone-100">
                                {recentQuotes.map((q) => (
                                    <div key={q.id} className="py-3 first:pt-0 last:pb-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-semibold text-stone-900 truncate">{q.full_name}</p>
                                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-pink-50 text-[#D4145A]">
                                                {q.event_type}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-500 mt-1 truncate">
                                            {q.phone || q.email || "Sin contacto"}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
