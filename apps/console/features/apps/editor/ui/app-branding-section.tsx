"use client";

import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import { PaperAvatarUploader } from "./paper-avatar-uploader";
import { PaperPlatformsSelector } from "./paper-platforms-selector";

interface AppBrandingSectionProps {
  avatarUrl: string;
  color: string;
  platforms: string[];
  isUploading: boolean;
  onAvatarChange: (url: string) => void;
  onFileUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  setPlatforms: Dispatch<SetStateAction<string[]>>;
}

export function AppBrandingSection(props: AppBrandingSectionProps) {
  return (
    <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h2 className="text-sm font-semibold text-foreground">Logo &amp; Platforms</h2>
        <p className="mt-1 text-xs text-muted-foreground">Upload to R2 or paste an external image URL, and select supported platforms.</p>
      </div>
      <div className="space-y-6 lg:col-span-8">
        <PaperAvatarUploader
          avatarUrl={props.avatarUrl}
          setAvatarUrl={props.onAvatarChange}
          color={props.color}
          isUploading={props.isUploading}
          onFileUpload={props.onFileUpload}
          onRemove={props.onRemove}
        />
        <PaperPlatformsSelector platforms={props.platforms} setPlatforms={props.setPlatforms} />
      </div>
    </section>
  );
}
