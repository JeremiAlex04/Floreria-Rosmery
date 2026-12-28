"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiCheckCircle } from "react-icons/fi";
import { api, json } from "@/lib/api-client";

const services = [
    {
        title: "Bodas de Ensueño",
        description: "Ramos de novia, altares y centros de mesa diseñados a medida.",
        img: "/img/img-Servicios/ServiceBodaEnsueño.jpg",
    },
    {
        title: "Eventos Corporativos",
        description: "Arreglos florales sobrios y elegantes para recepciones y lanzamientos.",
        img: "/img/img-Servicios/ServiceEventosCorporativos.jpg",
    },
    {
        title: "Quinceañeros y Fiestas",
        description: "Decoración floral fresca y moderna para celebraciones privadas.",
        img: "/img/img-Servicios/ServiceQuinceaneros.jpg",
    },
];

export default function EventosPage() {
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [eventType, setEventType] = useState("Boda");
    const [eventDate, setEventDate] = useState("");
    const [details, setDetails] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [quoteId, setQuoteId] = useState<number | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");
        setQuoteId(null);
        try {
            const res = await api<{ id: number }>(
                "events",
                json("POST", { fullName, phone, email, eventType, eventDate, details })
            );
            setQuoteId(res.id);
            setFullName("");
            setPhone("");
            setEmail("");
            setEventType("Boda");
            setEventDate("");
            setDetails("");
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "No se pudo enviar la solicitud.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="bg-[#faf9f7] min-h-screen pb-24">
            {/* Hero */}
            <section className="relative min-h-[55vh] bg-[#1c1316] pt-28 pb-16 flex items-center">
                <div className="absolute inset-0 bg-[url('/img/img-catalogo/BnCatalogo.png')] bg-cover bg-center opacity-35" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c1316] via-[#1c1316]/60 to-[#1c1316]/40" />

                <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
                    <h1 className="font-editorial text-4xl sm:text-6xl md:text-7xl font-bold text-white leading-tight mb-5">
                        Diseño Floral para Eventos
                    </h1>
                    <p className="text-stone-200 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
                        Transformamos bodas, recepciones y celebraciones con flores frescas y montaje profesional.
                    </p>
                    <Link
                        href="#cotizar"
                        className="inline-block mt-8 px-8 py-4 bg-[#D4145A] hover:bg-[#B0124A] text-white rounded-full font-semibold text-base transition-colors shadow-lg shadow-[#D4145A]/30"
                    >
                        Solicitar cotización
                    </Link>
                </div>
            </section>

            {/* Servicios */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900">
                        Nuestros Servicios
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {services.map((service) => (
                        <div key={service.title} className="group relative overflow-hidden rounded-3xl shadow-md aspect-[4/5] bg-stone-900">
                            <Image
                                src={service.img}
                                alt={service.title}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                                sizes="(max-width: 768px) 100vw, 33vw"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                            <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                                <h3 className="font-editorial text-2xl font-bold mb-2">{service.title}</h3>
                                <p className="text-stone-200 text-sm leading-relaxed mb-4">
                                    {service.description}
                                </p>
                                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF6F91]">
                                    <FiCheckCircle size={16} /> Montaje incluido
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Formulario */}
            <section id="cotizar" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-3xl border border-stone-200/70 shadow-xl overflow-hidden md:flex">
                    <div className="bg-[#1c1316] text-white p-10 md:w-2/5 flex flex-col justify-center">
                        <h3 className="font-editorial text-3xl font-bold mb-4">Hablemos de tu Evento</h3>
                        <p className="text-stone-300 text-sm leading-relaxed mb-8">
                            Déjanos tus datos y un asesor te contactará con una propuesta ajustada a tu fecha y estilo.
                        </p>
                        <ul className="space-y-3 text-sm font-medium text-stone-200">
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 rounded-full bg-[#D4145A]" />
                                Atención personalizada
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 rounded-full bg-[#D4145A]" />
                                Flores frescas de temporada
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 rounded-full bg-[#D4145A]" />
                                Instalación y recojo incluidos
                            </li>
                        </ul>
                    </div>

                    <div className="p-8 md:p-10 md:w-3/5">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Nombre completo *</label>
                                <input
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                    placeholder="Tu nombre"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">Teléfono / WhatsApp</label>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                        placeholder="999 999 999"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">Correo electrónico</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                        placeholder="correo@ejemplo.com"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">Tipo de evento</label>
                                    <select
                                        value={eventType}
                                        onChange={(e) => setEventType(e.target.value)}
                                        className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                    >
                                        <option value="Boda">Boda</option>
                                        <option value="Corporativo">Corporativo</option>
                                        <option value="Cumpleaños">Cumpleaños</option>
                                        <option value="Quinceañero">Quinceañero</option>
                                        <option value="Otros">Otros</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">Fecha tentativa</label>
                                    <input
                                        type="date"
                                        value={eventDate}
                                        onChange={(e) => setEventDate(e.target.value)}
                                        className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Detalles adicionales</label>
                                <textarea
                                    rows={3}
                                    value={details}
                                    onChange={(e) => setDetails(e.target.value)}
                                    className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-base text-stone-800 focus:bg-white focus:border-[#D4145A] focus:outline-none resize-none"
                                    placeholder="Lugar, cantidad de invitados o estilo deseado..."
                                />
                            </div>

                            {error && (
                                <p role="alert" className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
                                    {error}
                                </p>
                            )}
                            {quoteId !== null && (
                                <p role="status" className="text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl">
                                    Solicitud #{quoteId} registrada. Un asesor se pondrá en contacto contigo.
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-4 bg-[#D4145A] hover:bg-[#B0124A] disabled:opacity-50 text-white text-base font-semibold rounded-full shadow-lg shadow-[#D4145A]/20 transition-colors"
                            >
                                {submitting ? "Enviando..." : "Enviar solicitud"}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
}
