import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Minus, Plus, X, ZoomIn } from "lucide-react";

type Props = { src: string; alt: string; w: number; h: number; className?: string; loading?: "lazy" | "eager" };

/**
 * Artwork image with a magnifier: hover shows a loupe, click opens the work full screen.
 * Zoom (wheel, pinch, double-click, +/−) stops at the file's own pixel size, so the picture never turns blurry.
 */
export function ZoomImage({ src, alt, w, h, className = "", loading }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button type="button" className="zoom-trigger group relative block w-full self-start" aria-label={`Enlarge ${alt}`}>
          <img src={src} alt={alt} width={w} height={h} loading={loading} className={className} />
          <span aria-hidden className="zoom-badge"><ZoomIn /></span>
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content className="zoom-lightbox" aria-describedby={undefined}>
          <DialogPrimitive.Title className="sr-only">{alt}</DialogPrimitive.Title>
          {open && <Stage src={src} alt={alt} w={w} h={h} />}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function Stage({ src, alt, w, h }: { src: string; alt: string; w: number; h: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [natural, setNatural] = useState({ w, h });
  const [fit, setFit] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ s: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; s: number } | null>(null);

  // Size that fits the screen; zoom is measured from here.
  const measure = useCallback(() => {
    const el = stageRef.current; if (!el) return;
    const sw = el.clientWidth, sh = el.clientHeight;
    const k = Math.min(sw / natural.w, sh / natural.h);
    setFit({ w: natural.w * k, h: natural.h * k });
  }, [natural]);
  useLayoutEffect(() => { measure(); }, [measure]);
  useEffect(() => { window.addEventListener("resize", measure); return () => window.removeEventListener("resize", measure); }, [measure]);

  // Never beyond the file's own pixels (at least 1, so small screens still get the full-screen view).
  const maxS = fit.w ? Math.max(1, natural.w / fit.w) : 1;
  const canZoom = maxS > 1.05;

  const clamp = useCallback((s: number, x: number, y: number) => {
    const el = stageRef.current;
    const sw = el?.clientWidth ?? 0, sh = el?.clientHeight ?? 0;
    const cs = Math.min(Math.max(s, 1), maxS);
    const mx = Math.max(0, (fit.w * cs - sw) / 2), my = Math.max(0, (fit.h * cs - sh) / 2);
    return { s: cs, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  }, [fit, maxS]);

  // Zoom keeping the point under the cursor in place (coordinates relative to the stage centre).
  const zoomAt = useCallback((next: number, cx = 0, cy = 0) => {
    setView((v) => {
      const s = Math.min(Math.max(next, 1), maxS);
      const k = s / v.s;
      return clamp(s, cx - (cx - v.x) * k, cy - (cy - v.y) * k);
    });
  }, [clamp, maxS]);

  const centre = (e: { clientX: number; clientY: number }) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  };

  const onWheel = (e: ReactWheelEvent) => {
    if (!canZoom) return;
    const c = centre(e);
    zoomAt(view.s * Math.exp(-e.deltaY * 0.0015), c.x, c.y);
  };
  const onPointerDown = (e: ReactPointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a!.x - b!.x, a!.y - b!.y), s: view.s };
    }
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const prev = pointers.current.get(e.pointerId); if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      const r = stageRef.current!.getBoundingClientRect();
      zoomAt(pinch.current.s * (d / pinch.current.d), (a!.x + b!.x) / 2 - r.left - r.width / 2, (a!.y + b!.y) / 2 - r.top - r.height / 2);
    } else if (pointers.current.size === 1) {
      setView((v) => clamp(v.s, v.x + e.clientX - prev.x, v.y + e.clientY - prev.y));
    }
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };
  const onDoubleClick = (e: React.MouseEvent) => {
    if (!canZoom) return;
    const c = centre(e);
    zoomAt(view.s > 1.01 ? 1 : maxS, c.x, c.y);
  };

  const step = 1.5;
  return (
    <>
      <div ref={stageRef} className={`zoom-stage ${view.s > 1.01 ? "is-zoomed" : canZoom ? "can-zoom" : ""}`}
        onWheel={onWheel} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}>
        <img src={src} alt={alt} draggable={false}
          onLoad={(e) => { const i = e.currentTarget; if (i.naturalWidth) setNatural({ w: i.naturalWidth, h: i.naturalHeight }); }}
          style={{ width: fit.w || undefined, height: fit.h || undefined, transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }} />
      </div>
      <div className="zoom-controls">
        {canZoom && (
          <>
            <button type="button" onClick={() => zoomAt(view.s / step)} disabled={view.s <= 1.01} aria-label="Zoom out"><Minus aria-hidden /></button>
            <span className="ui-control zoom-level" aria-live="polite">{Math.round(view.s * 100)}%</span>
            <button type="button" onClick={() => zoomAt(view.s * step)} disabled={view.s >= maxS - 0.01} aria-label="Zoom in"><Plus aria-hidden /></button>
          </>
        )}
        <DialogPrimitive.Close className="zoom-close" aria-label="Close"><X aria-hidden /></DialogPrimitive.Close>
      </div>
      {canZoom && <p className="ui-control zoom-hint"><span className="zoom-hint-mouse">Scroll or double-click to zoom · drag to move</span><span className="zoom-hint-touch">Pinch to zoom · drag to move</span></p>}
    </>
  );
}
