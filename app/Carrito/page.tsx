"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
    FiShoppingBag,
    FiTrash2,
    FiMinus,
    FiPlus,
    FiArrowLeft,
    FiArrowRight,
    FiUpload,
    FiCheck,
    FiCheckCircle,
    FiCopy,
    FiCreditCard,
    FiTruck,
    FiSmartphone,
    FiLock,
} from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { api } from "@/lib/api-client";
import { paymentMethods, voucherRequiredMethods, maxVoucherBytes } from "@/lib/order-options";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

function DemoQrGraphic() {
    const cells = [
        1, 1, 1, 0, 1, 0, 1, 1, 1,
        1, 0, 1, 0, 0, 1, 1, 0, 1,
        1, 1, 1, 0, 1, 0, 1, 1, 1,
        0, 0, 0, 1, 0, 1, 0, 0, 0,
        1, 0, 1, 1, 1, 0, 1, 0, 1,
        0, 1, 0, 0, 1, 1, 0, 1, 0,
        1, 1, 1, 0, 1, 0, 1, 0, 1,
        1, 0, 1, 1, 0, 1, 0, 1, 0,
        1, 1, 1, 0, 1, 0, 1, 1, 1,
    ];
    return (
        <svg viewBox="0 0 90 90" className="w-32 h-32 rounded-xl bg-white p-2 border border-stone-200 shrink-0" aria-label="Código QR de demostración">
            {cells.map((on, idx) =>
                on ? (
                    <rect
                        key={idx}
                        x={(idx % 9) * 10}
                        y={Math.floor(idx / 9) * 10}
                        width={9}
                        height={9}
                        rx={1.5}
                        fill="#1c1316"
                    />
                ) : null
            )}
        </svg>
    );
}

