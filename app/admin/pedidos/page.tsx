"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { FiSearch, FiCheckCircle, FiClock, FiTruck, FiXCircle, FiPackage, FiEye, FiX } from "react-icons/fi";
import { api, json, result } from "@/lib/api-client";
import { orderStatuses } from "@/lib/order-options";

interface OrderItem {
    product_id: number;
    nombre: string;
    imagen: string;
    quantity: number;
    price_at_purchase: number;
}

interface Order {
    id: number;
    created_at: string;
    total: number;
    status: string;
    customer_name?: string;
    contact_info: Record<string, unknown>;
    shipping_address: Record<string, unknown>;
    payment_method?: string;
    voucher_url?: string;
    items?: OrderItem[];
}

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("Todos");
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const statusOptions = ["Todos", ...orderStatuses];

    const fetchOrders = async () => {
        setLoading(true);
        const { data, error } = await result(api<Order[]>("orders"));

        if (error) {
            console.error("Error fetching orders:", error);
        } else {
            setOrders(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchOrders();
    }, []);

    const updateOrderStatus = async (orderId: number, newStatus: string) => {
        const { error } = await result(api("orders", json("PATCH", { id: orderId, status: newStatus })));

        if (error) {
            alert("Error al actualizar el estado: " + error.message);
        } else {
            setOrders((current) => current.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
            setSelectedOrder((current) => (current && current.id === orderId ? { ...current, status: newStatus } : current));
        }
    };

    const filteredOrders = orders.filter((o) => {
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            String(o.id).includes(term) ||
            (o.customer_name || "").toLowerCase().includes(term);
        const matchesStatus = statusFilter === "Todos" || o.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "Entregado":
                return "bg-emerald-50 text-emerald-700 border-emerald-200";
            case "Cancelado":
                return "bg-red-50 text-red-700 border-red-200";
            case "Preparando":
                return "bg-amber-50 text-amber-700 border-amber-200";
            case "En Camino":
                return "bg-blue-50 text-blue-700 border-blue-200";
            default:
                return "bg-stone-100 text-stone-700 border-stone-200";
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "Entregado":
                return <FiCheckCircle />;
            case "Cancelado":
                return <FiXCircle />;
            case "Preparando":
                return <FiPackage />;
            case "En Camino":
                return <FiTruck />;
            default:
                return <FiClock />;
        }
    };

    return (
        <div className="space-y-8">
            <header className="border-b border-stone-200 pb-6">
                <h1 className="font-editorial text-4xl font-bold text-stone-900">Gestión de Pedidos</h1>
                <p className="text-base text-stone-500 mt-1">Visualiza el detalle de cada compra, verifica comprobantes y actualiza estados.</p>
            </header>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                    <input
                        type="text"
                        placeholder="Buscar por ID o cliente..."
                        className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200 rounded-2xl text-sm focus:border-[#D4145A] focus:outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {statusOptions.map((option) => (
                        <button
                            key={option}
                            type="button"
                            onClick={() => setStatusFilter(option)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors border ${
                                statusFilter === option
                                    ? "bg-[#D4145A] text-white border-[#D4145A]"
                                    : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                            }`}
                        >
                            {option}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-stone-200/70 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-stone-50 border-b border-stone-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Pedido</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Cliente / Entrega</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Fecha</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Total</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Estado</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-stone-400">
                                        Cargando pedidos...
                                    </td>
                                </tr>
                            ) : filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-stone-400">
                                        No se encontraron pedidos.
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-stone-50/70 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-stone-900 tabular-nums">#{order.id}</span>
                                            <span className="block text-xs text-stone-500 mt-0.5">{order.payment_method || "N/A"}</span>
                                        </td>
                                        <td className="px-6 py-4 max-w-[260px]">
                                            <p className="text-sm font-semibold text-stone-800 truncate">{order.customer_name || "Cliente"}</p>
                                            <p className="text-xs text-stone-500 truncate">
                                                {String(order.shipping_address?.address || "Sin dirección")}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-stone-600 tabular-nums">
                                            {new Date(order.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold text-stone-900 tabular-nums">
                                            S/ {Number(order.total).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${getStatusStyle(order.status)}`}>
                                                {getStatusIcon(order.status)}
                                                {order.status}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedOrder(order)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-pink-50 text-stone-700 hover:text-[#D4145A] text-xs font-semibold transition-colors"
                                                >
                                                    <FiEye size={14} /> Detalle
                                                </button>
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                                    aria-label={`Cambiar estado del pedido ${order.id}`}
                                                    className="bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold py-1.5 px-2.5 outline-none focus:border-[#D4145A]"
                                                >
                                                    {orderStatuses.map((opt) => (
                                                        <option key={opt} value={opt}>
                                                            {opt}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de Detalle de Pedido */}
            {selectedOrder && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-[100] bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
                            <div>
                                <h2 className="font-editorial text-2xl font-bold text-stone-900">
                                    Pedido #{selectedOrder.id}
                                </h2>
                                <p className="text-xs text-stone-500">
                                    {selectedOrder.customer_name} · {new Date(selectedOrder.created_at).toLocaleString()}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                aria-label="Cerrar detalle"
                                className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600"
                            >
                                <FiX size={18} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-6">
                            {/* Entrega y contacto */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-50 rounded-2xl p-4 text-sm">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Dirección de entrega</p>
                                    <p className="font-semibold text-stone-900 mt-1">
                                        {String(selectedOrder.shipping_address?.address || "No registrada")}
                                    </p>
                                    {Boolean(selectedOrder.shipping_address?.reference) && (
                                        <p className="text-xs text-stone-500 mt-0.5">
                                            Ref: {String(selectedOrder.shipping_address.reference)}
                                        </p>
                                    )}
                                    {Boolean(selectedOrder.shipping_address?.deliveryDate || selectedOrder.shipping_address?.deliverySlot) && (
                                        <p className="text-xs text-stone-600 font-medium mt-1">
                                            Entrega: {String(selectedOrder.shipping_address.deliveryDate || "")} {String(selectedOrder.shipping_address.deliverySlot || "")}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Contacto y pago</p>
                                    <p className="font-semibold text-stone-900 mt-1">
                                        {String(selectedOrder.contact_info?.phone || selectedOrder.contact_info?.email || "Sin contacto")}
                                    </p>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        Método: {selectedOrder.payment_method || "N/A"}
                                        {selectedOrder.contact_info?.cardLast4 ? ` (•••• ${String(selectedOrder.contact_info.cardLast4)})` : ""}
                                    </p>
                                </div>
                                {Boolean(selectedOrder.shipping_address?.dedication) && (
                                    <div className="sm:col-span-2 pt-3 border-t border-stone-200/70">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Tarjeta dedicatoria</p>
                                        <p className="text-sm italic text-stone-700 mt-1">
                                            &ldquo;{String(selectedOrder.shipping_address.dedication)}&rdquo;
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Arreglos comprados */}
                            <div>
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-3">
                                    Arreglos incluidos
                                </h3>
                                <div className="divide-y divide-stone-100 border border-stone-100 rounded-2xl overflow-hidden">
                                    {(selectedOrder.items || []).map((item, idx) => (
                                        <div key={`${item.product_id}-${idx}`} className="p-3.5 flex items-center justify-between gap-3 bg-white">
                                            <div className="flex items-center gap-3 min-w-0">
                                                {item.imagen && (
                                                    <div className="w-12 h-12 relative rounded-xl overflow-hidden bg-stone-100 shrink-0">
                                                        <Image src={item.imagen} alt={item.nombre || "Producto"} fill className="object-cover" />
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-stone-900 truncate">{item.nombre || `Producto #${item.product_id}`}</p>
                                                    <p className="text-xs text-stone-500 tabular-nums">
                                                        {item.quantity} × S/ {Number(item.price_at_purchase).toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="text-sm font-bold text-stone-900 tabular-nums shrink-0">
                                                S/ {(item.quantity * Number(item.price_at_purchase)).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Comprobante */}
                            {selectedOrder.voucher_url && (
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-500">
                                            Comprobante de pago
                                        </h3>
                                        <a
                                            href={selectedOrder.voucher_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-[#D4145A] hover:underline"
                                        >
                                            Abrir en nueva pestaña
                                        </a>
                                    </div>
                                    <div className="relative h-56 w-full rounded-2xl overflow-hidden border border-stone-200 bg-stone-50">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={selectedOrder.voucher_url}
                                            alt={`Comprobante pedido ${selectedOrder.id}`}
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                                <span className="text-base font-semibold text-stone-600">Total del pedido</span>
                                <span className="text-2xl font-bold text-[#D4145A] tabular-nums">
                                    S/ {Number(selectedOrder.total).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
