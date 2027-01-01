"use client";
import { useEffect, useRef, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";

const SIZES = { desktop: 1280, phone: 390 };

/** The real page beside the form. It loads again after each save, at the same place on the page. */
export function Preview({ path, saves, dirty }: { path: string; saves: number; dirty: boolean }) {
  const [size, setSize] = useState<keyof typeof SIZES>("desktop");
  const [box, setBox] = useState({ width: 0, height: 0 });
  const frame = useRef<HTMLIFrameElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const place = useRef(0);

  useEffect(() => {
    const seen = new ResizeObserver(([e]) => setBox({ width: e!.contentRect.width, height: e!.contentRect.height }));
    seen.observe(area.current!);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const page = frame.current?.contentWindow;
    if (!saves || !page) return;
    place.current = page.scrollY;
    page.location.reload();
  }, [saves]);

  const inner = SIZES[size];
  const scale = Math.min(1, box.width / inner);
  // The preview takes no space on small screens, so the page is not loaded there.
  const visible = box.width > 0;
  return (
    <aside className="preview" aria-label="Preview">
      <div className="preview-bar">
        <p>{dirty ? "Save to see your changes here" : "This is the live page"}</p>
        <div role="group" aria-label="Preview size">
          <button type="button" aria-pressed={size === "desktop"} onClick={() => setSize("desktop")} aria-label="Computer"><Monitor size={18} aria-hidden /></button>
          <button type="button" aria-pressed={size === "phone"} onClick={() => setSize("phone")} aria-label="Phone"><Smartphone size={18} aria-hidden /></button>
        </div>
      </div>
      <div ref={area} className="preview-area">
        {visible && path.startsWith("/") && (
          <iframe
            key={path}
            ref={frame}
            src={path}
            title="Preview of the page"
            style={{ width: inner, height: box.height / scale, transform: `scale(${scale})`, left: Math.max(0, (box.width - inner * scale) / 2) }}
            onLoad={() => {
              frame.current?.contentWindow?.scrollTo({ top: place.current, behavior: "instant" });
              place.current = 0;
            }}
          />
        )}
      </div>
    </aside>
  );
}
