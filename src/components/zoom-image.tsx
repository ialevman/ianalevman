import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Loader2, Minus, Plus, ZoomIn, ZoomOut } from "lucide-react";

type Props = { src: string; full?: string; alt: string; w: number; h: number; className?: string; loading?: "lazy" | "eager" };

/**
 * Artwork image with an in-place loupe: the frame keeps its size, the picture inside it enlarges.
 * Click zooms in at the pointer, moving the mouse (or dragging on touch) travels over the work, click again to zoom out.
 * While zoomed, the wheel, a two-finger pinch or the +/− buttons set how close to look.
 * Zoom goes up to the file's own pixel size (at least 2×, at most 6×), so detail stays legible.
 * With `full`, the lighter `src` shows first. On wide screens the full-resolution file then loads in the
 * background; on phones (or with data saving) it loads only when the visitor zooms, with a spinner meanwhile.
 * The swap waits until the big file is decoded, so the picture never flashes blurry.
 */
export function ZoomImage({ src, full, alt, w, h, className = "", loading }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [shownSrc, setShownSrc] = useState(src);
  const [ready, setReady] = useState(false);
  const [fetching, setFetching] = useState(false);
  const fullStarted = useRef(false);
  const alive = useRef(true);
  /** Fetch and decode the full-resolution file, then show it. */
  const loadFull = () => {
    if (!full || fullStarted.current) return;
    fullStarted.current = true; setFetching(true);
    const im = new Image(); im.src = full;
    im.decode().catch(() => undefined).then(() => { if (alive.current) { setShownSrc(full); setFetching(false); } });
  };
  useEffect(() => {
    alive.current = true; fullStarted.current = false;
    setShownSrc(src); setFetching(false);
    const img = box.current?.querySelector("img");
    setReady(!!img?.complete && img.naturalWidth > 0);
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!full || !box.current || !wide || saveData) return () => { alive.current = false; };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); loadFull(); }
    }, { rootMargin: "400px" });
    io.observe(box.current);
    return () => { alive.current = false; io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, full]);
  const [zoomed, setZoomed] = useState(false);
  const [scale, setScale] = useState(2);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const dragged = useRef(false);
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; scale: number } | null>(null);
  const live = useRef({ zoomed, scale });
  live.current = { zoomed, scale };

  /** Deepest zoom: the file's own pixel size, at least 2×, at most 6×. */
  const maxScale = () => {
    const img = box.current?.querySelector("img");
    const shown = box.current?.clientWidth || w;
    return Math.min(6, Math.max(2, (img?.naturalWidth || w) / shown));
  };
  /** Sets the zoom level; at 1× or below the picture returns to its normal size. */
  const zoomTo = (next: number) => {
    const s = Math.min(maxScale(), next);
    if (s <= 1.02) { setZoomed(false); setScale(2); return; }
    setScale(s); setZoomed(true);
  };

  const pointAt = (clientX: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect();
    return { x: Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)), y: Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100)) };
  };

  // Mouse wheel / trackpad adjusts the zoom while zoomed in (the page scrolls normally otherwise).
  useEffect(() => {
    const el = box.current; if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!live.current.zoomed) return;
      e.preventDefault();
      setOrigin(pointAt(e.clientX, e.clientY));
      zoomTo(live.current.scale * Math.exp(-e.deltaY * 0.0025));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const toggle = (e: ReactMouseEvent) => {
    if (zoomed) { setZoomed(false); return; }
    loadFull();
    setScale(Math.min(2.5, maxScale()));
    setOrigin(pointAt(e.clientX, e.clientY));
    setZoomed(true);
  };

  const onControls = (e: { target: EventTarget }) => (e.target as HTMLElement).closest?.(".zoom-controls");

  // Mouse: the view follows the cursor. Touch/pen: one finger drags the view, two fingers pinch the zoom.
  const onPointerMove = (e: ReactPointerEvent) => {
    if (!zoomed || onControls(e)) return;
    if (e.pointerType === "mouse") { setOrigin(pointAt(e.clientX, e.clientY)); return; }
    if (touches.current.has(e.pointerId)) touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.current.size === 2 && pinch.current) {
      const [a, b] = [...touches.current.values()];
      dragged.current = true;
      zoomTo(Math.max(1, pinch.current.scale * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d)));
      return;
    }
    const d = drag.current; if (!d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) dragged.current = true;
    const r = box.current!.getBoundingClientRect();
    const k = 1 / Math.max(0.2, scale - 1);
    setOrigin({
      x: Math.min(100, Math.max(0, d.ox - ((e.clientX - d.x) / r.width) * 100 * k)),
      y: Math.min(100, Math.max(0, d.oy - ((e.clientY - d.y) / r.height) * 100 * k)),
    });
  };
  const onPointerDown = (e: ReactPointerEvent) => {
    if (onControls(e)) return;
    dragged.current = false;
    if (!zoomed || e.pointerType === "mouse") return;
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.current.size === 2) {
      const [a, b] = [...touches.current.values()];
      pinch.current = { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), scale };
      drag.current = null;
    } else drag.current = { x: e.clientX, y: e.clientY, ox: origin.x, oy: origin.y };
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    touches.current.delete(e.pointerId);
    if (touches.current.size < 2) pinch.current = null;
    drag.current = null;
  };

  const step = (factor: number) => (e: ReactMouseEvent) => { e.stopPropagation(); zoomTo(scale * factor); };

  return (
    <div ref={box} role="button" tabIndex={0} aria-pressed={zoomed} aria-label={zoomed ? `Zoom out of ${alt}` : `Zoom into ${alt}`}
      className={`zoom-frame group relative self-start overflow-hidden ${zoomed ? "is-zoomed" : ""} ${ready ? "" : "is-loading"}`}
      onClick={(e) => { if (onControls(e)) return; if (dragged.current) { dragged.current = false; return; } toggle(e); }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setScale(2); setOrigin({ x: 50, y: 50 }); setZoomed((z) => !z); }
        if (e.key === "Escape") setZoomed(false);
        if (zoomed && (e.key === "+" || e.key === "=")) zoomTo(scale * 1.4);
        if (zoomed && e.key === "-") zoomTo(scale / 1.4);
      }}
      onPointerMove={onPointerMove} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setZoomed(false); }}>
      <img src={shownSrc} alt={alt} width={w} height={h} loading={loading} draggable={false} className={className} onLoad={() => setReady(true)}
        style={{ transform: zoomed ? `scale(${scale})` : undefined, transformOrigin: `${origin.x}% ${origin.y}%` }} />
      <span aria-hidden className="zoom-badge">{fetching && zoomed ? <Loader2 className="animate-spin" /> : zoomed ? <ZoomOut /> : <ZoomIn />}</span>
      {!ready && <span aria-hidden className="zoom-loading"><Loader2 className="animate-spin" /></span>}
      {zoomed && (
        <span className="zoom-controls">
          <button type="button" aria-label="Zoom in" onClick={step(1.4)} disabled={scale >= maxScale() - 0.01}><Plus /></button>
          <button type="button" aria-label="Zoom out" onClick={step(1 / 1.4)}><Minus /></button>
        </span>
      )}
    </div>
  );
}
