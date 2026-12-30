"use client";

import { useEffect, useId, useState } from "react";
import { messages } from "@/shared/i18n";
import { usePreferences } from "@/shared/preferences/preferences-store";

/** Design tokens, as the colors a diagram needs. */
function getThemeVariables() {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(`--${name}`).trim();
  return {
    darkMode: document.documentElement.classList.contains("dark"),
    background: token("background"),
    primaryColor: token("card"),
    primaryTextColor: token("foreground"),
    primaryBorderColor: token("input"),
    lineColor: token("muted-foreground"),
  };
}

/** Shows the source until the diagram is ready, or when it is not valid. */
export function Diagram({ code }: { code: string }) {
  const id = `diagram-${useId().replace(/\W/g, "")}`;
  const theme = usePreferences((state) => state.theme);
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let isCurrent = true;
    async function render() {
      // Large, so only documents with a diagram download it.
      const { default: mermaid } = await import("mermaid");
      // "strict" escapes HTML in labels and ignores click handlers.
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        suppressErrorRendering: true,
        theme: "base",
        themeVariables: getThemeVariables(),
      });
      return (await mermaid.render(id, code)).svg;
    }
    render()
      .catch(() => "")
      .then((result) => isCurrent && setSvg(result));
    return () => {
      isCurrent = false;
    };
  }, [code, id, theme]);

  if (!svg) return <pre tabIndex={0}>{code}</pre>;
  return (
    <figure className="space-y-2">
      <div
        role="img"
        aria-label={messages.documentation.diagram}
        tabIndex={0}
        className="overflow-x-auto"
      >
        <div aria-hidden dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      <details>
        <summary className="cursor-pointer text-muted-foreground">
          {messages.documentation.diagramSource}
        </summary>
        <pre tabIndex={0} className="mt-2">
          {code}
        </pre>
      </details>
    </figure>
  );
}
