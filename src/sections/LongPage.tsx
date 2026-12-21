import type { Ref } from "react";
import type { ProjectImage } from "@/content/projects";

type Props = { images: ProjectImage[]; alt: string; sizes: string; ref?: Ref<HTMLDivElement> };

/** Slices of one tall design, stacked without a seam. */
export function LongPage({ images, alt, sizes, ref }: Props) {
  return (
    <div ref={ref} style={{ display: "flow-root", willChange: ref ? "transform" : undefined }}>
      {images.map((img, i) => (
        <Shot key={img.src} image={img} alt={i === 0 ? alt : ""} sizes={sizes} seam={i > 0} />
      ))}
    </div>
  );
}

export function Shot({ image, alt, sizes, seam, className }: { image: ProjectImage; alt: string; sizes: string; seam?: boolean; className?: string }) {
  return (
    // Files are already sized and compressed by scripts/images.mjs.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      srcSet={image.width > 1200 ? `${image.src.replace(".webp", "@sm.webp")} 1200w, ${image.src} ${image.width}w` : undefined}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      style={{ width: "100%", height: "auto", marginTop: seam ? -1 : 0 }}
    />
  );
}
