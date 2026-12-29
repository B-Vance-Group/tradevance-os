import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Layers, RotateCw, Scale, Ship, DollarSign, Leaf } from 'lucide-react';

interface ContainerSpec {
  id: string;
  label: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  maxPayloadKg: number;
  cbm: number;
  baseFreightUsd: number;
}

const CONTAINERS: ContainerSpec[] = [
  { id: '20gp', label: "20' GP Standard", lengthCm: 590, widthCm: 235, heightCm: 239, maxPayloadKg: 28100, cbm: 33.2, baseFreightUsd: 1850 },
  { id: '40gp', label: "40' GP Standard", lengthCm: 1203, widthCm: 235, heightCm: 239, maxPayloadKg: 26700, cbm: 67.7, baseFreightUsd: 3150 },
  { id: '40hc', label: "40' High Cube", lengthCm: 1203, widthCm: 235, heightCm: 269, maxPayloadKg: 26500, cbm: 76.4, baseFreightUsd: 3450 },
];

const CARGO_PRESETS = [
  { name: 'Activated Carbon (Jumbo Bag)', l: 110, w: 110, h: 125, kg: 550, color: '#d8b65c' },
  { name: 'Caustic Soda (25kg Pallet)', l: 120, w: 100, h: 110, kg: 1000, color: '#38bdf8' },
  { name: 'Carbon Black (Bulk Bag)', l: 115, w: 115, h: 120, kg: 800, color: '#10b981' },
  { name: 'Copper Cathode (Bundle)', l: 105, w: 105, h: 55, kg: 2200, color: '#f59e0b' },
];

interface Vec3 { x: number; y: number; z: number }

