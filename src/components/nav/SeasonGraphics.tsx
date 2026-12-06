"use client";

import { useEffect, useRef } from "react";
import { type SeasonId } from "@/lib/season";

/**
 * Animated SVG graphics that render based on the season.
 * Each season has its own visual language:
 * - Spring: falling flower petals
 * - Summer: floating sand particles
 * - Rainy: water droplets
 * - Autumn: falling leaves
 * - Winter: floating snowflakes or ice crystals
 * - Holiday: falling confetti or stars
 */
export function SeasonGraphics({ season }: { season: SeasonId }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    // Clear previous animations
    svg.innerHTML = "";

    const configs: Record<SeasonId, { count: number; elements: string; duration: number }> = {
      spring: {
        count: 6,
        elements: `
          <circle cx="0" cy="0" r="1.5" fill="currentColor" opacity="0.6"/>
          <circle cx="1.5" cy="1" r="0.8" fill="currentColor" opacity="0.4"/>
          <circle cx="-1.5" cy="1" r="0.8" fill="currentColor" opacity="0.4"/>
        `,
        duration: 4,
      },
      summer: {
        count: 8,
        elements: `<circle cx="0" cy="0" r="0.6" fill="currentColor" opacity="0.5"/>`,
        duration: 3.5,
      },
      rainy: {
        count: 10,
        elements: `<line x1="0" y1="-2" x2="0" y2="2" stroke="currentColor" stroke-width="0.4" opacity="0.6"/>`,
        duration: 2.5,
      },
      autumn: {
        count: 7,
        elements: `
          <path d="M 0,-1.5 L 0.5,-0.5 L 1,1.5 L 0,0.5 L -1,1.5 L -0.5,-0.5 Z" fill="currentColor" opacity="0.6"/>
        `,
        duration: 4.5,
      },
      winter: {
        count: 9,
        elements: `
          <g opacity="0.6">
            <line x1="0" y1="-1.5" x2="0" y2="1.5" stroke="currentColor" stroke-width="0.3"/>
            <line x1="-1.5" y1="0" x2="1.5" y2="0" stroke="currentColor" stroke-width="0.3"/>
            <line x1="-1" y1="-1" x2="1" y2="1" stroke="currentColor" stroke-width="0.3"/>
            <line x1="-1" y1="1" x2="1" y2="-1" stroke="currentColor" stroke-width="0.3"/>
          </g>
        `,
        duration: 5,
      },
      holiday: {
        count: 12,
        elements: `
          <polygon points="0,-1.5 0.5,-0.3 1.5,-0.3 0.8,0.4 1.2,1.5 0,0.8 -1.2,1.5 -0.8,0.4 -1.5,-0.3 -0.5,-0.3" fill="currentColor" opacity="0.7"/>
        `,
        duration: 4,
      },
    };

    const config = configs[season];
    const positions = Array.from({ length: config.count }, (_, i) => ({
      x: (i / config.count) * 100,
      delay: (i / config.count) * 0.5,
    }));

    // Create animated elements
    positions.forEach(({ x, delay }) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("transform", `translate(${x}, -10)`);
      g.setAttribute("opacity", "0.5");
      g.innerHTML = config.elements;

      // Keyframe animation
      const keyframes = `
        @keyframes season-fall-${season}-${x} {
          0% {
            transform: translateY(0px) ${season === "autumn" ? `rotateZ(0deg)` : season === "spring" ? `rotateZ(0deg)` : ""};
            opacity: 0;
          }
          5% {
            opacity: 0.6;
          }
          95% {
            opacity: 0.4;
          }
          100% {
            transform: translateY(100vh) ${season === "autumn" ? `rotateZ(360deg)` : season === "spring" ? `rotateZ(180deg)` : ""};
            opacity: 0;
          }
        }
      `;

      const style = document.createElement("style");
      style.textContent = keyframes;
      document.head.appendChild(style);

      g.style.animation = `season-fall-${season}-${x} ${config.duration}s linear ${delay}s infinite`;
      g.style.willChange = "transform, opacity";

      svg.appendChild(g);
    });
  }, [season]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 100 50"
      className="pointer-events-none absolute inset-x-0 top-0 h-full w-full overflow-hidden text-[color:var(--color-season)]"
      aria-hidden="true"
    />
  );
}
