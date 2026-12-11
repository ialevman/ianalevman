import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";

type Props = { src: string; full?: string; alt: string; w: number; h: number; className?: string; loading?: "lazy" | "eager" };

/**
 * Artwork image with an in-place loupe: the frame keeps its size, the picture inside it enlarges.
 * Click zooms in at the pointer, moving the mouse (or dragging on touch) travels over the work, click again to zoom out.
 * Zoom goes up to the file's own pixel size (at least 1.5×, at most 6×), so detail stays legible.
 * With `full`, the lighter `src` shows first; once the image is near the screen the full-resolution file
 * loads in the background and replaces it.
 */
export function ZoomImage({ src, full, alt, w, h, className = "", loading }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [shownSrc, setShownSrc] = useState(src);
  useEffect(() => {
    setShownSrc(src);
    if (!full || !box.current) return;
    let done = false;
    const load = () => { const im = new Image(); im.onload = () => { if (!done) setShownSrc(full); }; im.src = full; };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); }
    }, { rootMargin: "400px" });
    io.observe(box.current);
    return () => { done = true; io.disconnect(); };
  }, [src, full]);
  const [zoomed, setZoomed] = useState(false);
  const [scale, setScale] = useState(2);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const dragged = useRef(false);

  const pointAt = (clientX: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect();
    return { x: Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)), y: Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100)) };
  };

  const toggle = (e: ReactMouseEvent) => {
    if (zoomed) { setZoomed(false); return; }
    const img = box.current?.querySelector("img");
    const shown = box.current?.clientWidth || w;
    const natural = img?.naturalWidth || w;
    setScale(Math.min(6, Math.max(1.5, natural / shown)));
    setOrigin(pointAt(e.clientX, e.clientY));
    setZoomed(true);
  };

  // Mouse: the view follows the cursor. Touch/pen: drag moves the view.
  const onPointerMove = (e: ReactPointerEvent) => {
    if (!zoomed) return;
    if (e.pointerType === "mouse") { setOrigin(pointAt(e.clientX, e.clientY)); return; }
    const d = drag.current; if (!d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) dragged.current = true;
    const r = box.current!.getBoundingClientRect();
    setOrigin({
      x: Math.min(100, Math.max(0, d.ox - ((e.clientX - d.x) / r.width) * 100 * (1 / (scale - 1)))),
      y: Math.min(100, Math.max(0, d.oy - ((e.clientY - d.y) / r.height) * 100 * (1 / (scale - 1)))),
    });
  };
  const onPointerDown = (e: ReactPointerEvent) => {
    dragged.current = false;
    if (zoomed && e.pointerType !== "mouse") drag.current = { x: e.clientX, y: e.clientY, ox: origin.x, oy: origin.y };
  };
  const onPointerUp = () => { drag.current = null; };

  return (
    <div ref={box} role="button" tabIndex={0} aria-pressed={zoomed} aria-label={zoomed ? `Zoom out of ${alt}` : `Zoom into ${alt}`}
      className={`zoom-frame group relative self-start overflow-hidden ${zoomed ? "is-zoomed" : ""}`}
      onClick={(e) => { if (dragged.current) { dragged.current = false; return; } toggle(e); }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setScale(2); setOrigin({ x: 50, y: 50 }); setZoomed((z) => !z); } if (e.key === "Escape") setZoomed(false); }}
      onPointerMove={onPointerMove} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setZoomed(false); }}>
      <img src={shownSrc} alt={alt} width={w} height={h} loading={loading} draggable={false} className={className}
        style={{ transform: zoomed ? `scale(${scale})` : undefined, transformOrigin: `${origin.x}% ${origin.y}%` }} />
      <span aria-hidden className="zoom-badge">{zoomed ? <ZoomOut /> : <ZoomIn />}</span>
    </div>
  );
}