export default function ContainerLoad3D({ compact = false }: { compact?: boolean }) {
  const [containerId, setContainerId] = useState('40hc');
  const [presetIdx, setPresetIdx] = useState(0);
  const [boxL, setBoxL] = useState(110);
  const [boxW, setBoxW] = useState(110);
  const [boxH, setBoxH] = useState(125);
  const [boxKg, setBoxKg] = useState(550);
  const [yaw, setYaw] = useState(-0.62);
  const [pitch, setPitch] = useState(0.42);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<number>(0);

  const container = CONTAINERS.find((c) => c.id === containerId) || CONTAINERS[2];

  const applyPreset = (idx: number) => {
    setPresetIdx(idx);
    const p = CARGO_PRESETS[idx];
    setBoxL(p.l);
    setBoxW(p.w);
    setBoxH(p.h);
    setBoxKg(p.kg);
  };

  const packing = useMemo(() => {
    const safeL = Math.max(20, boxL);
    const safeW = Math.max(20, boxW);
    const safeH = Math.max(20, boxH);
    const safeKg = Math.max(10, boxKg);

    // Check normal vs rotated horizontal orientation for best fit
    const fitA = { nx: Math.floor(container.lengthCm / safeL), nz: Math.floor(container.widthCm / safeW), l: safeL, w: safeW };
    const fitB = { nx: Math.floor(container.lengthCm / safeW), nz: Math.floor(container.widthCm / safeL), l: safeW, w: safeL };
    const best = fitA.nx * fitA.nz >= fitB.nx * fitB.nz ? fitA : fitB;
    const ny = Math.floor(container.heightCm / safeH);
    const geometricMax = best.nx * best.nz * ny;
    const weightMax = Math.floor(container.maxPayloadKg / safeKg);
    const loadedUnits = Math.max(0, Math.min(geometricMax, weightMax));
    const totalWeightKg = loadedUnits * safeKg;
    const unitCbm = (safeL * safeW * safeH) / 1_000_000;
    const volumeUsedCbm = loadedUnits * unitCbm;
    const volumeUtilPct = Math.min(100, (volumeUsedCbm / container.cbm) * 100);
    const weightUtilPct = Math.min(100, (totalWeightKg / container.maxPayloadKg) * 100);
    const totalMt = totalWeightKg / 1000;
    const freightPerMt = totalMt > 0 ? container.baseFreightUsd / totalMt : 0;
    const co2PerMt = totalMt > 0 ? (container.id === '20gp' ? 1420 : 2150) / totalMt : 0;

    return {
      nx: best.nx,
      nz: best.nz,
      ny,
      l: best.l,
      w: best.w,
      h: safeH,
      geometricMax,
      weightMax,
      loadedUnits,
      totalWeightKg,
      totalMt,
      volumeUsedCbm,
      volumeUtilPct,
      weightUtilPct,
      constraint: weightMax < geometricMax ? 'Payload Weight Limit' : 'Volume Capacity Limit',
      freightPerMt,
      co2PerMt,
    };
  }, [container, boxL, boxW, boxH, boxKg]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    const isDark = document.documentElement.classList.contains('dark');
    ctx.clearRect(0, 0, w, h);

    // Subtle floor glow
    const bgGrad = ctx.createRadialGradient(w / 2, h * 0.62, 10, w / 2, h * 0.58, Math.max(w, h) * 0.55);
    bgGrad.addColorStop(0, isDark ? 'rgba(216,182,92,0.09)' : 'rgba(184,145,53,0.08)');
    bgGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const maxDim = Math.max(container.lengthCm, container.widthCm * 2, container.heightCm * 2);
    const scale = ((Math.min(w, h) * 0.72) / (maxDim * 0.75)) * zoom;
    const halfL = container.lengthCm / 2;
    const halfW = container.widthCm / 2;
    const halfH = container.heightCm / 2;

    const project = (v: Vec3) => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = v.x * cy - v.z * sy;
      const z1 = v.x * sy + v.z * cy;
      const y2 = v.y * cp - z1 * sp;
      const z2 = v.y * sp + z1 * cp;
      const persp = 1800 / (1800 - z2);
      return { sx: w / 2 + x1 * scale * persp, sy: h / 2 - y2 * scale * persp + 12, depth: z2 };
    };

    const drawBox = (
      x0: number, y0: number, z0: number,
      dx: number, dy: number, dz: number,
      fillBase: string,
      strokeColor: string,
      wireOnly = false
    ) => {
      const verts: Vec3[] = [
        { x: x0, y: y0, z: z0 },
        { x: x0 + dx, y: y0, z: z0 },
        { x: x0 + dx, y: y0 + dy, z: z0 },
        { x: x0, y: y0 + dy, z: z0 },
        { x: x0, y: y0, z: z0 + dz },
        { x: x0 + dx, y: y0, z: z0 + dz },
        { x: x0 + dx, y: y0 + dy, z: z0 + dz },
        { x: x0, y: y0 + dy, z: z0 + dz },
      ];
      const p = verts.map(project);
      if (wireOnly) {
        const edges = [
          [0,1],[1,2],[2,3],[3,0],
          [4,5],[5,6],[6,7],[7,4],
          [0,4],[1,5],[2,6],[3,7],
        ];
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (const [a, b] of edges) {
          ctx.moveTo(p[a].sx, p[a].sy);
          ctx.lineTo(p[b].sx, p[b].sy);
        }
        ctx.stroke();
        return;
      }

      const faces = [
        { idx: [0,1,2,3], shade: 0.72 }, // back
        { idx: [4,5,6,7], shade: 0.92 }, // front
        { idx: [0,4,7,3], shade: 0.65 }, // left
        { idx: [1,5,6,2], shade: 0.80 }, // right
        { idx: [3,2,6,7], shade: 1.08 }, // top
        { idx: [0,1,5,4], shade: 0.50 }, // bottom
      ];

      faces
        .map((f) => ({ ...f, avgDepth: f.idx.reduce((s, i) => s + p[i].depth, 0) / 4 }))
        .sort((a, b) => a.avgDepth - b.avgDepth)
        .forEach((f) => {
          ctx.beginPath();
          f.idx.forEach((vi, i) => (i === 0 ? ctx.moveTo(p[vi].sx, p[vi].sy) : ctx.lineTo(p[vi].sx, p[vi].sy)));
          ctx.closePath();
          ctx.fillStyle = shadeHex(fillBase, f.shade);
          ctx.fill();
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        });
    };

    // Draw container floor slab
    drawBox(-halfL, -halfH - 8, -halfW, container.lengthCm, 8, container.widthCm, isDark ? '#16243d' : '#cbd5e1', isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.15)');

    // Collect packed cargo boxes and painter-sort back to front
    const cargoColor = CARGO_PRESETS[presetIdx]?.color || '#d8b65c';
    const boxes: Array<{ x: number; y: number; z: number; depth: number }> = [];
    let count = 0;
    for (let iy = 0; iy < packing.ny && count < packing.loadedUnits; iy++) {
      for (let ix = 0; ix < packing.nx && count < packing.loadedUnits; ix++) {
        for (let iz = 0; iz < packing.nz && count < packing.loadedUnits; iz++) {
          const x = -halfL + ix * packing.l + 2;
          const y = -halfH + iy * packing.h + 2;
          const z = -halfW + iz * packing.w + 2;
          const center = project({ x: x + packing.l / 2, y: y + packing.h / 2, z: z + packing.w / 2 });
          boxes.push({ x, y, z, depth: center.depth });
          count++;
        }
      }
    }
    boxes.sort((a, b) => a.depth - b.depth);
    for (const b of boxes) {
      drawBox(b.x, b.y, b.z, packing.l - 4, packing.h - 4, packing.w - 4, cargoColor, 'rgba(0,0,0,0.28)');
    }

    // Outer container wireframe
    drawBox(
      -halfL, -halfH, -halfW,
      container.lengthCm, container.heightCm, container.widthCm,
      '',
      isDark ? 'rgba(216,182,92,0.68)' : 'rgba(15,23,42,0.55)',
      true
    );
  }, [container, packing, yaw, pitch, zoom, presetIdx]);

  const handleReset = () => {
    setYaw(-0.62);
    setPitch(0.42);
    setZoom(1);
  };

  return (
    <div className={`tv-card overflow-hidden ${compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5 md:p-6'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-wider text-gold-400">
            <Box size={13} /> 3D Container Load Optimizer
            <span className="rounded-full bg-gold-400/15 px-2 py-0.5 text-[9px] font-semibold">CALCULATED</span>
          </div>
          <h3 className="mt-1 text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Interactive 3D Packing & Freight Economics
          </h3>
        </div>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/10 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-gold-400/50 transition"
        >
          <RotateCw size={12} /> Reset View
        </button>
      </div>

      <div className={`grid gap-4 sm:gap-5 ${compact ? 'lg:grid-cols-12' : 'xl:grid-cols-12'}`}>
        {/* 3D Viewport */}
        <div className={`${compact ? 'lg:col-span-7' : 'xl:col-span-7'} relative rounded-xl border border-slate-200 dark:border-white/10 bg-gradient-to-br from-slate-100 to-slate-200/70 dark:from-[#060b14] dark:to-[#0c1628] overflow-hidden`}>
          <canvas
            ref={canvasRef}
            style={{ touchAction: 'none', WebkitUserSelect: 'none' }}
            className="w-full h-[250px] sm:h-[300px] md:h-[340px] cursor-grab active:cursor-grabbing block touch-none"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (pointersRef.current.size === 2) {
                const vals = Array.from(pointersRef.current.values());
                pinchRef.current = Math.hypot(vals[0].x - vals[1].x, vals[0].y - vals[1].y);
              }
            }}
            onPointerMove={(e) => {
              if (!pointersRef.current.has(e.pointerId)) return;
              const prev = pointersRef.current.get(e.pointerId)!;
              pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (pointersRef.current.size === 2) {
                const vals = Array.from(pointersRef.current.values());
                const dist = Math.hypot(vals[0].x - vals[1].x, vals[0].y - vals[1].y);
                if (pinchRef.current > 0 && dist > 0) {
                  setZoom((z) => Math.max(0.65, Math.min(1.85, z * (dist / pinchRef.current))));
                }
                pinchRef.current = dist;
                return;
              }
              const dx = e.clientX - prev.x;
              const dy = e.clientY - prev.y;
              setYaw((v) => v + dx * 0.01);
              setPitch((v) => Math.max(0.08, Math.min(1.1, v + dy * 0.008)));
            }}
            onPointerUp={(e) => {
              pointersRef.current.delete(e.pointerId);
              if (pointersRef.current.size < 2) pinchRef.current = 0;
            }}
            onPointerCancel={(e) => {
              pointersRef.current.delete(e.pointerId);
              if (pointersRef.current.size < 2) pinchRef.current = 0;
            }}
            onWheel={(e) => {
              e.preventDefault();
              setZoom((z) => Math.max(0.65, Math.min(1.85, z - e.deltaY * 0.001)));
            }}
          />
          <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
            <span className="rounded-lg bg-black/55 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono text-white">
              {container.label} · {container.cbm} CBM
            </span>
            <span className="rounded-lg bg-gold-400/20 border border-gold-400/35 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-gold-200">
              Drag to orbit 3D
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 bg-white/75 dark:bg-[#070d18]/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-200/70 dark:border-white/10">
            <span>Grid: <strong>{packing.nx} × {packing.nz} × {packing.ny}</strong></span>
            <span>Constraint: <strong>{packing.constraint}</strong></span>
          </div>
        </div>

        {/* Controls + Readout */}
        <div className={`${compact ? 'lg:col-span-5' : 'xl:col-span-5'} flex flex-col gap-4`}>
          <div className="flex flex-wrap gap-1.5">
            {CONTAINERS.map((c) => (
              <button
                key={c.id}
                onClick={() => setContainerId(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                  containerId === c.id
                    ? 'bg-gold-400 text-obsidian-950 border-gold-400'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-gold-400/40'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">Cargo Preset</div>
            <div className="grid grid-cols-2 gap-1.5">
              {CARGO_PRESETS.map((p, i) => (
                <button
                  key={p.name}
                  onClick={() => applyPreset(i)}
                  className={`text-left rounded-lg border px-2.5 py-2 text-[11px] transition ${
                    presetIdx === i
                      ? 'border-gold-400/60 bg-gold-400/10 text-slate-900 dark:text-gold-200 font-semibold'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-slate-400/40'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'L (cm)', val: boxL, set: setBoxL },
              { label: 'W (cm)', val: boxW, set: setBoxW },
              { label: 'H (cm)', val: boxH, set: setBoxH },
              { label: 'kg/unit', val: boxKg, set: setBoxKg },
            ].map((f) => (
              <label key={f.label} className="block">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-mono">{f.label}</span>
                <input
                  type="number"
                  value={f.val}
                  onChange={(e) => f.set(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] px-2 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-auto">
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><Layers size={12} /> Units / Weight</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {packing.loadedUnits} <span className="text-xs font-normal text-slate-500">({packing.totalMt.toFixed(1)} MT)</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div className="h-full bg-gold-400 rounded-full transition-all" style={{ width: `${packing.weightUtilPct}%` }} />
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><Scale size={12} /> Volume Util.</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {packing.volumeUtilPct.toFixed(1)}% <span className="text-xs font-normal text-slate-500">({packing.volumeUsedCbm.toFixed(1)} CBM)</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${packing.volumeUtilPct}%` }} />
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><DollarSign size={12} /> Est. Freight/MT</div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-gold-500 dark:text-gold-300">
                ${packing.freightPerMt.toFixed(0)} <span className="text-[10px] font-normal text-slate-500">illustrative</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><Leaf size={12} /> Est. CO₂/MT</div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-emerald-500 dark:text-emerald-400">
                {packing.co2PerMt.toFixed(0)} kg
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <Ship size={13} className="text-gold-400 shrink-0" />
            <span>Freight & emissions are indicative calculations; connect carrier API for live booking quotes.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}
