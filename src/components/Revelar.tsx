"use client";

import { useEffect, useRef, useState } from "react";

type Efeito = "subir" | "zoom" | "esquerda" | "direita";

/**
 * Anima o elemento quando ele entra na tela (equivalente ao AnimateOnScroll do PrimeVue).
 * Anima uma vez só. Quem pede menos movimento no sistema vê tudo sem animação (globals.css).
 */
export function Revelar({
  children,
  efeito = "subir",
  atraso = 0,
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  efeito?: Efeito;
  atraso?: number;
  className?: string;
  as?: "div" | "section" | "li";
}) {
  const ref = useRef<HTMLElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisivel(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      data-efeito={efeito}
      className={`revelar ${visivel ? "visivel" : ""} ${className}`}
      style={{ "--atraso": `${atraso}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}
