"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Draws the ```mermaid diagrams that build-db.mjs leaves as <pre class="mermaid">.
 * The mermaid library is loaded only on pages that have a diagram, so other pages stay light.
 */
export default function MermaidHandler() {
  const path = usePathname();
  useEffect(() => {
    const blocks = [...document.querySelectorAll<HTMLElement>("pre.mermaid:not([data-done])")];
    if (!blocks.length) return;
    let cancelled = false;
    import("mermaid").then(async ({ default: mermaid }) => {
      if (cancelled) return;
      const dark = document.documentElement.dataset.theme === "dark";
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: dark ? "dark" : "default", fontFamily: "inherit" });
      for (const el of blocks) {
        el.dataset.done = "1";
        try {
          const id = `dg-${Math.random().toString(36).slice(2, 9)}`;
          const { svg } = await mermaid.render(id, el.textContent ?? "");
          const fig = document.createElement("div");
          fig.className = "diagram-svg";
          fig.setAttribute("role", "img");
          fig.innerHTML = svg;
          el.replaceWith(fig);
        } catch {
          el.classList.add("diagram-error"); // keep the source visible if a diagram has a syntax error
        }
      }
    });
    return () => { cancelled = true; };
  }, [path]);
  return null;
}
