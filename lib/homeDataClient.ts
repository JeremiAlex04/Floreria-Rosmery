export interface HeroSlide {
    id: number;
    subtitle: string;
    title: string;
    description: string;
    cta_text: string;
    cta_link: string;
    image_url: string;
}

export interface Promotion {
    id: number;
    title: string;
    description: string;
    image_url: string;
    original_price: number;
    sale_price: number;
    discount_percent: number;
    cta_link: string;
    expires_at: string | null;
}

export interface Testimonial {
    id: number;
    name: string;
    role: string;
    avatar_url: string | null;
    text: string;
    rating: number;
}

export interface BenefitItem {
    id: number;
    icon: string | null;
    title: string;
    description: string;
    order?: number;
}

export interface HomeCategory {
    id: number;
    title: string;
    slug: string | null;
    image_url: string;
    order?: number;
}

export interface BuyingStep {
    id: number;
    icon: string | null;
    title: string;
    description: string;
    color_class?: string;
    order?: number;
}

export interface GalleryImage {
    id: number;
    image_url: string;
    alt_text: string | null;
    order?: number;
}

export interface CompanySettings {
    id: number;
    phone: string | null;
    whatsapp: string | null;
    email: string | null;
    address: string | null;
    schedule_mon_sat: string | null;
    instagram_url: string | null;
    facebook_url: string | null;
    tiktok_url: string | null;
    map_iframe_url: string | null;
}

export interface HomeStats {
    total_orders: number;
    total_customers: number;
    total_products: number;
}

export interface HomeDataResponse {
    heroSlides: HeroSlide[];
    promotion: Promotion | null;
    testimonials: Testimonial[];
    popularProducts: {
        id: number;
        nombre: string;
        descripcion?: string;
        precio: number;
        categoria: string;
        ocasion?: string[];
        imagen: string;
        stock?: number;
        popular?: boolean;
    }[];
    benefits: BenefitItem[];
    categories: HomeCategory[];
    buyingSteps: BuyingStep[];
    galleryImages: GalleryImage[];
    companySettings: CompanySettings | null;
    stats: HomeStats;
}

export const defaultHomeData: HomeDataResponse = {
    heroSlides: [],
    promotion: null,
    testimonials: [],
    popularProducts: [],
    benefits: [],
    categories: [],
    buyingSteps: [],
    galleryImages: [],
    companySettings: null,
    stats: {
        total_orders: 0,
        total_customers: 0,
        total_products: 0,
    },
};

let pendingRequest: Promise<HomeDataResponse> | null = null;

export function invalidateHomeData() {
    pendingRequest = null;
}

export async function fetchHomeData(): Promise<HomeDataResponse> {
    if (!pendingRequest) {
        pendingRequest = fetch("/api/home")
            .then(async (res) => {
                if (!res.ok) {
                    pendingRequest = null;
                    return defaultHomeData;
                }
                return res.json() as Promise<HomeDataResponse>;
            })
            .catch(() => {
                pendingRequest = null;
                return defaultHomeData;
            });
    }

    return pendingRequest;
}
