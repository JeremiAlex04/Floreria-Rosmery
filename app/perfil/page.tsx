"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    FiUser,
    FiMail,
    FiLoader,
    FiPackage,
    FiLock,
    FiLogOut,
    FiExternalLink,
    FiMapPin,
    FiEye,
    FiEyeOff,
    FiCheckCircle,
    FiAlertCircle,
    FiClock,
    FiTruck,
    FiCheck,
} from "react-icons/fi";
import { api, json, type User } from "@/lib/api-client";
import { useAuth } from "../../context/AuthContext";

interface OrderItem {
    product_id: number;
    nombre: string;
    imagen: string;
    quantity: number;
    price_at_purchase: number;
}

interface UserOrder {
    id: number;
    created_at: string;
    total: number;
    status: string;
    payment_method?: string;
    shipping_address?: {
        address?: string;
        reference?: string;
        deliveryDate?: string;
        deliverySlot?: string;
        dedication?: string;
    };
    contact_info?: { phone?: string; email?: string };
    voucher_url?: string;
    items?: OrderItem[];
}

const TRACKING_STEPS = [
    { label: "Pendiente", icon: FiClock },
    { label: "Recibido", icon: FiPackage },
    { label: "Preparando", icon: FiCheck },
    { label: "En Camino", icon: FiTruck },
    { label: "Entregado", icon: FiCheckCircle },
];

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

