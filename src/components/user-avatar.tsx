"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * User profile photo with a simple initials fallback when there is no photo
 * URL or the image fails to load. `unoptimized` lets it display any photo host
 * (Google avatars, user-entered URLs) without next.config image domains.
 */
export function UserAvatar({
  name,
  image,
  size = 36,
  className = "",
}: {
  name: string;
  image?: string | null;
  size?: number;
  className?: string;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const initial = (name || "U").trim().charAt(0).toUpperCase() || "U";
  const showImage = Boolean(image) && failedImage !== image;

  if (showImage && image) {
    return (
      <Image
        src={image}
        alt={name ? `${name} profile photo` : "Profile photo"}
        width={size}
        height={size}
        unoptimized
        onError={() => setFailedImage(image)}
        className={`rounded-full object-cover border border-border bg-muted shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm border border-border shrink-0 ${className}`}
    >
      {initial}
    </span>
  );
}
