"use client";


import { Input } from "@workspace/ui/components/input"
import React, { useState } from "react";
import { IconCheck as Check, IconPlus as Plus } from "@workspace/ui/icons"
import { isImeComposing } from "@/lib/keyboard-utils";

const COMMON_PLATFORMS = [
  "Web",
  "iOS",
  "Android",
  "macOS",
  "Windows",
  "Linux",
  "AWS S3 API",
  "REST API",
  "CLI",
  "Node.js",
  "Go",
  "Python",
];

interface PaperPlatformsSelectorProps {
  platforms: string[];
  setPlatforms: React.Dispatch<React.SetStateAction<string[]>>;
}

export function PaperPlatformsSelector({
  platforms,
  setPlatforms,
}: PaperPlatformsSelectorProps) {
  const [customPlatform, setCustomPlatform] = useState("");

  const togglePlatform = (plat: string) => {
    if (platforms.includes(plat)) {
      setPlatforms(platforms.filter((p) => p !== plat));
    } else {
      setPlatforms([...platforms, plat]);
    }
  };

  const handleAddCustomPlatform = () => {
    const trimmed = customPlatform.trim();
    if (!trimmed) return;
    if (!platforms.includes(trimmed)) {
      setPlatforms([...platforms, trimmed]);
    }
    setCustomPlatform("");
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-medium text-foreground">
        Supported Platforms
      </label>

      <div className="flex flex-wrap gap-2">
        {COMMON_PLATFORMS.map((plat) => {
          const isSelected = platforms.includes(plat);
          return (
            <button
              key={plat}
              type="button"
              onClick={() => togglePlatform(plat)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-all ${
                isSelected
                  ? "bg-primary text-white shadow-xs"
                  : "bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-muted-foreground hover:text-foreground"
              }`}
            >
              {isSelected && <Check className="h-3 w-3" />}
              <span>{plat}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <Input
          type="text"
          placeholder="Add custom platform..."
          value={customPlatform}
          onChange={(e) => setCustomPlatform(e.target.value)}
          onKeyDown={(e) => {
            if (isImeComposing(e)) return;
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddCustomPlatform();
            }
          }}
          className="h-8 max-w-xs text-xs"
        />
        <button
          type="button"
          onClick={handleAddCustomPlatform}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <Plus className="size-3.5" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}
