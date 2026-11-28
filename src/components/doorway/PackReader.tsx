import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";

type Side = { label: string; src: string };

/**
 * An enlarged view of a pack, front or back, so customers can read the
 * ingredients and nutrition panel. Click the image (or the zoom button) to
 * zoom in, then scroll around it. Esc or the backdrop closes it.
 */
export const PackReader = ({
  open,
  onClose,
  title,
  sides,
  index,
  onIndexChange,
  details,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sides: Side[];
  index: number;
  onIndexChange: (i: number) => void;
  /** Product facts shown beside the image (below it on phones). */
  details?: ReactNode;
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const current = sides[Math.min(index, sides.length - 1)];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setZoomed(false);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const closeOnBackdrop = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={closeOnBackdrop}
      aria-label={`${title}, ${current.label.toLowerCase()} of pack`}
      className="pack-reader m-0 h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 font-lora text-door-paper backdrop:bg-[#061509]/[0.97] backdrop:backdrop-blur-sm"
    >
      <div className="flex h-full flex-col" onClick={closeOnBackdrop}>
        <header className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5">
          <p className="text-[17px] sm:text-[19px]">
            {title}
            <span className="text-door-paper/60"> · {current.label}</span>
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              className="grid h-10 w-10 place-items-center rounded-full text-door-paper/85 transition-colors hover:bg-door-paper/10 hover:text-door-paper focus-visible:outline-door-sand"
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
            >
              {zoomed ? <ZoomOut size={20} strokeWidth={1.6} /> : <ZoomIn size={20} strokeWidth={1.6} />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="grid h-10 w-10 place-items-center rounded-full text-door-paper/85 transition-colors hover:bg-door-paper/10 hover:text-door-paper focus-visible:outline-door-sand"
              aria-label="Close"
            >
              <X size={22} strokeWidth={1.6} />
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain lg:flex-row lg:overflow-hidden" onClick={closeOnBackdrop}>
          <div
            className={`relative min-h-[55vh] px-5 sm:px-8 lg:min-h-0 lg:flex-1 ${zoomed ? "overflow-auto" : "flex items-center justify-center overflow-hidden"}`}
            onClick={closeOnBackdrop}
          >
            <img
              key={current.src}
              src={current.src}
              alt={`${title}, ${current.label.toLowerCase()} of pack`}
              onClick={() => setZoomed((z) => !z)}
              className={
                zoomed
                  ? "mx-auto block w-[240%] max-w-none cursor-zoom-out sm:w-auto sm:max-w-[1600px]"
                  : "max-h-[55vh] max-w-full cursor-zoom-in object-contain lg:max-h-full"
              }
            />
          </div>
          {details && (
            <aside className="shrink-0 border-t border-door-paper/10 px-5 py-6 sm:px-8 lg:w-[26rem] lg:overflow-y-auto lg:border-l lg:border-t-0 lg:py-2">
              {details}
            </aside>
          )}
        </div>

        {sides.length > 1 && (
          <footer className="flex justify-center gap-3 px-5 py-5" onClick={closeOnBackdrop}>
            {sides.map((s, i) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={i === index}
                onClick={() => {
                  setZoomed(false);
                  onIndexChange(i);
                }}
                className="group flex flex-col items-center gap-1.5 focus-visible:outline-door-sand"
              >
                <span
                  className={`block h-14 w-14 rounded-[6px] bg-door-paper/[0.06] p-1.5 transition-[box-shadow,opacity] ${
                    i === index ? "ring-[1.5px] ring-door-paper" : "opacity-60 ring-1 ring-door-paper/20 group-hover:opacity-100"
                  }`}
                >
                  <img src={s.src} alt="" className="h-full w-full object-contain" />
                </span>
                <span className={`font-sans text-[12px] ${i === index ? "text-door-paper" : "text-door-paper/60"}`}>{s.label}</span>
              </button>
            ))}
          </footer>
        )}
      </div>
    </dialog>
  );
};