export default function PerfilPage() {
    const { user, loading, setUser, signOut } = useAuth();
    const router = useRouter();

    const [activeTab, setActiveTab] = useState<"pedidos" | "datos" | "seguridad">("pedidos");
    const [orders, setOrders] = useState<UserOrder[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(true);
    const [ordersError, setOrdersError] = useState("");

    // Estado de Mis Datos
    const [nameInput, setNameInput] = useState("");
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

    // Estado de Seguridad
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordMsg, setPasswordMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

    useEffect(() => {
        if (!loading && !user) router.replace("/iniciosesion?next=/perfil");
    }, [loading, user, router]);

    useEffect(() => {
        if (!user) return;
        setNameInput(user.name || "");
        setOrdersLoading(true);
        api<UserOrder[]>("orders?mine=1")
            .then(setOrders)
            .catch((cause) => setOrdersError(cause.message))
            .finally(() => setOrdersLoading(false));
    }, [user]);

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingProfile(true);
        setProfileMsg(null);
        try {
            const res = await api<{ user: User }>(
                "profile",
                json("PATCH", { action: "update_profile", name: nameInput })
            );
            setUser(res.user);
            setProfileMsg({ type: "ok", text: "Tus datos fueron actualizados correctamente." });
        } catch (cause) {
            setProfileMsg({
                type: "err",
                text: cause instanceof Error ? cause.message : "No se pudieron guardar los cambios.",
            });
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordMsg(null);
        if (newPassword !== confirmPassword) {
            setPasswordMsg({ type: "err", text: "Las contraseñas nuevas no coinciden." });
            return;
        }
        setSavingPassword(true);
        try {
            await api(
                "profile",
                json("PATCH", {
                    action: "change_password",
                    currentPassword,
                    newPassword,
                })
            );
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setPasswordMsg({ type: "ok", text: "Contraseña actualizada correctamente." });
        } catch (cause) {
            setPasswordMsg({
                type: "err",
                text: cause instanceof Error ? cause.message : "No se pudo cambiar la contraseña.",
            });
        } finally {
            setSavingPassword(false);
        }
    };

    const handleSignOut = async () => {
        await signOut();
        router.push("/");
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
                <FiLoader className="animate-spin text-4xl text-[#D4145A]" />
            </div>
        );
    }

    const activeOrdersCount = orders.filter((o) =>
        ["Pendiente", "Recibido", "Preparando", "En Camino"].includes(o.status)
    ).length;
    const deliveredCount = orders.filter((o) => o.status === "Entregado").length;

    return (
        <div className="min-h-screen bg-[#faf9f7] pt-28 pb-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Cabecera del cliente */}
                <section className="bg-[#1c1316] rounded-3xl p-7 sm:p-10 text-white relative overflow-hidden shadow-xl">
                    <div className="absolute -top-20 -right-20 w-72 h-72 bg-[#D4145A]/25 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#D4145A] to-[#FF6F91] flex items-center justify-center text-white text-3xl font-bold shadow-lg shrink-0">
                                {(user.name || user.email).charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                                    <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-white">
                                        {user.name || user.email}
                                    </h1>
                                    {(user.role === "admin" || user.role === "worker") && (
                                        <Link
                                            href="/admin"
                                            className="px-3 py-1 rounded-full bg-[#D4145A] hover:bg-[#B0124A] text-white text-xs font-semibold transition-colors"
                                        >
                                            {user.role === "admin" ? "Ir a Panel Admin" : "Ir a Panel Trabajador"}
                                        </Link>
                                    )}
                                </div>
                                <p className="text-stone-300 text-base mt-1">{user.email}</p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleSignOut}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-semibold text-white transition-colors self-center md:self-auto"
                        >
                            <FiLogOut size={16} /> Cerrar sesión
                        </button>
                    </div>

                    {/* Resumen real */}
                    <div className="relative z-10 grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10">
                        <div>
                            <p className="text-xs sm:text-sm text-stone-400">Pedidos totales</p>
                            <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums mt-1">{orders.length}</p>
                        </div>
                        <div>
                            <p className="text-xs sm:text-sm text-stone-400">En proceso</p>
                            <p className="text-2xl sm:text-3xl font-bold text-[#FF6F91] tabular-nums mt-1">{activeOrdersCount}</p>
                        </div>
                        <div>
                            <p className="text-xs sm:text-sm text-stone-400">Entregados</p>
                            <p className="text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums mt-1">{deliveredCount}</p>
                        </div>
                    </div>
                </section>

                {/* Navegación por pestañas */}
                <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-stone-200/70 shadow-sm">
                    <button
                        type="button"
                        onClick={() => setActiveTab("pedidos")}
                        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-colors ${
                            activeTab === "pedidos"
                                ? "bg-[#D4145A] text-white shadow-sm"
                                : "text-stone-600 hover:bg-stone-50"
                        }`}
                    >
                        <FiPackage size={17} /> Mis Pedidos
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("datos")}
                        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-colors ${
                            activeTab === "datos"
                                ? "bg-[#D4145A] text-white shadow-sm"
                                : "text-stone-600 hover:bg-stone-50"
                        }`}
                    >
                        <FiUser size={17} /> Mis Datos
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("seguridad")}
                        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-colors ${
                            activeTab === "seguridad"
                                ? "bg-[#D4145A] text-white shadow-sm"
                                : "text-stone-600 hover:bg-stone-50"
                        }`}
                    >
                        <FiLock size={17} /> Seguridad
                    </button>
                </div>

                {/* PESTAÑA 1: MIS PEDIDOS */}
                {activeTab === "pedidos" && (
                    <section className="space-y-5">
                        {ordersError && (
                            <p role="alert" className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
                                {ordersError}
                            </p>
                        )}

                        {ordersLoading ? (
                            <div className="bg-white rounded-3xl border border-stone-200/70 p-12 text-center text-stone-400">
                                Cargando tus pedidos...
                            </div>
                        ) : orders.length === 0 ? (
                            <div className="bg-white rounded-3xl border border-stone-200/70 p-14 text-center space-y-4">
                                <FiPackage className="mx-auto text-stone-300" size={44} />
                                <h2 className="font-editorial text-2xl font-bold text-stone-900">
                                    Aún no tienes pedidos registrados
                                </h2>
                                <p className="text-base text-stone-500">
                                    Explora el catálogo y realiza tu primer pedido en minutos.
                                </p>
                                <Link
                                    href="/catalogo"
                                    className="inline-flex items-center px-7 py-3.5 rounded-full bg-[#D4145A] hover:bg-[#B0124A] text-white text-sm font-semibold transition-colors"
                                >
                                    Explorar catálogo
                                </Link>
                            </div>
                        ) : (
                            orders.map((order) => {
                                const stepIndex = TRACKING_STEPS.findIndex((s) => s.label === order.status);
                                return (
                                    <article
                                        key={order.id}
                                        className="bg-white rounded-3xl border border-stone-200/70 shadow-sm overflow-hidden"
                                    >
                                        {/* Cabecera del pedido */}
                                        <div className="px-6 py-5 bg-stone-50/70 border-b border-stone-100 flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <span className="text-lg font-bold text-stone-900 tabular-nums">
                                                    Pedido #{order.id}
                                                </span>
                                                <span className={`px-3 py-1 rounded-full border text-xs font-semibold ${statusBadge(order.status)}`}>
                                                    {order.status}
                                                </span>
                                                <span className="text-sm text-stone-500">
                                                    {new Date(order.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                {order.payment_method && (
                                                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white border border-stone-200 text-stone-600">
                                                        {order.payment_method}
                                                    </span>
                                                )}
                                                <span className="text-xl font-bold text-[#D4145A] tabular-nums">
                                                    S/ {Number(order.total).toFixed(2)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-6 space-y-6">
                                            {/* Barra de progreso si no está cancelado */}
                                            {order.status !== "Cancelado" && stepIndex >= 0 && (
                                                <div className="relative pt-1 pb-2">
                                                    <div className="flex justify-between relative">
                                                        <div className="absolute top-4 left-0 right-0 h-1 bg-stone-200 rounded-full" />
                                                        <div
                                                            className="absolute top-4 left-0 h-1 bg-[#D4145A] rounded-full transition-all duration-500"
                                                            style={{
                                                                width: `${(stepIndex / (TRACKING_STEPS.length - 1)) * 100}%`,
                                                            }}
                                                        />
                                                        {TRACKING_STEPS.map((step, idx) => {
                                                            const Icon = step.icon;
                                                            const done = idx <= stepIndex;
                                                            return (
                                                                <div key={step.label} className="flex flex-col items-center gap-1.5 z-10">
                                                                    <div
                                                                        className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                                                                            done
                                                                                ? "bg-[#D4145A] border-[#D4145A] text-white"
                                                                                : "bg-white border-stone-200 text-stone-400"
                                                                        }`}
                                                                    >
                                                                        <Icon size={14} />
                                                                    </div>
                                                                    <span
                                                                        className={`text-xs font-semibold hidden sm:block ${
                                                                            done ? "text-[#D4145A]" : "text-stone-400"
                                                                        }`}
                                                                    >
                                                                        {step.label}
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Lista de productos del pedido */}
                                            {order.items && order.items.length > 0 && (
                                                <div className="divide-y divide-stone-100 border border-stone-100 rounded-2xl overflow-hidden">
                                                    {order.items.map((item, idx) => (
                                                        <div key={`${item.product_id}-${idx}`} className="p-3.5 flex items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                {item.imagen && (
                                                                    <div className="w-14 h-14 relative rounded-xl overflow-hidden bg-stone-100 shrink-0">
                                                                        <Image
                                                                            src={item.imagen}
                                                                            alt={item.nombre || "Arreglo"}
                                                                            fill
                                                                            className="object-cover"
                                                                        />
                                                                    </div>
                                                                )}
                                                                <div className="min-w-0">
                                                                    <p className="text-base font-semibold text-stone-900 truncate">
                                                                        {item.nombre || `Arreglo #${item.product_id}`}
                                                                    </p>
                                                                    <p className="text-sm text-stone-500 tabular-nums">
                                                                        {item.quantity} × S/ {Number(item.price_at_purchase).toFixed(2)}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <span className="text-base font-bold text-stone-900 tabular-nums shrink-0">
                                                                S/ {(item.quantity * Number(item.price_at_purchase)).toFixed(2)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Pie con dirección, horario, dedicatoria y comprobante */}
                                            <div className="space-y-2 pt-2">
                                                {order.shipping_address?.dedication && (
                                                    <p className="text-sm italic text-stone-600 bg-pink-50/60 border border-pink-100 rounded-xl px-4 py-2.5">
                                                        Dedicatoria: &ldquo;{order.shipping_address.dedication}&rdquo;
                                                    </p>
                                                )}
                                                <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-stone-600">
                                                    <div className="flex items-center gap-2">
                                                        <FiMapPin className="text-[#D4145A] shrink-0" size={16} />
                                                        <span>
                                                            {order.shipping_address?.address
                                                                ? `${order.shipping_address.address}${
                                                                      order.shipping_address.reference
                                                                          ? ` (${order.shipping_address.reference})`
                                                                          : ""
                                                                  }${
                                                                      order.shipping_address.deliveryDate
                                                                          ? ` · ${order.shipping_address.deliveryDate}`
                                                                          : ""
                                                                  }${
                                                                      order.shipping_address.deliverySlot
                                                                          ? ` (${order.shipping_address.deliverySlot})`
                                                                          : ""
                                                                  }`
                                                                : "Entrega coordinada"}
                                                        </span>
                                                    </div>

                                                    {order.voucher_url && (
                                                        <a
                                                            href={order.voucher_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1.5 font-semibold text-[#D4145A] hover:underline"
                                                        >
                                                            Ver comprobante <FiExternalLink size={15} />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })
                        )}
                    </section>
                )}

                {/* PESTAÑA 2: MIS DATOS */}
                {activeTab === "datos" && (
                    <section className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-8 max-w-2xl">
                        <h2 className="font-editorial text-3xl font-bold text-stone-900 mb-2">
                            Información Personal
                        </h2>
                        <p className="text-base text-stone-500 mb-6">
                            Actualiza tu nombre para tus próximos pedidos y entregas.
                        </p>

                        {profileMsg && (
                            <div
                                className={`mb-5 p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold ${
                                    profileMsg.type === "ok"
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                        : "bg-red-50 border-red-200 text-red-700"
                                }`}
                            >
                                {profileMsg.type === "ok" ? <FiCheckCircle size={18} /> : <FiAlertCircle size={18} />}
                                <span>{profileMsg.text}</span>
                            </div>
                        )}

                        <form onSubmit={handleSaveProfile} className="space-y-5">
                            <div>
                                <label htmlFor="profile-name" className="text-sm font-semibold text-stone-700 flex items-center gap-2 mb-2">
                                    <FiUser className="text-[#D4145A]" /> Nombre completo
                                </label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    required
                                    value={nameInput}
                                    onChange={(e) => setNameInput(e.target.value)}
                                    className="w-full px-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl text-base text-stone-900 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label htmlFor="profile-email" className="text-sm font-semibold text-stone-700 flex items-center gap-2 mb-2">
                                    <FiMail className="text-[#D4145A]" /> Correo electrónico
                                </label>
                                <input
                                    id="profile-email"
                                    type="email"
                                    value={user.email}
                                    disabled
                                    className="w-full px-4 py-3.5 bg-stone-100 border border-stone-200 rounded-xl text-base text-stone-500 cursor-not-allowed"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={savingProfile}
                                className="px-8 py-3.5 rounded-full bg-[#D4145A] hover:bg-[#B0124A] disabled:opacity-50 text-white text-base font-semibold transition-colors shadow-md shadow-[#D4145A]/20"
                            >
                                {savingProfile ? "Guardando..." : "Guardar cambios"}
                            </button>
                        </form>
                    </section>
                )}

                {/* PESTAÑA 3: SEGURIDAD */}
                {activeTab === "seguridad" && (
                    <section className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-8 max-w-2xl">
                        <h2 className="font-editorial text-3xl font-bold text-stone-900 mb-2">
                            Cambiar Contraseña
                        </h2>
                        <p className="text-base text-stone-500 mb-6">
                            Usa una contraseña segura de al menos 8 caracteres.
                        </p>

                        {passwordMsg && (
                            <div
                                className={`mb-5 p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold ${
                                    passwordMsg.type === "ok"
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                        : "bg-red-50 border-red-200 text-red-700"
                                }`}
                            >
                                {passwordMsg.type === "ok" ? <FiCheckCircle size={18} /> : <FiAlertCircle size={18} />}
                                <span>{passwordMsg.text}</span>
                            </div>
                        )}

                        <form onSubmit={handleChangePassword} className="space-y-5">
                            <div>
                                <label htmlFor="current-pw" className="block text-sm font-semibold text-stone-700 mb-2">
                                    Contraseña actual
                                </label>
                                <div className="relative">
                                    <input
                                        id="current-pw"
                                        type={showPasswords ? "text" : "password"}
                                        required
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="w-full pl-4 pr-12 py-3.5 bg-stone-50 border border-stone-200 rounded-xl text-base text-stone-900 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords((v) => !v)}
                                        aria-label={showPasswords ? "Ocultar contraseñas" : "Mostrar contraseñas"}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-400 hover:text-stone-700"
                                    >
                                        {showPasswords ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="new-pw" className="block text-sm font-semibold text-stone-700 mb-2">
                                    Nueva contraseña (mínimo 8 caracteres)
                                </label>
                                <input
                                    id="new-pw"
                                    type={showPasswords ? "text" : "password"}
                                    required
                                    minLength={8}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full px-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl text-base text-stone-900 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div>
                                <label htmlFor="confirm-pw" className="block text-sm font-semibold text-stone-700 mb-2">
                                    Confirmar nueva contraseña
                                </label>
                                <input
                                    id="confirm-pw"
                                    type={showPasswords ? "text" : "password"}
                                    required
                                    minLength={8}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full px-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl text-base text-stone-900 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                    placeholder="••••••••"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={savingPassword}
                                className="px-8 py-3.5 rounded-full bg-[#D4145A] hover:bg-[#B0124A] disabled:opacity-50 text-white text-base font-semibold transition-colors shadow-md shadow-[#D4145A]/20"
                            >
                                {savingPassword ? "Actualizando..." : "Actualizar contraseña"}
                            </button>
                        </form>
                    </section>
                )}
            </div>
        </div>
    );
}
