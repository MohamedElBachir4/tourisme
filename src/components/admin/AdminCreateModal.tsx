"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

type AdminCreateModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

export function AdminCreateModal({
  open,
  title,
  onClose,
  children,
}: AdminCreateModalProps) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-5">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-charcoal/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-create-modal-title"
        className="relative z-10 w-full max-w-3xl overflow-y-auto overscroll-contain rounded-[1.5rem] border border-forest/10 bg-ivory shadow-2xl"
        style={{ maxHeight: "min(90dvh, 90vh)" }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-forest/10 bg-white/95 px-5 py-4 backdrop-blur">
          <h2
            id="admin-create-modal-title"
            className="font-display text-xl text-forest sm:text-2xl"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-10 items-center justify-center rounded-full border border-forest/12 bg-beige/50 text-forest transition hover:bg-sage/50"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="px-5 py-5 pb-8">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

type AdminSectionToolbarProps = {
  countLabel: string;
  createLabel: string;
  onCreate: () => void;
};

export function AdminSectionToolbar({
  countLabel,
  createLabel,
  onCreate,
}: AdminSectionToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.25rem] border border-forest/10 bg-white px-4 py-3.5">
      <p className="text-sm text-charcoal/70">{countLabel}</p>
      <button
        type="button"
        onClick={onCreate}
        className="inline-flex h-11 items-center justify-center rounded-full bg-pine px-5 text-sm font-medium text-ivory transition hover:bg-forest"
      >
        {createLabel}
      </button>
    </div>
  );
}

export function AdminEmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-[1.35rem] border border-dashed border-forest/20 bg-white/70 px-5 py-12 text-center text-sm text-charcoal/65">
      {message}
    </div>
  );
}
