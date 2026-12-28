"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import {
    FiBox,
    FiShoppingCart,
    FiPieChart,
    FiSettings,
    FiLogOut,
    FiMenu,
    FiX,
    FiExternalLink,
    FiImage,
    FiCalendar,
    FiUsers,
    FiBarChart2,
} from "react-icons/fi";

const adminMenuItems = [
    { name: "Dashboard", icon: FiPieChart, path: "/admin", adminOnly: false },
    { name: "Pedidos", icon: FiShoppingCart, path: "/admin/pedidos", adminOnly: false },
    { name: "Productos", icon: FiBox, path: "/admin/productos", adminOnly: false },
    { name: "Eventos", icon: FiCalendar, path: "/admin/eventos", adminOnly: false },
    { name: "Usuarios", icon: FiUsers, path: "/admin/usuarios", adminOnly: true },
    { name: "Reportes", icon: FiBarChart2, path: "/admin/reportes", adminOnly: true },
    { name: "Contenido", icon: FiImage, path: "/admin/contenido", adminOnly: true },
    { name: "Configuración", icon: FiSettings, path: "/admin/config", adminOnly: true },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
    const { user, signOut } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const isAdmin = user?.role === "admin";
    const visibleItems = adminMenuItems.filter((item) => !item.adminOnly || isAdmin);

    const isItemActive = (path: string) =>
        path === "/admin" ? pathname === "/admin" : pathname.startsWith(path);

    return (
        <div className="min-h-screen bg-[#faf9f7] flex text-stone-900">
            {/* Backdrop móvil */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs z-40 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar izquierda */}
            <aside
                className={`fixed inset-y-0 left-0 w-64 bg-[#1c1316] text-stone-200 z-50 transition-transform duration-300 ease-[var(--ease-out-expo)] flex flex-col border-r border-white/10 ${
                    mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                }`}
            >
                <div className="px-6 py-6 flex items-center justify-between border-b border-white/10">
                    <Link href="/admin" className="flex flex-col">
                        <span className="font-editorial text-2xl font-bold text-white leading-none">
                            Florería Rosmery
                        </span>
                        <span className="text-xs font-medium text-[#FF6F91] mt-1">
                            {isAdmin ? "Administración" : "Panel de Trabajador"}
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Cerrar menú"
                        className="lg:hidden p-1.5 text-stone-400 hover:text-white"
                    >
                        <FiX size={22} />
                    </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1.5" aria-label="Navegación administrativa">
                    {visibleItems.map((item) => {
                        const Icon = item.icon;
                        const active = isItemActive(item.path);
                        return (
                            <Link
                                key={item.name}
                                href={item.path}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                                    active
                                        ? "bg-[#D4145A] text-white shadow-md shadow-[#D4145A]/25"
                                        : "text-stone-300 hover:bg-white/5 hover:text-white"
                                }`}
                            >
                                <Icon size={19} className="shrink-0" />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-white/10 space-y-2">
                    {user && (
                        <div className="px-4 py-2.5 rounded-xl bg-white/5 mb-2">
                            <p className="text-sm font-semibold text-white truncate">{user.name || "Administrador"}</p>
                            <p className="text-xs text-stone-400 truncate">{user.email}</p>
                        </div>
                    )}
                    <Link
                        href="/"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-stone-300 hover:bg-white/5 hover:text-white rounded-xl transition-colors"
                    >
                        <FiExternalLink size={18} />
                        <span>Ver tienda</span>
                    </Link>
                    <button
                        type="button"
                        onClick={async () => {
                            await signOut();
                            router.push("/");
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 rounded-xl transition-colors"
                    >
                        <FiLogOut size={18} />
                        <span>Cerrar sesión</span>
                    </button>
                </div>
            </aside>

            {/* Contenido principal */}
            <div className="flex-1 lg:ml-64 min-h-screen flex flex-col">
                <header className="lg:hidden sticky top-0 bg-white/90 backdrop-blur-md z-30 px-5 py-4 flex items-center justify-between border-b border-stone-200">
                    <span className="font-editorial text-xl font-bold text-stone-900">Florería Rosmery</span>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Abrir menú administrativo"
                        className="p-2 rounded-xl bg-stone-100 text-stone-700"
                    >
                        <FiMenu size={22} />
                    </button>
                </header>

                <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
