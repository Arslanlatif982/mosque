"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Photo } from "@/content/schema";

export function Gallery({ images, variant = "photos" }: { images: Photo[]; variant?: "photos" | "designs" | "tall" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  if (!images.length) return null;
  const image = images[index]!;
  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length);

  return (
    <>
      <ul className={`gallery ${variant}`}>
        {images.map((p, i) => (
          <li key={p.src}>
            <button
              type="button"
              aria-label={`Enlarge: ${p.alt}`}
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
            >
              <Image src={p.src} alt="" width={p.width} height={p.height} sizes="(max-width: 640px) 50vw, 380px" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photo viewer"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="90vw" loading="lazy" />
        <div className="lightbox-bar">
          <button type="button" onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft aria-hidden /></button>
          <span aria-live="polite">{index + 1} of {images.length}</span>
          <button type="button" onClick={() => step(1)} aria-label="Next photo"><ChevronRight aria-hidden /></button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close"><X aria-hidden /></button>
        </div>
      </dialog>
    </>
  );
}