export default function CarritoPage() {
    const { cart, removeFromCart, addToCart, decreaseQuantity, totalPrice, totalItems, clearCart } = useCart();
    const { user } = useAuth();
    const router = useRouter();

    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [confirmedOrder, setConfirmedOrder] = useState<{ id: number; total: number; status: string; method: string } | null>(null);

    // Paso 1: dedicatoria
    const [dedication, setDedication] = useState("");

    // Paso 2: entrega
    const [address, setAddress] = useState("");
    const [reference, setReference] = useState("");
    const [phone, setPhone] = useState("");

    // Paso 3: pago
    const [paymentMethod, setPaymentMethod] = useState<string>("Yape");
    const [voucherFile, setVoucherFile] = useState<File | null>(null);
    const [voucherPreview, setVoucherPreview] = useState<string | null>(null);
    const [cardHolder, setCardHolder] = useState("");
    const [cardNumber, setCardNumber] = useState("");
    const [cardExpiry, setCardExpiry] = useState("");
    const [cardCvv, setCardCvv] = useState("");
    const [copiedText, setCopiedText] = useState("");

    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [error, setError] = useState("");
    const submitting = useRef(false);

    useEffect(() => {
        if (!voucherFile) return;
        const url = URL.createObjectURL(voucherFile);
        setVoucherPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [voucherFile]);

    const handleCopy = (value: string, label: string) => {
        navigator.clipboard?.writeText(value).catch(() => {});
        setCopiedText(label);
        setTimeout(() => setCopiedText(""), 1600);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        setError("");
        setVoucherPreview(null);
        if (!file || file.size > maxVoucherBytes) {
            setVoucherFile(null);
            if (file) setError("El comprobante debe pesar como máximo 4 MB.");
            return;
        }
        setVoucherFile(file);
    };

    const handleCardNumberChange = (val: string) => {
        const digits = val.replace(/\D/g, "").slice(0, 16);
        setCardNumber(digits.replace(/(\d{4})(?=\d)/g, "$1 "));
    };

    const handleExpiryChange = (val: string) => {
        const digits = val.replace(/\D/g, "").slice(0, 4);
        setCardExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
    };

    const goToStep2 = () => {
        setError("");
        if (!user) {
            router.push("/iniciosesion?next=/Carrito");
            return;
        }
        setStep(2);
    };

    const goToStep3 = () => {
        setError("");
        if (!address.trim() || !phone.trim()) {
            setError("Completa la dirección de entrega y el teléfono de contacto.");
            return;
        }
        setStep(3);
    };

    const needsVoucher = voucherRequiredMethods.includes(paymentMethod);
    const isCard = paymentMethod === "Tarjeta (Débito/Crédito)";

    const handleCheckout = async () => {
        if (submitting.current || !cart.length) return;
        if (!user) {
            router.push("/iniciosesion?next=/Carrito");
            return;
        }
        if (needsVoucher && !voucherFile) {
            setError("Adjunta el comprobante de pago para continuar.");
            return;
        }
        const cardDigits = cardNumber.replace(/\D/g, "");
        if (isCard) {
            if (!cardHolder.trim() || cardDigits.length < 16 || cardExpiry.length < 5 || cardCvv.replace(/\D/g, "").length < 3) {
                setError("Completa los datos de tu tarjeta (16 dígitos, MM/AA y CVV).");
                return;
            }
        }

        submitting.current = true;
        setIsCheckingOut(true);
        setError("");
        try {
            const items = cart.map(({ id, quantity, precio }) => ({ id, quantity, precio }));
            const fingerprint = JSON.stringify([
                user.id,
                items,
                paymentMethod,
                address.trim(),
                reference.trim(),
                phone.trim(),
                dedication.trim(),
                voucherFile?.name || "",
                voucherFile?.size || 0,
            ]);
            const previous = sessionStorage.getItem("checkout_request");
            const saved = previous ? JSON.parse(previous) : null;
            const requestId = saved?.fingerprint === fingerprint ? saved.requestId : crypto.randomUUID();
            sessionStorage.setItem("checkout_request", JSON.stringify({ fingerprint, requestId }));

            const form = new FormData();
            form.set("requestId", requestId);
            form.set("items", JSON.stringify(items));
            form.set("method", paymentMethod);
            form.set("address", address.trim());
            form.set("reference", reference.trim());
            form.set("phone", phone.trim());
            form.set("dedication", dedication.trim());
            if (isCard) form.set("cardLast4", cardDigits.slice(-4));
            if (voucherFile && needsVoucher) form.set("voucher", voucherFile);

            const created = await api<{ id: number; total: number; status: string }>("orders", {
                method: "POST",
                body: form,
            });
            clearCart();
            sessionStorage.removeItem("checkout_request");
            setConfirmedOrder({
                id: created.id,
                total: Number(created.total),
                status: created.status || "Pendiente",
                method: paymentMethod,
            });
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "No se pudo confirmar el pedido.");
        } finally {
            submitting.current = false;
            setIsCheckingOut(false);
        }
    };

    // Pantalla de confirmación final
    if (confirmedOrder) {
        return (
            <div className="min-h-screen bg-[#faf9f7] pt-28 pb-24 px-4 flex items-center justify-center">
                <div className="max-w-xl w-full bg-white rounded-3xl border border-stone-200/70 shadow-xl p-8 sm:p-12 text-center space-y-6">
                    <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                        <FiCheckCircle size={40} />
                    </div>
                    <div>
                        <h1 className="font-editorial text-4xl font-bold text-stone-900">
                            Pedido Confirmado
                        </h1>
                        <p className="text-base text-stone-600 mt-2">
                            Registramos tu orden <strong className="text-stone-900 tabular-nums">#{confirmedOrder.id}</strong> correctamente.
                        </p>
                    </div>

                    <div className="bg-stone-50 border border-stone-200/70 rounded-2xl p-5 text-left space-y-2.5 text-sm">
                        <div className="flex justify-between">
                            <span className="text-stone-500">Número de pedido</span>
                            <span className="font-bold text-stone-900 tabular-nums">#{confirmedOrder.id}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-stone-500">Método de pago</span>
                            <span className="font-semibold text-stone-800">{confirmedOrder.method}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-stone-500">Estado inicial</span>
                            <span className="font-semibold text-[#D4145A]">{confirmedOrder.status}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-stone-200 text-base">
                            <span className="font-semibold text-stone-700">Total</span>
                            <span className="font-bold text-stone-900 tabular-nums">S/ {confirmedOrder.total.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <Link
                            href="/perfil"
                            className="flex-1 py-3.5 px-6 rounded-full bg-[#D4145A] hover:bg-[#B0124A] text-white text-sm font-semibold transition-colors shadow-md shadow-[#D4145A]/20"
                        >
                            Ver en Mi Perfil
                        </Link>
                        <Link
                            href="/rastreo"
                            className="flex-1 py-3.5 px-6 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 text-sm font-semibold transition-colors"
                        >
                            Rastrear Pedido
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#faf9f7] pt-28 pb-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                {/* Cabecera */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-6 mb-8">
                    <div>
                        <Link
                            href="/catalogo"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-[#D4145A] mb-3 transition-colors"
                        >
                            <FiArrowLeft size={16} /> Seguir comprando
                        </Link>
                        <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-stone-900">
                            Proceso de Compra
                        </h1>
                    </div>
                    <p className="text-sm font-semibold text-stone-500">
                        {totalItems} {totalItems === 1 ? "producto" : "productos"}
                    </p>
                </div>

                {cart.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-14 md:p-20 flex flex-col items-center justify-center text-center space-y-5">
                        <div className="w-20 h-20 bg-stone-50 border border-stone-200/70 rounded-full flex items-center justify-center text-stone-300">
                            <FiShoppingBag size={36} />
                        </div>
                        <div>
                            <h2 className="font-editorial text-3xl font-bold text-stone-900">Tu carrito está vacío</h2>
                            <p className="text-base text-stone-500 mt-2">
                                Explora nuestros arreglos florales y agrega tu favorito.
                            </p>
                        </div>
                        <Link
                            href="/catalogo"
                            className="px-8 py-3.5 bg-[#D4145A] hover:bg-[#B0124A] text-white rounded-full text-sm font-semibold transition-colors shadow-lg shadow-[#D4145A]/20"
                        >
                            Explorar catálogo
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Indicador de pasos */}
                        <ol className="grid grid-cols-3 gap-3 mb-8">
                            {[
                                { n: 1 as const, label: "1. Tu Carrito" },
                                { n: 2 as const, label: "2. Entrega" },
                                { n: 3 as const, label: "3. Pago" },
                            ].map((s) => {
                                const active = step === s.n;
                                const done = step > s.n;
                                return (
                                    <li
                                        key={s.n}
                                        className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border text-sm font-semibold transition-colors ${
                                            active
                                                ? "bg-[#D4145A] text-white border-[#D4145A] shadow-sm"
                                                : done
                                                    ? "bg-pink-50 text-[#D4145A] border-pink-200"
                                                    : "bg-white text-stone-400 border-stone-200"
                                        }`}
                                    >
                                        {done && <FiCheck size={16} />}
                                        <span>{s.label}</span>
                                    </li>
                                );
                            })}
                        </ol>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            {/* Columna principal del paso activo */}
                            <div className="lg:col-span-8 space-y-6">
                                {/* PASO 1: CARRITO Y DEDICATORIA */}
                                {step === 1 && (
                                    <>
                                        <section className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6 space-y-4">
                                            <h2 className="font-editorial text-2xl font-bold text-stone-900">
                                                Arreglos seleccionados
                                            </h2>
                                            <div className="divide-y divide-stone-100">
                                                {cart.map((item) => (
                                                    <div key={item.id} className="py-4 first:pt-2 last:pb-0 flex flex-col sm:flex-row gap-4 items-center">
                                                        <div className="w-24 h-24 relative rounded-2xl overflow-hidden shrink-0 bg-stone-100">
                                                            <Image src={item.imagen} alt={item.nombre} fill className="object-cover" />
                                                        </div>
                                                        <div className="flex-1 min-w-0 w-full text-center sm:text-left">
                                                            <h3 className="font-editorial text-xl font-bold text-stone-900 truncate">{item.nombre}</h3>
                                                            <p className="text-sm text-stone-500">{item.categoria}</p>
                                                            <div className="flex items-center justify-between mt-3">
                                                                <p className="text-base font-bold text-[#D4145A] tabular-nums">
                                                                    S/ {item.precio.toFixed(2)}
                                                                </p>
                                                                <div className="flex items-center gap-2 bg-stone-50 p-1 rounded-xl border border-stone-200/70">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => decreaseQuantity(item.id)}
                                                                        aria-label="Disminuir cantidad"
                                                                        className="p-2 hover:bg-white hover:text-[#D4145A] rounded-lg transition-colors text-stone-500"
                                                                    >
                                                                        <FiMinus size={15} />
                                                                    </button>
                                                                    <span className="w-8 text-center text-sm font-bold text-stone-800 tabular-nums">
                                                                        {item.quantity}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => addToCart(item)}
                                                                        aria-label="Aumentar cantidad"
                                                                        className="p-2 hover:bg-white hover:text-[#D4145A] rounded-lg transition-colors text-stone-500"
                                                                    >
                                                                        <FiPlus size={15} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeFromCart(item.id)}
                                                            className="p-2.5 text-stone-400 hover:text-red-600 transition-colors"
                                                            title="Eliminar"
                                                            aria-label="Eliminar producto"
                                                        >
                                                            <FiTrash2 size={18} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>

                                        <section className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6 space-y-3">
                                            <h2 className="font-editorial text-2xl font-bold text-stone-900">
                                                Tarjeta dedicatoria (opcional)
                                            </h2>
                                            <textarea
                                                rows={3}
                                                maxLength={300}
                                                value={dedication}
                                                onChange={(e) => setDedication(e.target.value)}
                                                placeholder="Escribe un mensaje especial para incluir impreso junto a tu arreglo..."
                                                className="w-full px-4 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none resize-none"
                                            />
                                            <p className="text-xs text-stone-400 text-right tabular-nums">
                                                {dedication.length} / 300 caracteres
                                            </p>
                                        </section>

                                        <div className="flex justify-end">
                                            <button
                                                type="button"
                                                onClick={goToStep2}
                                                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#D4145A] hover:bg-[#B0124A] text-white text-base font-semibold transition-colors shadow-lg shadow-[#D4145A]/20"
                                            >
                                                <span>{user ? "Continuar a entrega" : "Iniciar sesión para continuar"}</span>
                                                <FiArrowRight size={18} />
                                            </button>
                                        </div>
                                    </>
                                )}

                                {/* PASO 2: ENTREGA */}
                                {step === 2 && (
                                    <section className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6 sm:p-8 space-y-5">
                                        <h2 className="font-editorial text-3xl font-bold text-stone-900">
                                            Datos de Entrega
                                        </h2>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            <div className="sm:col-span-2">
                                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                                    Dirección completa *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={address}
                                                    onChange={(e) => setAddress(e.target.value)}
                                                    placeholder="Ej. Av. Larco 450, Miraflores"
                                                    className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                                    Teléfono de contacto *
                                                </label>
                                                <input
                                                    type="tel"
                                                    required
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    placeholder="Ej. 900 123 456"
                                                    className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                                    Referencia (opcional)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={reference}
                                                    onChange={(e) => setReference(e.target.value)}
                                                    placeholder="Frente al parque, dpto. 302"
                                                    className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                                />
                                            </div>
                                        </div>

                                        {error && (
                                            <p role="alert" className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                                                {error}
                                            </p>
                                        )}

                                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-100">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setError("");
                                                    setStep(1);
                                                }}
                                                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold transition-colors"
                                            >
                                                <FiArrowLeft size={16} /> Volver
                                            </button>
                                            <button
                                                type="button"
                                                onClick={goToStep3}
                                                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#D4145A] hover:bg-[#B0124A] text-white text-base font-semibold transition-colors shadow-lg shadow-[#D4145A]/20"
                                            >
                                                <span>Continuar al pago</span>
                                                <FiArrowRight size={18} />
                                            </button>
                                        </div>
                                    </section>
                                )}

                                {/* PASO 3: PAGO */}
                                {step === 3 && (
                                    <section className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6 sm:p-8 space-y-6">
                                        <h2 className="font-editorial text-3xl font-bold text-stone-900">
                                            Elige tu Método de Pago
                                        </h2>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {paymentMethods.map((method) => {
                                                const active = paymentMethod === method;
                                                return (
                                                    <label
                                                        key={method}
                                                        className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${
                                                            active
                                                                ? "border-[#D4145A] bg-pink-50/60"
                                                                : "border-stone-200 hover:border-stone-300"
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="paymentMethod"
                                                            className="accent-[#D4145A] w-4 h-4"
                                                            checked={active}
                                                            onChange={() => {
                                                                setPaymentMethod(method);
                                                                setError("");
                                                            }}
                                                        />
                                                        <span className={`text-sm font-semibold ${active ? "text-[#D4145A]" : "text-stone-800"}`}>
                                                            {method}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>

                                        {/* Instrucciones Yape / Plin */}
                                        {(paymentMethod === "Yape" || paymentMethod === "Plin") && (
                                            <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-5">
                                                <DemoQrGraphic />
                                                <div className="space-y-2 text-center sm:text-left">
                                                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D4145A]">
                                                        <FiSmartphone size={16} /> Paga con {paymentMethod}
                                                    </p>
                                                    <p className="text-base text-stone-700">
                                                        Escanea el QR o envía <strong className="tabular-nums">S/ {totalPrice.toFixed(2)}</strong> al número:
                                                    </p>
                                                    <div className="flex items-center justify-center sm:justify-start gap-2">
                                                        <span className="text-xl font-bold text-stone-900 tabular-nums">900 123 456</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopy("900123456", "Número")}
                                                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-stone-200 text-xs font-semibold text-stone-700 hover:border-[#D4145A]"
                                                        >
                                                            <FiCopy size={13} /> {copiedText === "Número" ? "Copiado" : "Copiar"}
                                                        </button>
                                                    </div>
                                                    <p className="text-xs text-stone-500">Titular: Florería Rosmery S.A.C.</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Instrucciones BCP */}
                                        {paymentMethod === "Transferencia BCP" && (
                                            <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-5 space-y-3 text-sm">
                                                <p className="font-semibold text-stone-900">Datos de cuenta bancaria (Soles - BCP)</p>
                                                <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2.5 rounded-xl border border-stone-200">
                                                    <span>Cuenta: <strong className="tabular-nums">191-00001234-0-00</strong></span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy("19100001234000", "Cuenta")}
                                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#D4145A]"
                                                    >
                                                        <FiCopy size={13} /> {copiedText === "Cuenta" ? "Copiado" : "Copiar"}
                                                    </button>
                                                </div>
                                                <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2.5 rounded-xl border border-stone-200">
                                                    <span>CCI: <strong className="tabular-nums">002-191-000001234000-51</strong></span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy("00219100000123400051", "CCI")}
                                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#D4145A]"
                                                    >
                                                        <FiCopy size={13} /> {copiedText === "CCI" ? "Copiado" : "Copiar"}
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Formulario Tarjeta */}
                                        {isCard && (
                                            <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-5 space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-stone-900">
                                                        <FiCreditCard size={17} className="text-[#D4145A]" /> Pago con Tarjeta (Modo Demo)
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-semibold">
                                                        <FiLock size={13} /> Confirmación inmediata
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div className="sm:col-span-2">
                                                        <label className="block text-xs font-semibold text-stone-600 mb-1">Titular de la tarjeta</label>
                                                        <input
                                                            type="text"
                                                            value={cardHolder}
                                                            onChange={(e) => setCardHolder(e.target.value)}
                                                            placeholder="Nombre como figura en la tarjeta"
                                                            className="w-full px-4 py-3 rounded-xl bg-white border border-stone-200 text-sm focus:border-[#D4145A] focus:outline-none"
                                                        />
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <label className="block text-xs font-semibold text-stone-600 mb-1">Número de tarjeta</label>
                                                        <input
                                                            type="text"
                                                            inputMode="numeric"
                                                            value={cardNumber}
                                                            onChange={(e) => handleCardNumberChange(e.target.value)}
                                                            placeholder="4557 8800 1234 5678"
                                                            className="w-full px-4 py-3 rounded-xl bg-white border border-stone-200 text-sm tabular-nums focus:border-[#D4145A] focus:outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-stone-600 mb-1">Vencimiento</label>
                                                        <input
                                                            type="text"
                                                            inputMode="numeric"
                                                            value={cardExpiry}
                                                            onChange={(e) => handleExpiryChange(e.target.value)}
                                                            placeholder="MM/AA"
                                                            className="w-full px-4 py-3 rounded-xl bg-white border border-stone-200 text-sm tabular-nums focus:border-[#D4145A] focus:outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-stone-600 mb-1">CVV</label>
                                                        <input
                                                            type="password"
                                                            inputMode="numeric"
                                                            maxLength={4}
                                                            value={cardCvv}
                                                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                                                            placeholder="123"
                                                            className="w-full px-4 py-3 rounded-xl bg-white border border-stone-200 text-sm tabular-nums focus:border-[#D4145A] focus:outline-none"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Instrucciones Contra Entrega */}
                                        {paymentMethod === "Contra Entrega" && (
                                            <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-5 flex items-start gap-4">
                                                <div className="w-11 h-11 rounded-xl bg-pink-50 text-[#D4145A] flex items-center justify-center shrink-0">
                                                    <FiTruck size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-base font-semibold text-stone-900">Pago al recibir tu pedido</p>
                                                    <p className="text-sm text-stone-600 mt-1">
                                                        Paga en efectivo, Yape o POS al momento de la entrega. No necesitas subir comprobante ahora.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Subida de comprobante solo cuando aplica */}
                                        {needsVoucher && (
                                            <div>
                                                <label className="block text-sm font-semibold text-stone-700 mb-2">
                                                    Adjunta tu comprobante de pago *
                                                </label>
                                                <div className="relative group">
                                                    <input
                                                        type="file"
                                                        aria-label="Comprobante de pago"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        onChange={handleFileChange}
                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                    />
                                                    <div className="border-2 border-dashed border-stone-300 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 group-hover:border-[#D4145A]/50 transition-colors bg-stone-50/50">
                                                        {voucherPreview ? (
                                                            <div className="relative w-full max-w-xs aspect-video rounded-xl overflow-hidden">
                                                                <Image src={voucherPreview} alt="Vista previa del comprobante" fill className="object-cover" />
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <FiUpload className="text-[#D4145A]" size={22} />
                                                                <span className="text-sm font-semibold text-stone-700">
                                                                    Subir captura (JPG, PNG o WebP)
                                                                </span>
                                                                <span className="text-xs text-stone-500">Máximo 4 MB</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {error && (
                                            <p role="alert" className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                                                {error}
                                            </p>
                                        )}

                                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-100">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setError("");
                                                    setStep(2);
                                                }}
                                                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold transition-colors"
                                            >
                                                <FiArrowLeft size={16} /> Volver
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleCheckout}
                                                disabled={isCheckingOut}
                                                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#D4145A] hover:bg-[#B0124A] disabled:opacity-50 text-white text-base font-semibold transition-colors shadow-lg shadow-[#D4145A]/20"
                                            >
                                                {isCheckingOut ? "Confirmando pedido..." : `Confirmar pedido · S/ ${totalPrice.toFixed(2)}`}
                                            </button>
                                        </div>
                                    </section>
                                )}
                            </div>

                            {/* Resumen fijo lateral */}
                            <aside className="lg:col-span-4 bg-white rounded-3xl border border-stone-200/70 shadow-sm p-6 space-y-5 lg:sticky lg:top-28">
                                <h2 className="font-editorial text-2xl font-bold text-stone-900">Resumen</h2>

                                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 text-sm">
                                    {cart.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between gap-2">
                                            <span className="text-stone-700 truncate">
                                                {item.quantity} × {item.nombre}
                                            </span>
                                            <span className="font-semibold text-stone-900 tabular-nums shrink-0">
                                                S/ {(item.precio * item.quantity).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-stone-200 pt-4 space-y-2.5 text-base">
                                    <div className="flex justify-between text-stone-600">
                                        <span>Subtotal</span>
                                        <span className="tabular-nums">S/ {totalPrice.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-stone-600">
                                        <span>Envío</span>
                                        <span className="text-emerald-700 font-semibold">Gratis</span>
                                    </div>
                                    <div className="flex justify-between text-xl font-bold text-stone-900 pt-3 border-t border-stone-100">
                                        <span>Total</span>
                                        <span className="tabular-nums">S/ {totalPrice.toFixed(2)}</span>
                                    </div>
                                </div>

                                {address && step >= 2 && (
                                    <div className="pt-3 border-t border-stone-100 text-xs text-stone-500 space-y-1">
                                        <p className="font-semibold text-stone-700">Dirección de entrega:</p>
                                        <p>{address}</p>
                                    </div>
                                )}
                            </aside>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
