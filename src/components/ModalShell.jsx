import { useEffect, useRef } from "react";

let openModalCount = 0;

/**
 * Accessible modal wrapper with:
 * - `role="dialog"` and `aria-modal="true"`
 * - Reference-counted body scroll lock (supports stacked modals cleanly)
 * - Escape key dismissal
 * - Automatic focus entry and focus restoration on close
 */
export default function ModalShell({
  isOpen,
  onClose,
  ariaLabel = "Diálogo",
  zIndexClass = "z-50",
  backdropClass = "bg-black/85 backdrop-blur-md p-3 sm:p-5",
  panelClass = "w-full max-w-2xl",
  children,
}) {
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    openModalCount += 1;
    if (openModalCount === 1) {
      document.body.style.overflow = "hidden";
    }

    const timer = requestAnimationFrame(() => {
      if (panelRef.current && !panelRef.current.contains(document.activeElement)) {
        panelRef.current.focus({ preventScroll: true });
      }
    });

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(timer);
      window.removeEventListener("keydown", handleKeyDown);
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = "";
      }
      const prev = previousFocusRef.current;
      if (prev && typeof prev.focus === "function" && document.contains(prev)) {
        prev.focus({ preventScroll: true });
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center ${backdropClass}`}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        tabIndex={-1}
        className={`outline-none ${panelClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
