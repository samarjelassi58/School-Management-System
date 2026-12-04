import { useState } from "react";

export default function ConfirmDialog({
  isOpen,
  onConfirm,
  onCancel,
  title = "Confirmation",
  message,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
}: {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="surface-card w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-[#233d39] mb-3">{title}</h2>
        <p className="text-[#526a64] mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 rounded-button border border-[#cdded4] text-[#233d39] hover:bg-[#f1f5f3] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2 rounded-button bg-[#8d3026] text-white hover:bg-[#a63d2e] transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
