"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { FiArrowLeft, FiAlertCircle, FiCheckCircle, FiEye, FiEyeOff, FiLoader } from "react-icons/fi";
import { api, json } from "@/lib/api-client";

function getSafeNext(raw: string | null): string | null {
    if (!raw) return null;
    if (!raw.startsWith("/") || raw.startsWith("//")) return null;
    if (raw.startsWith("/iniciosesion") || raw.startsWith("/registro")) return null;
    return raw;
}

function RegisterContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const safeNext = getSafeNext(searchParams.get("next"));
    const loginHref = safeNext ? `/iniciosesion?next=${encodeURIComponent(safeNext)}` : "/iniciosesion";

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await api("session", json("POST", { action: "register", ...formData }));
            setSuccess(true);
            setTimeout(() => {
                router.push(loginHref);
            }, 2000);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Ocurrió un error al registrarse");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#faf9f7]">
            {/* Lado visual */}
            <div className="relative hidden lg:block bg-[#1c1316]">
                <Image
                    src="/img/global/FondoInicioSesion.jpg"
                    alt="Arreglo floral Florería Rosmery"
                    fill
                    priority
                    className="object-cover opacity-75"
                    quality={85}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c1316]/90 via-[#1c1316]/30 to-transparent" />
                <div className="absolute top-8 left-8 z-10">
                    <Link
                        href={safeNext || "/"}
                        className="inline-flex items-center gap-2 text-white/90 hover:text-white text-sm font-semibold transition-colors"
                    >
                        <FiArrowLeft size={18} /> Volver
                    </Link>
                </div>
                <div className="absolute bottom-12 left-12 right-12 z-10 text-white">
                    <h2 className="font-editorial text-4xl font-bold leading-tight">
                        Crea tu cuenta y realiza tus pedidos en minutos
                    </h2>
                </div>
            </div>

            {/* Formulario */}
            <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
                <div className="w-full max-w-md mx-auto">
                    <div className="lg:hidden mb-8">
                        <Link
                            href={safeNext || "/"}
                            className="inline-flex items-center gap-2 text-stone-600 hover:text-[#D4145A] text-sm font-semibold"
                        >
                            <FiArrowLeft size={18} /> Volver
                        </Link>
                    </div>

                    <h1 className="font-editorial text-4xl font-bold text-stone-900">
                        Crea tu Cuenta
                    </h1>
                    <p className="text-base text-stone-500 mt-2">
                        Guarda tus pedidos y realiza el seguimiento de tus entregas.
                    </p>

                    {error && (
                        <div className="mt-6 bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3 text-red-700">
                            <FiAlertCircle className="shrink-0" size={18} />
                            <p className="text-sm font-semibold">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="mt-6 bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-center gap-3 text-emerald-700">
                            <FiCheckCircle className="shrink-0" size={18} />
                            <p className="text-sm font-semibold">Registro exitoso. Redirigiendo al inicio de sesión...</p>
                        </div>
                    )}

                    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="name" className="block text-sm font-semibold text-stone-700 mb-1.5">
                                Nombre completo
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-3.5 rounded-xl bg-white border border-stone-200 text-base text-stone-900 placeholder:text-stone-400 focus:border-[#D4145A] focus:outline-none transition-colors"
                                placeholder="Ej. Juan Pérez"
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-stone-700 mb-1.5">
                                Correo electrónico
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full px-4 py-3.5 rounded-xl bg-white border border-stone-200 text-base text-stone-900 placeholder:text-stone-400 focus:border-[#D4145A] focus:outline-none transition-colors"
                                placeholder="correo@ejemplo.com"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-stone-700 mb-1.5">
                                Contraseña (mínimo 8 caracteres)
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    minLength={8}
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3.5 rounded-xl bg-white border border-stone-200 text-base text-stone-900 placeholder:text-stone-400 focus:border-[#D4145A] focus:outline-none transition-colors"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-400 hover:text-stone-700"
                                >
                                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center items-center py-4 px-6 rounded-full text-base font-semibold text-white bg-[#D4145A] hover:bg-[#B0124A] transition-colors shadow-lg shadow-[#D4145A]/20 disabled:opacity-60"
                        >
                            {loading ? "Registrando..." : "Registrarme"}
                        </button>

                        <div className="border-t border-stone-200 pt-6 text-center">
                            <p className="text-sm text-stone-600">
                                ¿Ya tienes una cuenta?{" "}
                                <Link href={loginHref} className="font-semibold text-[#D4145A] hover:underline">
                                    Inicia sesión aquí
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function RegistroPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
                    <FiLoader className="animate-spin text-4xl text-[#D4145A]" />
                </div>
            }
        >
            <RegisterContent />
        </Suspense>
    );
}
