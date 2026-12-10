"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/utils";
import styles from "./avatar.module.css";

interface AvatarProps {
  name: string;
  avatarUrl?: string | null;
  className?: string;
  size: number;
}

export function Avatar({ name, avatarUrl, className, size }: AvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const [loadedUrl, setLoadedUrl] = useState<string>();
  const lastName = name.trim().split(/\s+/).at(-1) ?? "";
  const initials = Array.from(lastName)[0]?.toLocaleUpperCase("vi") || "?";
  const imageUrl = avatarUrl && failedUrl !== avatarUrl ? avatarUrl : null;
  const loaded = imageUrl !== null && loadedUrl === imageUrl;

  return (
    <span className={cn(styles.avatar, className)} aria-hidden="true">
      {!loaded && <span>{initials}</span>}
      {imageUrl && (
        <Image
          key={imageUrl}
          src={imageUrl}
          alt=""
          fill
          unoptimized
          sizes={`${size}px`}
          data-loaded={loaded ? "" : undefined}
          onLoad={() => setLoadedUrl(imageUrl)}
          onError={() => setFailedUrl(imageUrl)}
        />
      )}
    </span>
  );
}
