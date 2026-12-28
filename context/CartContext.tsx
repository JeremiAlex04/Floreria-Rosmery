"use client";

import React, { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { Plant } from "../app/API_Plantas";

interface CartItem extends Plant {
    quantity: number;
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (product: Plant) => void;
    decreaseQuantity: (productId: number) => void; // Nueva función
    removeFromCart: (productId: number) => void;
    clearCart: () => void;
    totalItems: number;
    totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function subscribeCart(notify: () => void) {
    window.addEventListener("storage", notify);
    window.addEventListener("cart-updated", notify);
    return () => {
        window.removeEventListener("storage", notify);
        window.removeEventListener("cart-updated", notify);
    };
}

function snapshot() { return localStorage.getItem("cart") || "[]"; }
function emptySnapshot() { return "[]"; }

function parseCart(raw: string): CartItem[] {
    try {
        const items = JSON.parse(raw);
        return Array.isArray(items) ? items.filter(item => item && Number.isInteger(item.id) &&
            Number.isInteger(item.quantity) && item.quantity > 0 && Number.isFinite(item.precio)) : [];
    } catch { return []; }
}

function updateCart(change: (items: CartItem[]) => CartItem[]) {
    localStorage.setItem("cart", JSON.stringify(change(parseCart(snapshot()))));
    window.dispatchEvent(new Event("cart-updated"));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
    const raw = useSyncExternalStore(subscribeCart, snapshot, emptySnapshot);
    const cart = useMemo(() => parseCart(raw), [raw]);

    const addToCart = (product: Plant) => {
        updateCart((prevCart) => {
            const existingItem = prevCart.find((item) => item.id === product.id);
            if (existingItem) {
                return prevCart.map((item) =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prevCart, { ...product, quantity: 1 }];
        });
    };

    const decreaseQuantity = (productId: number) => {
        updateCart((prevCart) => {
            const existingItem = prevCart.find((item) => item.id === productId);
            if (existingItem && existingItem.quantity > 1) {
                return prevCart.map((item) =>
                    item.id === productId
                        ? { ...item, quantity: item.quantity - 1 }
                        : item
                );
            }
            return prevCart.filter((item) => item.id !== productId);
        });
    };

    const removeFromCart = (productId: number) => {
        updateCart((prevCart) => prevCart.filter((item) => item.id !== productId));
    };

    const clearCart = () => {
        updateCart(() => []);
    };

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.precio * item.quantity, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, decreaseQuantity, removeFromCart, clearCart, totalItems, totalPrice }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
}
