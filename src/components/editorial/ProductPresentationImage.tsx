"use client";

import Image from "next/image";
import { useState } from "react";
import { isLifestylePhoto, isProductPresentationSource, trimmedProductSrc } from "@/lib/carousel/trim-src";

type Props = {
  src: string; alt: string; width: number; height: number; sizes?: string;
  quality?: number; loading?: "eager" | "lazy"; fetchPriority?: "high" | "low" | "auto";
  unoptimized?: boolean; className?: string; mode?: "archive" | "hero" | "inline";
};

/** A non-destructive display stage; the original source remains the fallback. */
export function ProductPresentationImage({ mode = "inline", className, ...props }: Props) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!isProductPresentationSource(props.src) || isLifestylePhoto(props.src, props.alt)) return <Image {...props} alt={props.alt} className={className} />;
  const endpoint = trimmedProductSrc(props.src, mode === "archive" ? 720 : 1280);
  return (
    <span className={["product-photo-stage", "product-photo-stage--" + mode, className].filter(Boolean).join(" ")} data-product-photo-display="">
      <Image {...props} alt={props.alt} className="product-photo-stage__image" src={failed === endpoint ? props.src : endpoint}
        unoptimized onError={() => setFailed(endpoint)} />
    </span>
  );
}
