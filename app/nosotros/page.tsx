import Image from "next/image";
import Link from "next/link";
import { FiHeart, FiTruck, FiAward, FiArrowRight } from "react-icons/fi";

const pillars = [
    {
        icon: FiAward,
        title: "Flores frescas seleccionadas",
        description:
            "Trabajamos únicamente con tallos frescos elegidos cada mañana para garantizar color, aroma y duración.",
    },
    {
        icon: FiHeart,
        title: "Diseño floral artesanal",
        description:
            "Cada ramo, caja o centro de mesa es armado a mano combinando creatividad, equilibrio y cuidado por cada detalle.",
    },
    {
        icon: FiTruck,
        title: "Entregas puntuales en Lima",
        description:
            "Cuidamos el traslado de principio a fin para que tu sorpresa llegue intacta y en el momento acordado.",
    },
];

export default function NosotrosPage() {
    return (
        <div className="min-h-screen bg-[#faf9f7] pb-24">
            {/* Hero */}
            <section className="relative min-h-[52vh] bg-[#1c1316] pt-28 pb-16 flex items-center overflow-hidden">
                <div
                    className="absolute inset-0 bg-[url('/img/img-carrusel/foto2.jpg')] bg-cover bg-center opacity-35"
                    aria-hidden="true"
                />
                <div
                    className="absolute inset-0 bg-gradient-to-r from-[#1c1316]/90 via-[#1c1316]/65 to-[#1c1316]/35"
                    aria-hidden="true"
                />

                <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 w-full">
                    <div className="max-w-2xl">
                        <div className="w-12 h-0.5 bg-[#FF6F91] mb-6 rounded-full" />
                        <h1 className="font-editorial text-4xl sm:text-6xl md:text-7xl font-bold text-white leading-[1.06] mb-5">
                            Quiénes Somos
                        </h1>
                        <p className="text-stone-200 text-base sm:text-lg md:text-xl leading-relaxed">
                            No solo vendemos flores: creamos recuerdos inolvidables para cada momento importante.
                        </p>
                    </div>
                </div>
            </section>

            {/* Historia */}
            <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                    <div className="lg:col-span-6 relative">
                        <div className="p-2.5 rounded-[2.4rem] bg-stone-200/60 ring-1 ring-stone-900/5">
                            <div className="relative aspect-[4/5] rounded-[calc(2.4rem-0.6rem)] overflow-hidden bg-stone-100 shadow-lg">
                                <Image
                                    src="/img/img-Servicios/ServiceBodaEnsueño.jpg"
                                    alt="Taller floral de Florería Rosmery"
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-6 space-y-6">
                        <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900 leading-tight">
                            Nuestra Historia
                        </h2>

                        <p className="text-base sm:text-lg text-stone-700 leading-relaxed">
                            En <strong className="text-[#D4145A] font-semibold">Florería Rosmery</strong> creemos que las flores tienen el poder de transformar momentos y transmitir sentimientos que a veces las palabras no alcanzan.
                        </p>

                        <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
                            Nacimos con la ilusión de llenar de <strong className="text-stone-900 font-semibold">color, aroma y vida</strong> cada detalle importante en la vida de nuestros clientes, desde un pequeño ramo para alegrar el día hasta la decoración completa de un evento especial.
                        </p>

                        <blockquote className="bg-white border-l-4 border-[#D4145A] rounded-r-2xl p-6 shadow-sm">
                            <p className="font-editorial italic text-xl sm:text-2xl text-stone-800 leading-snug">
                                &ldquo;Trabajamos únicamente con flores frescas y seleccionadas, combinando creatividad, calidad y amor por lo que hacemos.&rdquo;
                            </p>
                        </blockquote>

                        <div className="pt-4 flex flex-wrap gap-4">
                            <Link
                                href="/catalogo"
                                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#D4145A] hover:bg-[#B0124A] text-white text-base font-semibold transition-colors shadow-lg shadow-[#D4145A]/20"
                            >
                                Explorar catálogo <FiArrowRight size={18} />
                            </Link>
                            <Link
                                href="/eventos"
                                className="inline-flex items-center px-7 py-3.5 rounded-full bg-white border border-stone-300 hover:border-[#D4145A] text-stone-800 hover:text-[#D4145A] text-base font-semibold transition-colors"
                            >
                                Cotizar un evento
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pilares */}
            <section className="max-w-7xl mx-auto px-6 sm:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900">
                        Nuestro Compromiso
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                    {pillars.map(({ icon: Icon, title, description }) => (
                        <div
                            key={title}
                            className="bg-white rounded-3xl border border-stone-200/70 p-8 shadow-sm space-y-4"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-pink-50 border border-pink-100 text-[#D4145A] flex items-center justify-center">
                                <Icon size={24} />
                            </div>
                            <h3 className="font-editorial text-2xl font-bold text-stone-900">{title}</h3>
                            <p className="text-base text-stone-600 leading-relaxed">{description}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
