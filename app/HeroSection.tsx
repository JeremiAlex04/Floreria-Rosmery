"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { fetchHomeData, HeroSlide, defaultHomeData } from "../lib/homeDataClient";

export default function HeroSection() {
    const [slides, setSlides] = useState<HeroSlide[]>(defaultHomeData.heroSlides);
    const [current, setCurrent] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [dragOffset, setDragOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [timerKey, setTimerKey] = useState(0);

    const pointerStartX = useRef<number | null>(null);
    const pointerStartY = useRef<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let isMounted = true;
        const loadSlides = async () => {
            try {
                const data = await fetchHomeData();
                if (isMounted && data.heroSlides && data.heroSlides.length > 0) {
                    setSlides(data.heroSlides);
                }
            } catch (error) {
                console.error("Unable to load hero slides:", error);
            }
        };
        loadSlides();
        return () => {
            isMounted = false;
        };
    }, []);

    const slideCount = slides.length;

    const nextSlide = useCallback(() => {
        if (slideCount === 0) return;
        setCurrent((prev) => (prev + 1) % slideCount);
        setTimerKey((k) => k + 1);
    }, [slideCount]);

    const prevSlide = useCallback(() => {
        if (slideCount === 0) return;
        setCurrent((prev) => (prev - 1 + slideCount) % slideCount);
        setTimerKey((k) => k + 1);
    }, [slideCount]);

    const goToSlide = (index: number) => {
        if (index === current) return;
        setCurrent(index);
        setTimerKey((k) => k + 1);
    };

    useEffect(() => {
        if (slideCount <= 1 || isPaused || isDragging) return;
        const timer = setInterval(() => {
            nextSlide();
        }, 5500);
        return () => clearInterval(timer);
    }, [slideCount, isPaused, isDragging, nextSlide]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "ArrowLeft") {
            prevSlide();
        } else if (e.key === "ArrowRight") {
            nextSlide();
        }
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if ((e.target as HTMLElement).closest("a, button")) return;
        pointerStartX.current = e.clientX;
        pointerStartY.current = e.clientY;
        setIsDragging(true);
        setDragOffset(0);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDragging || pointerStartX.current === null || pointerStartY.current === null) return;
        const diffX = e.clientX - pointerStartX.current;
        const diffY = e.clientY - pointerStartY.current;

        if (Math.abs(diffX) > Math.abs(diffY)) {
            const isAtStart = current === 0 && diffX > 0;
            const isAtEnd = current === slideCount - 1 && diffX < 0;
            const resistance = isAtStart || isAtEnd ? 0.35 : 1;
            setDragOffset(diffX * resistance);
        }
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDragging) return;
        const threshold = 50;
        if (dragOffset < -threshold) {
            nextSlide();
        } else if (dragOffset > threshold) {
            prevSlide();
        }
        setIsDragging(false);
        setDragOffset(0);
        pointerStartX.current = null;
        pointerStartY.current = null;
        try {
            (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {
            // Silenciar si ya fue liberado
        }
    };

    if (slideCount === 0) return null;

    return (
        <section
            ref={containerRef}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Colecciones destacadas de Florería Rosmery"
            className="relative w-full h-[84svh] min-h-[560px] max-h-[840px] overflow-hidden select-none bg-[#1c1316] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4145A]"
            style={{ touchAction: "pan-y" }}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
        >
            {/* Pista de diapositivas */}
            <div
                className="flex w-full h-full will-change-transform"
                style={{
                    transform: `translate3d(calc(-${current * 100}% + ${dragOffset}px), 0, 0)`,
                    transition: isDragging
                        ? "none"
                        : "transform 520ms cubic-bezier(0.23, 1, 0.32, 1)",
                }}
            >
                {slides.map((s, i) => {
                    const isActive = i === current;
                    return (
                        <div
                            key={s.id || i}
                            role="tabpanel"
                            aria-roledescription="slide"
                            aria-label={`${i + 1} de ${slideCount}: ${s.title}`}
                            aria-hidden={!isActive}
                            className="relative w-full h-full shrink-0 flex-grow-0 overflow-hidden"
                        >
                            {/* Fotografía floral a pantalla completa */}
                            <Image
                                src={s.image_url}
                                alt={s.title}
                                fill
                                priority={i === 0}
                                className={`object-cover transform transition-transform duration-[6000ms] ease-[var(--ease-cinematic)] will-change-transform ${
                                    isActive ? "scale-105" : "scale-100"
                                }`}
                                sizes="100vw"
                            />

                            {/* Capas de contraste cálidas que dejan respirar la fotografía */}
                            <div className="absolute inset-0 bg-gradient-to-r from-[#1c1316]/85 via-[#1c1316]/40 to-transparent z-10" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#1c1316]/70 via-transparent to-[#1c1316]/25 z-10" />

                            {/* Contenido editorial */}
                            <div className="relative z-20 h-full max-w-7xl mx-auto px-6 sm:px-8 pt-20 pb-28 flex items-center">
                                <div className="max-w-2xl text-left">
                                    <div
                                        className="w-12 h-0.5 bg-[#FF6F91] mb-6 rounded-full transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)]"
                                        style={{
                                            transform: isActive ? "scaleX(1)" : "scaleX(0)",
                                            transformOrigin: "left",
                                            opacity: isActive ? 1 : 0,
                                        }}
                                    />

                                    <h1
                                        className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.04] mb-5 tracking-tight drop-shadow-sm transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)]"
                                        style={{
                                            transform: isActive
                                                ? "translate3d(0, 0, 0)"
                                                : "translate3d(0, 20px, 0)",
                                            opacity: isActive ? 1 : 0,
                                            transitionDelay: isActive ? "80ms" : "0ms",
                                        }}
                                    >
                                        {s.title}
                                    </h1>

                                    <p
                                        className="text-stone-200 text-base sm:text-lg md:text-xl leading-relaxed mb-9 max-w-xl transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)]"
                                        style={{
                                            transform: isActive
                                                ? "translate3d(0, 0, 0)"
                                                : "translate3d(0, 20px, 0)",
                                            opacity: isActive ? 1 : 0,
                                            transitionDelay: isActive ? "160ms" : "0ms",
                                        }}
                                    >
                                        {s.description}
                                    </p>

                                    <div
                                        className="flex flex-wrap items-center gap-4 transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)]"
                                        style={{
                                            transform: isActive
                                                ? "translate3d(0, 0, 0)"
                                                : "translate3d(0, 20px, 0)",
                                            opacity: isActive ? 1 : 0,
                                            transitionDelay: isActive ? "240ms" : "0ms",
                                        }}
                                    >
                                        <Link
                                            href={s.cta_link || "/catalogo"}
                                            style={{ touchAction: "manipulation" }}
                                            className="group/btn inline-flex items-center gap-3 pl-7 pr-2.5 py-2.5 bg-[#D4145A] hover:bg-[#B0124A] text-white font-semibold rounded-full shadow-lg shadow-black/30 hover:shadow-xl active:scale-95 transition-all duration-200 ease-[var(--ease-out-expo)] text-base"
                                        >
                                            <span>{s.cta_text || "Ver Catálogo"}</span>
                                            <span className="w-9 h-9 rounded-full bg-white/20 group-hover/btn:bg-white/30 flex items-center justify-center transition-colors">
                                                <FiArrowRight size={18} className="group-hover/btn:translate-x-0.5 transition-transform" />
                                            </span>
                                        </Link>

                                        <Link
                                            href="#contacto"
                                            style={{ touchAction: "manipulation" }}
                                            className="inline-flex items-center px-7 py-3.5 bg-white/12 backdrop-blur-md border border-white/30 text-white font-semibold rounded-full hover:bg-white/22 active:scale-95 transition-all duration-200 ease-[var(--ease-out-expo)] text-base"
                                        >
                                            Contactar
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Barra de controles editorial inferior (sin tapar texto ni imagen) */}
            <div className="absolute bottom-7 left-0 right-0 z-30">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between gap-4">
                    {/* Numeración e indicadores de progreso */}
                    <div
                        role="tablist"
                        aria-label="Diapositivas del carrusel"
                        className="flex items-center gap-4 px-4 py-2.5 rounded-full bg-[#1c1316]/55 backdrop-blur-md border border-white/15"
                    >
                        <span className="text-sm font-semibold text-white/90 tabular-nums">
                            {String(current + 1).padStart(2, "0")}
                            <span className="text-white/45"> / {String(slideCount).padStart(2, "0")}</span>
                        </span>

                        <div className="flex items-center gap-2">
                            {slides.map((_, i) => {
                                const isSelected = i === current;
                                return (
                                    <button
                                        key={i}
                                        role="tab"
                                        type="button"
                                        aria-selected={isSelected}
                                        aria-label={`Ir al slide ${i + 1}`}
                                        onClick={() => goToSlide(i)}
                                        style={{ touchAction: "manipulation" }}
                                        className={`h-2 rounded-full overflow-hidden transition-all duration-300 ease-[var(--ease-out-expo)] active:scale-90 relative ${
                                            isSelected
                                                ? "w-14 bg-white/25"
                                                : "w-3 bg-white/40 hover:bg-white/75"
                                        }`}
                                    >
                                        {isSelected && (
                                            <span
                                                key={timerKey}
                                                className={`absolute inset-0 bg-[#FF6F91] carousel-progress-bar ${
                                                    isPaused || isDragging ? "carousel-progress-paused" : ""
                                                }`}
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Flechas agrupadas a la derecha */}
                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={prevSlide}
                            aria-label="Slide anterior"
                            style={{ touchAction: "manipulation" }}
                            className="w-12 h-12 rounded-full bg-[#1c1316]/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-[#D4145A] hover:border-[#D4145A] active:scale-90 transition-all duration-150"
                        >
                            <FiChevronLeft size={24} />
                        </button>
                        <button
                            type="button"
                            onClick={nextSlide}
                            aria-label="Slide siguiente"
                            style={{ touchAction: "manipulation" }}
                            className="w-12 h-12 rounded-full bg-[#1c1316]/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-[#D4145A] hover:border-[#D4145A] active:scale-90 transition-all duration-150"
                        >
                            <FiChevronRight size={24} />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
