import { useEffect, useRef, useState } from 'react';
import { PORT_HUBS, TRADE_CORRIDORS, PortHub } from '../../data/tradevanceData';

interface TradeGlobe3DProps {
  className?: string;
  onSelectHub?: (hub: PortHub) => void;
}

const CONTINENT_BANDS: Array<[number, number, number, number]> = [
  [25, 65, -135, -75], // North America
  [12, 26, -110, -82], // Central America / Mexico
  [-50, 10, -76, -38], // South America
  [36, 66, -10, 42],   // Europe
  [-34, 34, -14, 48],  // Africa
  [12, 70, 35, 145],   // Asia mainland
  [8, 30, 68, 92],     // India
  [-8, 6, 95, 138],    // Indonesia archipelago
  [-36, -12, 114, 152],// Australia
  [30, 44, 128, 144],  // Japan / Korea
  [50, 58, -10, 2],    // UK
];

function isLand(lat: number, lng: number): boolean {
  if (lat > 30 && lat < 45 && lng > 0 && lng < 36) return false;
  if (lat > 12 && lat < 30 && lng > 33 && lng < 44) return false;
  if (lat > 15 && lat < 28 && lng > 52 && lng < 66) return false;
  if (lat > 6 && lat < 22 && lng > 81 && lng < 97) return false;
  if (lat > 2 && lat < 22 && lng > 105 && lng < 120) return false;
  if (lat > -35 && lat < -10 && lng < -50 && lng > -78) return lat > -22 || lng > -68;
  return CONTINENT_BANDS.some(
    ([la1, la2, lo1, lo2]) => lat >= la1 && lat <= la2 && lng >= lo1 && lng <= lo2
  );
}

const GLOBE_DOTS: Array<{ lat: number; lng: number }> = [];
for (let lat = -60; lat <= 72; lat += 4.5) {
  const step = Math.max(4.5, 4.5 / Math.max(0.25, Math.cos((lat * Math.PI) / 180)));
  for (let lng = -180; lng <= 180; lng += step) {
    if (isLand(lat, lng)) {
      GLOBE_DOTS.push({ lat, lng });
    }
  }
}

function latLngTo3D(lat: number, lng: number, radius = 1) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return {
    x: -radius * Math.sin(phi) * Math.cos(theta),
    z: radius * Math.sin(phi) * Math.sin(theta),
    y: radius * Math.cos(phi),
  };
}

