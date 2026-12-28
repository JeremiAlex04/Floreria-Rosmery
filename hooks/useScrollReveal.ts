"use client";

import { useCallback, useEffect, useState } from "react";

export function useScrollReveal(threshold = 0.05) {
    const [node, setNode] = useState<HTMLElement | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (!node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [node, threshold]);

    const ref = useCallback((el: HTMLElement | null) => {
        setNode(el);
    }, []);

    return { ref, isVisible };
}
