import Image from "next/image";
import type { Photo } from "@/content/schema";

/** Three mihrab-shaped windows onto the new building designs. */
export function Arcade({ images }: { images: Photo[] }) {
  return (
    <div className="arcade">
      {images.slice(0, 3).map((image, i) => (
        <div className="arch" key={image.src}>
          <Image src={image.src} alt={image.alt} fill sizes="(max-width: 860px) 33vw, 240px" priority={i < 3} />
        </div>
      ))}
    </div>
  );
}
