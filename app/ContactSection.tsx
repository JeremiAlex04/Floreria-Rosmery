"use client";

import { useEffect, useState } from "react";
import { FiPhone, FiMail, FiClock, FiMessageCircle, FiArrowUpRight } from "react-icons/fi";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { fetchHomeData, type CompanySettings } from "@/lib/homeDataClient";

export default function ContactSection() {
    const { ref, isVisible } = useScrollReveal();
    const [settings, setSettings] = useState<CompanySettings | null>(null);

    useEffect(() => {
        let mounted = true;
        fetchHomeData().then((data) => {
            if (mounted && data.companySettings) setSettings(data.companySettings);
        });
        return () => {
            mounted = false;
        };
    }, []);

    const whatsappDigits = (settings?.whatsapp || "900123456").replace(/\D/g, "");
    const whatsappFull = whatsappDigits.startsWith("51") ? whatsappDigits : `51${whatsappDigits}`;
    const phone = settings?.phone || "900 123 456";
    const email = settings?.email || "info@floreriarosmery.com";
    const schedule = settings?.schedule_mon_sat || "Lun-Sáb: 9:00 AM - 8:00 PM";
    const address = settings?.address || "Lima, Perú";

    const contactChannels = [
        {
            icon: <FiMessageCircle className="text-2xl text-emerald-600" />,
            title: "WhatsApp Directo",
            detail: `+${whatsappFull.slice(0, 2)} ${whatsappFull.slice(2)}`,
            sub: "Respuesta en pocos minutos",
            href: `https://wa.me/${whatsappFull}?text=${encodeURIComponent("Hola Florería Rosmery, deseo consultar por un arreglo floral")}`,
            isExternal: true,
            actionLabel: "Chatear ahora",
        },
        {
            icon: <FiPhone className="text-2xl text-[#D4145A]" />,
            title: "Atención Telefónica",
            detail: phone,
            sub: schedule,
            href: `tel:${phone.replace(/\s+/g, "")}`,
            isExternal: false,
            actionLabel: "Llamar a tienda",
        },
        {
            icon: <FiMail className="text-2xl text-rose-500" />,
            title: "Correo Electrónico",
            detail: email,
            sub: "Atención a pedidos especiales",
            href: `mailto:${email}`,
            isExternal: false,
            actionLabel: "Escribir email",
        },
        {
            icon: <FiClock className="text-2xl text-amber-600" />,
            title: "Horario y Ubicación",
            detail: schedule,
            sub: address,
            href: "#contacto",
            isExternal: false,
            actionLabel: "Ver ubicación",
        },
    ];

    return (
        <section
            id="contacto-section"
            ref={ref}
            className={`transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] will-change-transform ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
        >
            <div className="text-center max-w-2xl mx-auto mb-14">
                <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 tracking-tight leading-tight">
                    ¿Deseas una Consulta Especial?
                </h2>
                <p className="text-stone-500 text-sm sm:text-base mt-3 leading-relaxed">
                    Estamos listos para asesorarte en la elección del ramo perfecto para cualquier ocasión.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                {contactChannels.map((item, i) => (
                    <a
                        key={i}
                        href={item.href}
                        target={item.isExternal ? "_blank" : undefined}
                        rel={item.isExternal ? "noopener noreferrer" : undefined}
                        style={{ touchAction: "manipulation" }}
                        className="group relative p-2.5 rounded-[2.2rem] bg-stone-100/70 hover:bg-pink-100/30 ring-1 ring-stone-900/5 hover:ring-pink-300/40 transition-all duration-300 ease-[var(--ease-out-expo)] flex flex-col justify-between select-none"
                    >
                        <div className="relative rounded-[calc(2.2rem-0.6rem)] bg-white p-6 shadow-sm flex flex-col justify-between h-full">
                            <div>
                                <div className="flex items-center justify-between mb-5">
                                    <div className="w-14 h-14 rounded-2xl bg-stone-50 border border-stone-200/60 flex items-center justify-center group-hover:scale-105 transition-transform">
                                        {item.icon}
                                    </div>
                                    <span className="w-10 h-10 rounded-full bg-stone-50 group-hover:bg-[#D4145A] group-hover:text-white flex items-center justify-center text-stone-400 transition-colors">
                                        <FiArrowUpRight className="text-lg" />
                                    </span>
                                </div>
                                <h3 className="font-editorial text-xl font-bold text-stone-900 mb-1">
                                    {item.title}
                                </h3>
                                <p className="font-semibold text-stone-800 text-base tracking-tight break-words">
                                    {item.detail}
                                </p>
                                <p className="text-sm text-stone-500 mt-1">
                                    {item.sub}
                                </p>
                            </div>

                            <div className="mt-5 pt-3 border-t border-stone-100">
                                <span className="text-xs font-bold text-[#D4145A] uppercase tracking-wider group-hover:underline">
                                    {item.actionLabel} &rarr;
                                </span>
                            </div>
                        </div>
                    </a>
                ))}
            </div>
        </section>
    );
}
