"use client";

import React, { useEffect, useState } from "react";
import { FiSearch, FiShield, FiUser } from "react-icons/fi";
import { api, json, result } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";

interface AdminUserRow {
    id: number;
    name: string | null;
    email: string;
    role: "admin" | "worker" | "user";
    created_at: string;
    order_count: number;
    total_spent: number;
}

export default function AdminUsersPage() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<AdminUserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<"Todos" | "admin" | "worker" | "user">("Todos");

    const loadUsers = async () => {
        setLoading(true);
        const { data, error } = await result(api<AdminUserRow[]>("admin/users"));
        if (!error && data) setUsers(data);
        setLoading(false);
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadUsers();
    }, []);

    const changeRole = async (id: number, role: "admin" | "worker" | "user") => {
        const { error } = await result(api("admin/users", json("PATCH", { id, role })));
        if (error) {
            alert(error.message);
            return;
        }
        setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    };

    const filtered = users.filter((u) => {
        const term = search.toLowerCase();
        const matchesSearch =
            (u.name || "").toLowerCase().includes(term) ||
            u.email.toLowerCase().includes(term);
        const matchesRole = roleFilter === "Todos" || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="space-y-8">
            <header className="border-b border-stone-200 pb-6">
                <h1 className="font-editorial text-4xl font-bold text-stone-900">
                    Clientes y Roles
                </h1>
                <p className="text-base text-stone-500 mt-1">
                    Administra cuentas registradas, historial de compras y permisos de acceso.
                </p>
            </header>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por nombre o correo..."
                        className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200 rounded-2xl text-sm focus:border-[#D4145A] focus:outline-none"
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {(["Todos", "admin", "worker", "user"] as const).map((r) => (
                        <button
                            key={r}
                            type="button"
                            onClick={() => setRoleFilter(r)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                                roleFilter === r
                                    ? "bg-[#D4145A] text-white border-[#D4145A]"
                                    : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                            }`}
                        >
                            {r === "Todos" ? "Todos" : r === "admin" ? "Administradores" : r === "worker" ? "Trabajadores" : "Clientes"}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-stone-50 border-b border-stone-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Usuario</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Registro</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider text-center">Pedidos</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider text-right">Total comprado</th>
                                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider text-right">Rol</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-stone-400">
                                        Cargando usuarios...
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-stone-400">
                                        No se encontraron usuarios.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((u) => {
                                    const isSelf = currentUser?.id === u.id;
                                    return (
                                        <tr key={u.id} className="hover:bg-stone-50/70 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-pink-50 text-[#D4145A] flex items-center justify-center font-bold text-sm shrink-0">
                                                        {(u.name || u.email).charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-stone-900">
                                                            {u.name || "Sin nombre"} {isSelf && <span className="text-xs text-[#D4145A]">(Tú)</span>}
                                                        </p>
                                                        <p className="text-xs text-stone-500">{u.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-stone-600 tabular-nums">
                                                {new Date(u.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-semibold text-stone-800 text-center tabular-nums">
                                                {u.order_count}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-bold text-stone-900 text-right tabular-nums">
                                                S/ {Number(u.total_spent).toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                                            u.role === "admin"
                                                                ? "bg-pink-50 text-[#D4145A] border-pink-200"
                                                                : u.role === "worker"
                                                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                                                    : "bg-stone-100 text-stone-700 border-stone-200"
                                                        }`}
                                                    >
                                                        {u.role === "admin" ? <FiShield size={12} /> : <FiUser size={12} />}
                                                        {u.role === "admin" ? "Admin" : u.role === "worker" ? "Trabajador" : "Cliente"}
                                                    </span>
                                                    <select
                                                        value={u.role}
                                                        disabled={isSelf}
                                                        onChange={(e) => changeRole(u.id, e.target.value as "admin" | "worker" | "user")}
                                                        aria-label={`Cambiar rol de ${u.email}`}
                                                        className="px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-700 disabled:opacity-50"
                                                    >
                                                        <option value="user">Cliente</option>
                                                        <option value="worker">Trabajador</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
