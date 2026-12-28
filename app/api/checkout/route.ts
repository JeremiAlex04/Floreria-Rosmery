import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: Request) {
    try {
        const { items, success_url, cancel_url } = await req.json();

        if (!process.env.STRIPE_SECRET_KEY) {
            return NextResponse.json(
                { error: "Stripe secret key not configured" },
                { status: 500 }
            );
        }

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

        // Transform items for Stripe
        const line_items = items.map((item: { nombre: string; imagen: string; precio: number; quantity: number }) => ({
            price_data: {
                currency: "pen",
                product_data: {
                    name: item.nombre,
                    images: [item.imagen.startsWith('http') ? item.imagen : `${process.env.NEXT_PUBLIC_BASE_URL || ''}${item.imagen}`],
                },
                unit_amount: Math.round(item.precio * 100),
            },
            quantity: item.quantity,
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items,
            mode: "payment",
            success_url: `${success_url}?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: cancel_url,
        });

        return NextResponse.json({ id: session.id, url: session.url });
    } catch (error: unknown) {
        console.error("Stripe Error:", error);
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