function rotatePoint(p: { x: number; y: number; z: number }, rotY: number, rotX: number) {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export default function TradeGlobe3D({ className = '', onSelectHub }: TradeGlobe3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredHub, setHoveredHub] = useState<{ hub: PortHub; x: number; y: number } | null>(null);
  const [zoomPct, setZoomPct] = useState(100);
  const [showZoom, setShowZoom] = useState(false);
  const zoomHideTimerRef = useRef<number | undefined>(undefined);

  const stateRef = useRef({
    rotY: -1.9,
    rotX: 0.18,
    zoom: 1,
    targetZoom: 1,
    dragging: false,
    velY: 0.0022,
    velX: 0,
    pulse: 0,
    lastPinchDist: 0,
    lastTapTime: 0,
    movedSinceDown: false,
    downX: 0,
    downY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pointers = new Map<number, { x: number; y: number }>();
    let animId = 0;

    const flashZoom = (z: number) => {
      setZoomPct(Math.round(z * 100));
      setShowZoom(true);
      window.clearTimeout(zoomHideTimerRef.current);
      zoomHideTimerRef.current = window.setTimeout(() => setShowZoom(false), 1200);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const projectedHubs: Array<{ hub: PortHub; sx: number; sy: number; z: number }> = [];

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const isDark = document.documentElement.classList.contains('dark');
      const st = stateRef.current;

      // Smooth zoom interpolation
      st.zoom += (st.targetZoom - st.zoom) * 0.16;
      const radius = Math.min(w, h) * 0.37 * st.zoom;

      // Smooth dual-axis inertia
      if (!st.dragging) {
        st.rotY += st.velY;
        st.rotX = Math.max(-0.95, Math.min(0.95, st.rotX + st.velX));
        st.velY = st.velY * 0.94 + 0.002 * 0.06;
        st.velX *= 0.91;
      }
      st.pulse += 0.024;

      ctx.clearRect(0, 0, w, h);

      // Ambient outer glow
      const glow = ctx.createRadialGradient(cx, cy, radius * 0.62, cx, cy, radius * 1.32);
      if (isDark) {
        glow.addColorStop(0, 'rgba(216, 182, 92, 0.11)');
        glow.addColorStop(0.55, 'rgba(30, 58, 110, 0.18)');
        glow.addColorStop(1, 'rgba(5, 8, 15, 0)');
      } else {
        glow.addColorStop(0, 'rgba(184, 145, 53, 0.11)');
        glow.addColorStop(0.6, 'rgba(15, 23, 42, 0.04)');
        glow.addColorStop(1, 'rgba(246, 247, 249, 0)');
      }
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Sphere base
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.3,
        cy - radius * 0.35,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      if (isDark) {
        sphereGrad.addColorStop(0, '#162845');
        sphereGrad.addColorStop(0.55, '#0a1426');
        sphereGrad.addColorStop(1, '#040811');
      } else {
        sphereGrad.addColorStop(0, '#ffffff');
        sphereGrad.addColorStop(0.65, '#e8eef6');
        sphereGrad.addColorStop(1, '#cfd9e8');
      }
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Subtle latitude rings
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.09)' : 'rgba(15, 23, 42, 0.07)';
      ctx.lineWidth = 0.75;
      for (const lat of [-40, -20, 0, 20, 40, 60]) {
        ctx.beginPath();
        let started = false;
        for (let lng = -180; lng <= 180; lng += 6) {
          const p = rotatePoint(latLngTo3D(lat, lng, 1), st.rotY, st.rotX);
          if (p.z > 0) {
            const sx = cx + p.x * radius;
            const sy = cy - p.y * radius;
            if (!started) {
              ctx.moveTo(sx, sy);
              started = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Outer specular rim
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(216, 182, 92, 0.34)' : 'rgba(184, 145, 53, 0.34)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Land dot matrix
      for (const d of GLOBE_DOTS) {
        const p = rotatePoint(latLngTo3D(d.lat, d.lng, 1.005), st.rotY, st.rotX);
        if (p.z <= 0) continue;
        const alpha = 0.14 + Math.pow(p.z, 1.35) * (isDark ? 0.46 : 0.35);
        ctx.fillStyle = isDark ? `rgba(222, 198, 138, ${alpha})` : `rgba(15, 23, 42, ${alpha})`;
        const dotSize = Math.max(0.85, (1.0 + p.z * 0.85) * Math.min(st.zoom, 1.35));
        ctx.beginPath();
        ctx.arc(cx + p.x * radius, cy - p.y * radius, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Great-circle elevated trade arcs
      for (let i = 0; i < TRADE_CORRIDORS.length; i++) {
        const c = TRADE_CORRIDORS[i];
        const a = PORT_HUBS.find((hub) => hub.id === c.from);
        const b = PORT_HUBS.find((hub) => hub.id === c.to);
        if (!a || !b) continue;

        const pa = latLngTo3D(a.lat, a.lng, 1);
        const pb = latLngTo3D(b.lat, b.lng, 1);
        const segments = 32;
        const arcColor =
          c.priority === 'Core'
            ? isDark
              ? '216, 182, 92'
              : '180, 132, 24'
            : c.priority === 'Expansion'
              ? '56, 189, 248'
              : '16, 185, 129';

        ctx.beginPath();
        let moved = false;
        const pts: Array<{ sx: number; sy: number; z: number }> = [];
        for (let s = 0; s <= segments; s++) {
          const t = s / segments;
          const ix = pa.x * (1 - t) + pb.x * t;
          const iy = pa.y * (1 - t) + pb.y * t;
          const iz = pa.z * (1 - t) + pb.z * t;
          const len = Math.hypot(ix, iy, iz) || 1;
          const lift = 1 + Math.sin(t * Math.PI) * (c.priority === 'Core' ? 0.14 : 0.21);
          const rp = rotatePoint(
            { x: (ix / len) * lift, y: (iy / len) * lift, z: (iz / len) * lift },
            st.rotY,
            st.rotX
          );
          const sx = cx + rp.x * radius;
          const sy = cy - rp.y * radius;
          pts.push({ sx, sy, z: rp.z });
          if (rp.z > -0.05) {
            if (!moved) {
              ctx.moveTo(sx, sy);
              moved = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            moved = false;
          }
        }
        ctx.strokeStyle = `rgba(${arcColor}, ${isDark ? 0.56 : 0.65})`;
        ctx.lineWidth = c.priority === 'Core' ? 1.55 : 1.15;
        ctx.stroke();

        // Moving luminous cargo pulse along corridor
        const progress = (st.pulse * 0.22 + i * 0.17) % 1;
        const idx = Math.min(pts.length - 1, Math.floor(progress * (pts.length - 1)));
        const tip = pts[idx];
        if (tip && tip.z > 0.02) {
          ctx.beginPath();
          ctx.arc(tip.sx, tip.sy, c.priority === 'Core' ? 2.8 : 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${arcColor}, 0.98)`;
          ctx.shadowColor = `rgba(${arcColor}, 0.9)`;
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // Port hub nodes
      projectedHubs.length = 0;
      const placedLabels: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
      for (const hub of PORT_HUBS) {
        const p = rotatePoint(latLngTo3D(hub.lat, hub.lng, 1.01), st.rotY, st.rotX);
        const sx = cx + p.x * radius;
        const sy = cy - p.y * radius;
        projectedHubs.push({ hub, sx, sy, z: p.z });
        if (p.z <= 0) continue;

        const isOrigin = hub.role === 'Origin Hub';
        const color = isOrigin ? '#e6c567' : hub.region === 'Africa' ? '#38bdf8' : '#10b981';

        if (isOrigin) {
          const ringR = 5 + ((Math.sin(st.pulse * 1.4) + 1) / 2) * 8;
          ctx.beginPath();
          ctx.arc(sx, sy, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(230, 197, 103, ${0.45 - (ringR - 5) * 0.04})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, isOrigin ? 4.2 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = isOrigin ? 12 : 6;
        ctx.fill();
        ctx.shadowBlur = 0;

        if (p.z > 0.32 && (isOrigin || hub.id === 'sgp' || hub.id === 'jea' || hub.id === 'mun' || hub.id === 'mba' || hub.id === 'rtm')) {
          ctx.font = w < 380 ? '600 9px Inter, sans-serif' : '600 10px Inter, sans-serif';
          const label = hub.name.split(' (')[0].replace('Port of ', '');
          const tw = ctx.measureText(label).width;
          const offsetY = hub.id === 'mun' ? 14 : hub.id === 'jea' ? -9 : 3;
          const lx = sx + 8;
          const ly = sy + offsetY;
          const box = { x1: lx - 2, y1: ly - 10, x2: lx + tw + 4, y2: ly + 3 };
          const overlaps = placedLabels.some(
            (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
          );
          if (!overlaps) {
            placedLabels.push(box);
            ctx.fillStyle = isDark ? 'rgba(238, 242, 246, 0.92)' : 'rgba(15, 23, 42, 0.88)';
            ctx.fillText(label, lx, ly);
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    const getPinchDist = () => {
      const vals = Array.from(pointers.values());
      if (vals.length < 2) return 0;
      return Math.hypot(vals[0].x - vals[1].x, vals[0].y - vals[1].y);
    };

    const pickHub = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      for (const item of projectedHubs) {
        if (item.z > 0.05 && Math.hypot(item.sx - mx, item.sy - my) < 22) {
          return { hub: item.hub, x: item.sx, y: item.sy };
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const st = stateRef.current;

      if (pointers.size === 1) {
        st.dragging = true;
        st.velX = 0;
        st.velY = 0;
        st.movedSinceDown = false;
        st.downX = e.clientX;
        st.downY = e.clientY;
        const now = Date.now();
        if (now - st.lastTapTime < 280) {
          st.targetZoom = st.targetZoom > 1.25 ? 1 : 1.55;
          flashZoom(st.targetZoom);
        }
        st.lastTapTime = now;
      } else if (pointers.size === 2) {
        st.dragging = true;
        st.lastPinchDist = getPinchDist();
      }
      setHoveredHub(null);
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;

      if (!pointers.has(e.pointerId)) {
        if (e.pointerType === 'mouse' && !st.dragging) {
          setHoveredHub(pickHub(e.clientX, e.clientY));
        }
        return;
      }

      e.preventDefault();
      const prev = pointers.get(e.pointerId)!;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 2) {
        const dist = getPinchDist();
        if (st.lastPinchDist > 0 && dist > 0) {
          const factor = dist / st.lastPinchDist;
          st.targetZoom = Math.max(0.76, Math.min(2.25, st.targetZoom * factor));
          flashZoom(st.targetZoom);
        }
        st.lastPinchDist = dist;
        st.movedSinceDown = true;
        return;
      }

      if (pointers.size === 1 && st.dragging) {
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        const sens = 0.0068 / Math.max(0.85, st.zoom * 0.8);
        st.rotY += dx * sens;
        st.rotX = Math.max(-0.95, Math.min(0.95, st.rotX + dy * sens));
        st.velY = dx * sens * 0.55;
        st.velX = dy * sens * 0.4;
        if (Math.hypot(e.clientX - st.downX, e.clientY - st.downY) > 6) {
          st.movedSinceDown = true;
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const st = stateRef.current;
      const wasTap = pointers.size === 1 && !st.movedSinceDown;
      pointers.delete(e.pointerId);
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (pointers.size < 2) {
        st.lastPinchDist = 0;
      }
      if (pointers.size === 0) {
        st.dragging = false;
        if (wasTap && onSelectHub) {
          const hit = pickHub(e.clientX, e.clientY);
          if (hit) onSelectHub(hit.hub);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      // Allow zoom only when hovering canvas and scrolling deliberately with ctrl/pinch or direct wheel
      e.preventDefault();
      const st = stateRef.current;
      const delta = -e.deltaY * 0.0014;
      st.targetZoom = Math.max(0.76, Math.min(2.25, st.targetZoom + delta));
      flashZoom(st.targetZoom);
    };

    canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
    canvas.addEventListener('pointermove', onPointerMove, { passive: false });
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(animId);
      window.clearTimeout(zoomHideTimerRef.current);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [onSelectHub]);

  return (
    <div className={`relative select-none ${className}`}>
      <canvas
        ref={canvasRef}
        style={{ touchAction: 'none', WebkitUserSelect: 'none' }}
        className="w-full h-full cursor-grab active:cursor-grabbing block touch-none"
        aria-label="Interactive 3D Global Trade Corridor Globe"
      />

      {/* Subtle gesture hint pill */}
      <div className="pointer-events-none absolute top-2 right-2 flex items-center gap-1.5">
        {showZoom && (
          <span className="rounded-full border border-gold-400/40 bg-[#070d18]/85 px-2 py-0.5 text-[10px] font-mono text-gold-200 backdrop-blur-md">
            {zoomPct}%
          </span>
        )}
        <span className="rounded-full border border-white/10 bg-[#070d18]/65 px-2.5 py-0.5 text-[9px] font-mono text-slate-300 backdrop-blur-md">
          Drag · Pinch Zoom
        </span>
      </div>

      {hoveredHub && (
        <div
          className="pointer-events-none absolute z-20 rounded-xl border border-gold-400/40 bg-[#070d18]/95 px-3 py-2 text-xs shadow-2xl backdrop-blur-md"
          style={{
            left: Math.min(Math.max(hoveredHub.x + 12, 8), 240),
            top: Math.max(hoveredHub.y - 64, 8),
          }}
        >
          <div className="flex items-center gap-2 font-semibold text-white text-[11px]">
            <span className="h-2 w-2 rounded-full bg-gold-400" />
            {hoveredHub.hub.name}
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            {hoveredHub.hub.role} · {hoveredHub.hub.country}
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {hoveredHub.hub.primaryCommodities.slice(0, 2).map((c) => (
              <span key={c} className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-gold-200">
                {c}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
