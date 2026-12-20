"use client";


import { Input } from "@workspace/ui/components/input"
import React, { useState, useRef, useEffect } from "react";
import { IconChevronDown as ChevronDown, IconCheck as Check, IconSearch as Search } from "@workspace/ui/icons"

export interface CustomSelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  description?: string;
}

export interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  className?: string;
  variant?: "underline" | "outline";
  size?: "xs" | "sm" | "default";
  width?: "full" | "auto";
  autoFocus?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Chọn một tùy chọn...",
  className = "",
  variant = "underline",
  size = "default",
  width = "full",
  autoFocus = false,
  searchable = false,
  searchPlaceholder = "Tìm kiếm...",
  disabled = false,
  ariaLabel,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (autoFocus) triggerRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      // If less than 200px space below and more space above, open upward
      if (spaceBelow < 200 && rect.top > spaceBelow) {
        setOpenUpward(true);
      } else {
        setOpenUpward(false);
      }
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      if (searchable) {
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, searchable]);

  const selectedOption = options.find((opt) => opt.value === value);
  const outlineSize = size === "xs"
    ? "h-8 rounded-md px-2.5 text-[13px]"
    : size === "sm"
      ? "h-9 rounded-md px-2.5 text-[13px]"
      : "h-11 rounded-lg px-4 text-[13px]";

  const filteredOptions = searchable && query.trim()
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(query.toLowerCase()) ||
          opt.value.toLowerCase().includes(query.toLowerCase())
      )
    : options;

  return (
    <div
      className={`relative ${width === "full" ? "w-full" : "w-auto"} ${isOpen ? "z-50" : "z-10"} ${className}`}
      ref={containerRef}
    >
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setIsOpen(!isOpen);
            setQuery("");
          }
        }}
        className={
          variant === "outline"
            ? `w-full ${outlineSize} bg-background border border-input focus:border-primary font-medium text-foreground flex items-center justify-between gap-2 transition-all cursor-pointer text-left ${
                disabled
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:border-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              }`
            : `w-full flex items-center justify-between gap-2 bg-transparent border-0 border-b border-zinc-200/80 dark:border-zinc-800 focus:border-primary py-2 text-xs text-foreground outline-none transition-colors cursor-pointer text-left ${
                disabled
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:border-zinc-400 dark:hover:border-zinc-600"
              }`
        }
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2 truncate">
          {selectedOption?.icon}
          <span className={selectedOption ? "font-medium" : "text-muted-foreground/60"}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Custom Dropdown Popover */}
      {isOpen && (
        <div
          className={`absolute left-0 ${
            openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
          } w-full min-w-[200px] max-h-64 overflow-hidden rounded-2xl bg-white dark:bg-[#202023] border border-border p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col`}
        >
          {searchable && (
            <div className="relative p-1 border-b border-border mb-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-md bg-background pl-7 pr-2.5 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          )}

          <div className="overflow-y-auto max-h-52 space-y-0.5">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-muted-foreground">
                Không tìm thấy kết quả
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer text-left ${
                      isSelected
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {opt.icon}
                      <div className="truncate">
                        <div>{opt.label}</div>
                        {opt.description && (
                          <div className="text-[10px] text-muted-foreground font-normal truncate">
                            {opt.description}
                          </div>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
