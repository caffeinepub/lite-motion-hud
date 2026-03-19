import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────
type Tab = "dashboard" | "voice" | "settings";
type WidgetType = "CPU" | "Network" | "Pulse" | "Memory" | "Custom";

interface Widget {
  id: number;
  name: string;
  type: WidgetType;
}

interface ModalForm {
  name: string;
  type: WidgetType;
}

const CHART_LABELS = [
  "LATENCY",
  "SYNAPSE",
  "ALPHA",
  "BETA",
  "GAMMA",
  "DELTA",
  "THETA",
  "OMEGA",
];

function randomValues(): number[] {
  return CHART_LABELS.map(() => Math.floor(Math.random() * 75) + 20);
}

// ─── HUD Rings SVG ───────────────────────────────────────────────────────────
function HudRings() {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 400 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer dashed ring */}
      <circle
        cx="200"
        cy="250"
        r="185"
        stroke="#ffc563"
        strokeOpacity="0.2"
        strokeWidth="1"
        strokeDasharray="6 4"
        className="animate-hud-spin"
        style={{ transformOrigin: "200px 250px" }}
      />
      {/* Mid ring with ticks */}
      <circle
        cx="200"
        cy="250"
        r="155"
        stroke="#ffc563"
        strokeOpacity="0.15"
        strokeWidth="1.5"
        strokeDasharray="2 20"
        className="animate-hud-spin-reverse"
        style={{ transformOrigin: "200px 250px" }}
      />
      {/* Inner solid ring */}
      <circle
        cx="200"
        cy="250"
        r="120"
        stroke="#ffc563"
        strokeOpacity="0.1"
        strokeWidth="2"
      />
      {/* Corner brackets */}
      <path
        d="M60 100 L60 60 L100 60"
        stroke="#ffc563"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M340 100 L340 60 L300 60"
        stroke="#ffc563"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M60 400 L60 440 L100 440"
        stroke="#ffc563"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M340 400 L340 440 L300 440"
        stroke="#ffc563"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        fill="none"
      />
      {/* Crosshair lines */}
      <line
        x1="200"
        y1="50"
        x2="200"
        y2="80"
        stroke="#ffc563"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
      <line
        x1="200"
        y1="420"
        x2="200"
        y2="450"
        stroke="#ffc563"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
      <line
        x1="10"
        y1="250"
        x2="40"
        y2="250"
        stroke="#ffc563"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
      <line
        x1="360"
        y1="250"
        x2="390"
        y2="250"
        stroke="#ffc563"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
    </svg>
  );
}

// ─── Core Integrity Ring ─────────────────────────────────────────────────────
function IntegrityRing({ value }: { value: number }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" aria-hidden="true">
      <defs>
        <filter id="ring-glow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <circle
        cx="55"
        cy="55"
        r={r}
        stroke="rgba(255,197,99,0.12)"
        strokeWidth="6"
        fill="none"
      />
      <circle
        cx="55"
        cy="55"
        r={r}
        stroke="#ffc563"
        strokeWidth="6"
        fill="none"
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        transform="rotate(-90 55 55)"
        filter="url(#ring-glow)"
      />
      <text
        x="55"
        y="55"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#ffc563"
        fontSize="16"
        fontWeight="700"
        fontFamily="Space Grotesk"
      >
        {value}%
      </text>
    </svg>
  );
}

// ─── Bar Chart ───────────────────────────────────────────────────────────────
function BarChart({
  values,
  animate: doAnimate,
}: { values: number[]; animate: boolean }) {
  return (
    <div className="flex items-end gap-2 h-24 w-full">
      {values.map((v, i) => (
        <div
          key={CHART_LABELS[i]}
          className="flex-1 flex flex-col items-center gap-1"
        >
          <span className="text-[9px] font-inter text-white/50">{v}</span>
          <div className="w-full relative" style={{ height: "72px" }}>
            <motion.div
              className="absolute bottom-0 left-0 right-0 rounded-sm"
              style={{
                background: i % 2 === 0 ? "#ffc563" : "#ff734d",
                boxShadow:
                  i % 2 === 0
                    ? "0 0 8px rgba(255,197,99,0.5)"
                    : "0 0 8px rgba(255,115,77,0.5)",
              }}
              initial={{ height: 0 }}
              animate={
                doAnimate ? { height: `${(v / 95) * 100}%` } : { height: 0 }
              }
              transition={{ duration: 0.6, delay: i * 0.07, ease: "easeOut" }}
            />
          </div>
          <span className="text-[8px] font-grotesk text-white/30 truncate w-full text-center">
            {CHART_LABELS[i]}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Signal Bars ─────────────────────────────────────────────────────────────
function SignalBars() {
  return (
    <div className="flex items-end gap-[3px]">
      {[3, 6, 9, 12].map((h, idx) => (
        <div
          key={h}
          className="w-[3px] rounded-sm"
          style={{
            height: `${h}px`,
            background: idx < 3 ? "#ffc563" : "rgba(255,197,99,0.2)",
            boxShadow: idx < 3 ? "0 0 4px rgba(255,197,99,0.6)" : "none",
          }}
        />
      ))}
    </div>
  );
}

// ─── Top App Bar ─────────────────────────────────────────────────────────────
function TopBar() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4"
      style={{
        background: "rgba(5,6,8,0.85)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,197,99,0.1)",
      }}
      data-ocid="app.section"
    >
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 flex items-center justify-center text-[11px] font-grotesk font-bold text-black"
          style={{
            background: "#ffc563",
            clipPath:
              "polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)",
            boxShadow: "0 0 12px rgba(255,197,99,0.5)",
          }}
        >
          LM
        </div>
        <div>
          <div
            className="font-grotesk font-semibold text-xs tracking-widest"
            style={{ color: "#ffc563" }}
          >
            SYS_ACTIVE_v1.0
          </div>
          <div className="font-inter text-[9px] text-white/30 tracking-wider">
            LITE MOTION
          </div>
        </div>
      </div>

      {/* Center pulse */}
      <div className="flex items-center gap-1">
        <div className="animate-hud-pulse" style={{ color: "#ffc563" }}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="3" fill="#ffc563" />
            <circle
              cx="8"
              cy="8"
              r="6"
              stroke="#ffc563"
              strokeOpacity="0.4"
              strokeWidth="1"
            />
          </svg>
        </div>
        <span className="font-grotesk text-[10px] text-white/40 tracking-widest">
          SENSOR ACTIVE
        </span>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        <SignalBars />
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center font-grotesk font-bold text-xs"
          style={{
            background: "linear-gradient(135deg, #ffc563 0%, #ff734d 100%)",
            color: "#050608",
            boxShadow: "0 0 10px rgba(255,197,99,0.3)",
          }}
        >
          AU
        </div>
      </div>
    </header>
  );
}

// ─── Bottom Nav ──────────────────────────────────────────────────────────────
function BottomNav({
  active,
  setActive,
}: { active: Tab; setActive: (t: Tab) => void }) {
  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "voice",
      label: "VOICE",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="2"
            width="6"
            height="10"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M3 9c0 3.314 2.686 6 6 6s6-2.686 6-6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="9"
            y1="15"
            x2="9"
            y2="17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      id: "dashboard",
      label: "DASHBOARD",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2"
            y="2"
            width="6"
            height="6"
            rx="1"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="10"
            y="2"
            width="6"
            height="6"
            rx="1"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="2"
            y="10"
            width="6"
            height="6"
            rx="1"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="10"
            y="10"
            width="6"
            height="6"
            rx="1"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      ),
    },
    {
      id: "settings",
      label: "SETTINGS",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="9"
            cy="9"
            r="2.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M9 2v2M9 14v2M2 9h2M14 9h2M4.1 4.1l1.4 1.4M12.5 12.5l1.4 1.4M4.1 13.9l1.4-1.4M12.5 5.5l1.4-1.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 h-16 flex items-stretch"
      style={{
        background: "rgba(5,6,8,0.92)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
      }}
      data-ocid="nav.section"
    >
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            type="button"
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className="flex-1 flex flex-col items-center justify-center gap-1 relative transition-all active:brightness-150"
            style={{ color: isActive ? "#ffc563" : "rgba(255,255,255,0.3)" }}
            data-ocid={`nav.${tab.id}.tab`}
          >
            {isActive && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-12 rounded-full"
                style={{
                  background: "#ffc563",
                  boxShadow: "0 0 8px rgba(255,197,99,0.8)",
                }}
              />
            )}
            <span
              style={{ color: isActive ? "#ffc563" : "rgba(255,255,255,0.3)" }}
            >
              {tab.icon}
            </span>
            <span className="font-grotesk text-[9px] font-semibold tracking-widest">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

// ─── FAB ─────────────────────────────────────────────────────────────────────
function FAB({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed z-40 w-12 h-12 rounded-full flex items-center justify-center transition-all active:brightness-150 hover:scale-110"
      style={{
        bottom: "76px",
        right: "20px",
        background: "linear-gradient(135deg, #ff734d 0%, #ff4d1f 100%)",
        boxShadow: "0 0 20px rgba(255,115,77,0.5), 0 4px 12px rgba(0,0,0,0.4)",
      }}
      data-ocid="fab.button"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <line
          x1="10"
          y1="4"
          x2="10"
          y2="16"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="4"
          y1="10"
          x2="16"
          y2="10"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}

// ─── Add Widget Modal ─────────────────────────────────────────────────────────
function AddWidgetModal({
  open,
  onClose,
  form,
  setForm,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  form: ModalForm;
  setForm: (f: ModalForm) => void;
  onAdd: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-ocid="add_widget.modal"
        >
          <div
            className="absolute inset-0"
            style={{
              background: "rgba(0,0,0,0.7)",
              backdropFilter: "blur(8px)",
            }}
            onClick={onClose}
            onKeyDown={(e) => e.key === "Escape" && onClose()}
            role="button"
            tabIndex={0}
          />
          <motion.div
            className="relative w-full max-w-sm rounded-2xl p-6"
            style={{
              background: "rgba(15,17,22,0.95)",
              border: "1px solid rgba(255,197,99,0.2)",
              boxShadow: "0 0 40px rgba(255,197,99,0.1)",
            }}
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2
                className="font-grotesk font-bold text-base tracking-widest"
                style={{ color: "#ffc563" }}
              >
                ADD WIDGET
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-white/40 hover:text-white/80 transition-colors"
                data-ocid="add_widget.close_button"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 3l10 10M13 3L3 13"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="font-grotesk text-[10px] tracking-widest text-white/50 uppercase">
                  Widget Name
                </Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. GPU Temp Monitor"
                  className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-white/20 font-inter text-sm"
                  data-ocid="add_widget.input"
                />
              </div>
              <div>
                <Label className="font-grotesk text-[10px] tracking-widest text-white/50 uppercase">
                  Type
                </Label>
                <Select
                  value={form.type}
                  onValueChange={(v) =>
                    setForm({ ...form, type: v as WidgetType })
                  }
                >
                  <SelectTrigger
                    className="mt-1 bg-white/5 border-white/10 text-white font-inter text-sm"
                    data-ocid="add_widget.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0f1116] border-white/10 text-white">
                    {(
                      [
                        "CPU",
                        "Network",
                        "Pulse",
                        "Memory",
                        "Custom",
                      ] as WidgetType[]
                    ).map((t) => (
                      <SelectItem key={t} value={t} className="font-inter">
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-10 rounded-lg font-grotesk text-xs font-semibold tracking-widest transition-all active:brightness-150"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.6)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
                data-ocid="add_widget.cancel_button"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={onAdd}
                className="flex-1 h-10 font-grotesk text-xs font-bold tracking-widest transition-all active:brightness-150 hover:brightness-110 btn-angular"
                style={{
                  background: "#ffc563",
                  color: "#050608",
                  boxShadow: "0 0 16px rgba(255,197,99,0.3)",
                }}
                data-ocid="add_widget.submit_button"
              >
                ADD
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Dashboard View ───────────────────────────────────────────────────────────
function DashboardView({
  chartValues,
  chartAnimated,
  isCalibrating,
  onCalibrate,
  onRefresh,
  widgets,
}: {
  chartValues: number[];
  chartAnimated: boolean;
  isCalibrating: boolean;
  onCalibrate: () => void;
  onRefresh: () => void;
  widgets: Widget[];
}) {
  return (
    <div className="space-y-4">
      {/* Character Hub */}
      <div
        className="relative flex flex-col items-center"
        style={{ height: "340px" }}
      >
        <HudRings />

        {/* Character image */}
        <div className="relative z-10 flex-1 flex items-center justify-center animate-float">
          <img
            src="/assets/generated/ai-character-transparent.dim_400x600.png"
            alt="AURA AI Assistant"
            className="h-72 object-contain transition-transform duration-500 hover:scale-105 cursor-pointer drop-shadow-[0_0_30px_rgba(255,197,99,0.3)]"
          />
        </div>

        {/* Neural Sync chip - top right */}
        <div
          className="absolute glass-card rounded-xl px-3 py-2 z-20"
          style={{ top: "20px", right: "10px" }}
        >
          <div className="font-grotesk text-[9px] tracking-widest text-white/40">
            NEURAL SYNC
          </div>
          <div
            className="font-grotesk font-bold text-base text-glow-amber"
            style={{ color: "#ffc563" }}
          >
            98.4%
          </div>
          <div className="flex items-center gap-1 mt-1">
            <div
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: "#4ade80" }}
            />
            <span className="font-inter text-[9px] text-white/30">ACTIVE</span>
          </div>
        </div>

        {/* CPU Load chip - bottom left */}
        <div
          className="absolute glass-card rounded-xl px-3 py-2 z-20"
          style={{ bottom: "10px", left: "10px" }}
        >
          <div className="font-grotesk text-[9px] tracking-widest text-white/40">
            CPU LOAD
          </div>
          <div className="flex gap-[3px] mt-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className="w-4 h-2 rounded-sm"
                style={{
                  background: s <= 4 ? "#ffc563" : "rgba(255,197,99,0.15)",
                  boxShadow: s <= 4 ? "0 0 4px rgba(255,197,99,0.4)" : "none",
                }}
              />
            ))}
          </div>
          <div className="font-inter text-[9px] text-white/40 mt-1">80%</div>
        </div>

        {/* Core Freq chip - bottom right */}
        <div
          className="absolute glass-card rounded-xl px-3 py-2 z-20"
          style={{ bottom: "10px", right: "10px" }}
        >
          <div className="font-grotesk text-[9px] tracking-widest text-white/40">
            CORE FREQ
          </div>
          <div
            className="font-grotesk font-bold text-sm"
            style={{ color: "#ffc563" }}
          >
            4.2 GHZ
          </div>
        </div>

        {/* Title under character */}
        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center z-20">
          <div
            className="font-grotesk font-bold text-3xl tracking-[0.3em] text-white/90"
            style={{ letterSpacing: "0.4em" }}
          >
            AURA
          </div>
          <div className="font-inter text-[10px] text-white/30 tracking-widest mt-0.5">
            AURA AI | SYSTEM OPERATIONAL | CORE ONLINE
          </div>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Core Integrity — col-span-2 */}
        <div
          className="col-span-2 glass-card rounded-2xl p-4"
          data-ocid="core_integrity.card"
        >
          <div className="flex items-center gap-4">
            <IntegrityRing value={82} />
            <div className="flex-1">
              <div className="font-grotesk font-bold text-xs tracking-widest text-white/70 mb-3">
                CORE INTEGRITY
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="glass-card rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                  <div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      background: "#4ade80",
                      boxShadow: "0 0 6px #4ade80",
                    }}
                  />
                  <span className="font-grotesk text-[10px] tracking-widest text-white/60">
                    FIREWALL: ACTIVE
                  </span>
                </div>
                <div className="glass-card rounded-lg px-3 py-1.5">
                  <span className="font-grotesk text-[10px] tracking-widest text-white/60">
                    UPTIME: 847h
                  </span>
                </div>
                <div className="glass-card rounded-lg px-3 py-1.5">
                  <span className="font-grotesk text-[10px] tracking-widest text-white/60">
                    THREATS: 0
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Link Status */}
        <div
          className="glass-card rounded-2xl p-4 flex flex-col items-center justify-center gap-2"
          data-ocid="link_status.card"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 14c3.3-4.5 7.7-7 12-7s8.7 2.5 12 7"
              stroke="#ffc563"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
              style={{ filter: "drop-shadow(0 0 6px rgba(255,197,99,0.6))" }}
            />
            <path
              d="M6 17.5c2-2.8 4.8-4.5 8-4.5s6 1.7 8 4.5"
              stroke="#ffc563"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
            <circle
              cx="14"
              cy="22"
              r="2"
              fill="#ffc563"
              style={{ filter: "drop-shadow(0 0 6px rgba(255,197,99,0.8))" }}
            />
          </svg>
          <div className="font-grotesk text-[9px] tracking-widest text-white/40">
            LINK STATUS
          </div>
          <div
            className="font-grotesk font-bold text-sm text-glow-amber"
            style={{ color: "#ffc563" }}
          >
            OPTIMAL
          </div>
        </div>

        {/* Pulse Sync */}
        <div
          className="glass-card rounded-2xl p-4 flex flex-col items-center justify-center gap-2"
          data-ocid="pulse_sync.card"
        >
          <svg
            width="32"
            height="20"
            viewBox="0 0 32 20"
            fill="none"
            aria-hidden="true"
          >
            <polyline
              points="0,10 5,10 8,3 11,17 14,7 17,13 20,10 32,10"
              stroke="#ff734d"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: "drop-shadow(0 0 6px rgba(255,115,77,0.7))" }}
            />
          </svg>
          <div className="font-grotesk text-[9px] tracking-widest text-white/40">
            PULSE SYNC
          </div>
          <div
            className="font-grotesk font-bold text-sm text-glow-orange"
            style={{ color: "#ff734d" }}
          >
            72 BPM
          </div>
        </div>

        {/* Neural Trajectory Chart — col-span-2 */}
        <div
          className="col-span-2 glass-card rounded-2xl p-4"
          data-ocid="neural_chart.card"
        >
          <div className="font-grotesk font-bold text-[10px] tracking-widest text-white/50 mb-3">
            NEURAL TRAJECTORY MAPPING
          </div>
          <BarChart values={chartValues} animate={chartAnimated} />
        </div>

        {/* Quick Actions — col-span-2 */}
        <div
          className="col-span-2 glass-card rounded-2xl p-4"
          data-ocid="quick_actions.card"
        >
          <div className="font-grotesk text-[10px] tracking-widest text-white/40 mb-3">
            QUICK ACTIONS
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCalibrate}
              disabled={isCalibrating}
              className="flex-1 h-10 font-grotesk text-xs font-bold tracking-widest transition-all active:brightness-150 hover:brightness-110 disabled:opacity-70 btn-angular flex items-center justify-center gap-2"
              style={{
                background: isCalibrating ? "rgba(255,197,99,0.3)" : "#ffc563",
                color: "#050608",
                boxShadow: isCalibrating
                  ? "none"
                  : "0 0 16px rgba(255,197,99,0.3)",
              }}
              data-ocid="calibrate.primary_button"
            >
              {isCalibrating ? (
                <>
                  <div className="w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                  CALIBRATING...
                </>
              ) : (
                "CALIBRATE SYSTEM"
              )}
            </button>
            <button
              type="button"
              onClick={onRefresh}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all active:brightness-150 hover:brightness-125"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#ffc563",
              }}
              data-ocid="refresh.secondary_button"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8c0-3.314 2.686-6 6-6a5.986 5.986 0 014.243 1.757L14 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M14 2v3h-3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 8c0 3.314-2.686 6-6 6a5.986 5.986 0 01-4.243-1.757L2 11"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M2 14v-3h3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Extra user-added widgets */}
        {widgets.map((w, i) => (
          <div
            key={w.id}
            className="glass-card rounded-2xl p-4"
            data-ocid={`widget.item.${i + 1}`}
          >
            <div className="font-grotesk text-[9px] tracking-widest text-white/40">
              {w.type}
            </div>
            <div className="font-grotesk font-bold text-sm mt-1 text-white/80">
              {w.name}
            </div>
            <div
              className="mt-2 h-1 rounded-full"
              style={{ background: "rgba(255,197,99,0.15)" }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.floor(Math.random() * 60) + 30}%`,
                  background: "#ffc563",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Voice View ───────────────────────────────────────────────────────────────
function VoiceView() {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-[60vh] gap-6"
      data-ocid="voice.section"
    >
      <div className="relative">
        <div
          className="w-32 h-32 rounded-full animate-pulse"
          style={{
            background:
              "radial-gradient(circle, rgba(255,197,99,0.3) 0%, rgba(255,197,99,0.05) 60%, transparent 100%)",
            boxShadow:
              "0 0 60px rgba(255,197,99,0.3), 0 0 120px rgba(255,197,99,0.1)",
          }}
        />
        <div
          className="absolute inset-6 rounded-full animate-pulse"
          style={{
            background:
              "radial-gradient(circle, rgba(255,197,99,0.5) 0%, rgba(255,197,99,0.1) 100%)",
            animationDelay: "0.3s",
          }}
        />
        <div
          className="absolute inset-11 rounded-full flex items-center justify-center"
          style={{
            background: "#ffc563",
            boxShadow: "0 0 20px rgba(255,197,99,0.8)",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <rect x="7" y="2" width="6" height="11" rx="3" fill="#050608" />
            <path
              d="M3 10c0 3.866 3.134 7 7 7s7-3.134 7-7"
              stroke="#050608"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <line
              x1="10"
              y1="17"
              x2="10"
              y2="19"
              stroke="#050608"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <div className="text-center">
        <h2 className="font-grotesk font-bold text-xl tracking-widest text-white/90">
          VOICE INTERFACE ACTIVE
        </h2>
        <p className="font-inter text-sm text-white/30 mt-2 tracking-wider">
          TAP TO SPEAK
        </p>
      </div>

      {/* Audio waveform bars */}
      <div className="flex items-center gap-2 h-12">
        {[0, 0.2, 0.4, 0.1, 0.3, 0.5, 0.15, 0.35].map((delay, i) => (
          <div
            key={String(delay)}
            className="w-1.5 rounded-full animate-wave-bar"
            style={{
              height: "100%",
              background: i % 2 === 0 ? "#ffc563" : "#ff734d",
              animationDelay: `${delay}s`,
              boxShadow:
                i % 2 === 0
                  ? "0 0 6px rgba(255,197,99,0.5)"
                  : "0 0 6px rgba(255,115,77,0.5)",
            }}
          />
        ))}
      </div>

      <div className="glass-card rounded-2xl px-6 py-3">
        <span className="font-inter text-xs text-white/40 tracking-wider">
          VOICE RECOGNITION: STANDBY
        </span>
      </div>
    </div>
  );
}

// ─── Settings View ────────────────────────────────────────────────────────────
function SettingsView() {
  const [hudOverlay, setHudOverlay] = useState(true);
  const [neuralSync, setNeuralSync] = useState(true);
  const [autoCalibrate, setAutoCalibrate] = useState(false);
  const [contrast, setContrast] = useState(true);
  const [brightness, setBrightness] = useState([75]);

  return (
    <div className="space-y-4" data-ocid="settings.section">
      {/* System */}
      <div
        className="glass-card rounded-2xl p-4"
        data-ocid="settings.system.card"
      >
        <div className="font-grotesk font-bold text-[10px] tracking-widest text-white/40 mb-4">
          SYSTEM
        </div>
        <div className="space-y-4">
          {(
            [
              {
                label: "HUD Overlay",
                desc: "Show tactical overlay elements",
                val: hudOverlay,
                set: setHudOverlay,
                ocid: "hud_overlay.switch",
              },
              {
                label: "Neural Sync",
                desc: "Real-time neural feed sync",
                val: neuralSync,
                set: setNeuralSync,
                ocid: "neural_sync.switch",
              },
              {
                label: "Auto Calibrate",
                desc: "Automatic system calibration",
                val: autoCalibrate,
                set: setAutoCalibrate,
                ocid: "auto_calibrate.switch",
              },
            ] as const
          ).map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <div>
                <div className="font-inter text-sm text-white/80">
                  {item.label}
                </div>
                <div className="font-inter text-[11px] text-white/30">
                  {item.desc}
                </div>
              </div>
              <Switch
                checked={item.val}
                onCheckedChange={item.set}
                data-ocid={item.ocid}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Display */}
      <div
        className="glass-card rounded-2xl p-4"
        data-ocid="settings.display.card"
      >
        <div className="font-grotesk font-bold text-[10px] tracking-widest text-white/40 mb-4">
          DISPLAY
        </div>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <Label className="font-inter text-sm text-white/80">
                Brightness
              </Label>
              <span className="font-inter text-sm" style={{ color: "#ffc563" }}>
                {brightness[0]}%
              </span>
            </div>
            <Slider
              value={brightness}
              onValueChange={setBrightness}
              max={100}
              step={1}
              className="w-full"
              data-ocid="brightness.select"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-inter text-sm text-white/80">
                Contrast Boost
              </div>
              <div className="font-inter text-[11px] text-white/30">
                Enhance card visibility
              </div>
            </div>
            <Switch
              checked={contrast}
              onCheckedChange={setContrast}
              data-ocid="contrast.switch"
            />
          </div>
        </div>
      </div>

      {/* Security */}
      <div
        className="glass-card rounded-2xl p-4"
        data-ocid="settings.security.card"
      >
        <div className="font-grotesk font-bold text-[10px] tracking-widest text-white/40 mb-4">
          SECURITY
        </div>
        <div className="space-y-3">
          <button
            type="button"
            className="w-full h-10 rounded-xl font-grotesk text-xs font-semibold tracking-widest transition-all active:brightness-150 hover:brightness-110"
            style={{
              background: "rgba(255,197,99,0.1)",
              border: "1px solid rgba(255,197,99,0.2)",
              color: "#ffc563",
            }}
            data-ocid="change_credentials.button"
          >
            CHANGE CREDENTIALS
          </button>
          <button
            type="button"
            className="w-full h-10 rounded-xl font-grotesk text-xs font-semibold tracking-widest transition-all active:brightness-150 hover:brightness-110"
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.2)",
              color: "#f87171",
            }}
            data-ocid="wipe_data.delete_button"
          >
            WIPE DATA
          </button>
        </div>
      </div>

      {/* About */}
      <div
        className="glass-card rounded-2xl p-4"
        data-ocid="settings.about.card"
      >
        <div className="font-grotesk font-bold text-[10px] tracking-widest text-white/40 mb-4">
          ABOUT
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="font-inter text-sm text-white/50">Version</span>
            <span className="font-grotesk text-sm" style={{ color: "#ffc563" }}>
              v1.0.0
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-inter text-sm text-white/50">Status</span>
            <span className="font-grotesk text-sm" style={{ color: "#4ade80" }}>
              SYS_ACTIVE
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-inter text-sm text-white/50">Build</span>
            <span className="font-inter text-sm text-white/40">2026.03.19</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  return (
    <footer className="text-center py-3 mt-4">
      <p className="font-inter text-[9px] text-white/20 tracking-wider">
        UTC {new Date().toISOString().split("T")[0]} | LITE MOTION HUD | SYSTEM
        ENCRYPTED
      </p>
      <p className="font-inter text-[9px] text-white/15 mt-1">
        © {year}. Built with ❤ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-white/30 hover:text-white/50 transition-colors"
        >
          caffeine.ai
        </a>
      </p>
    </footer>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [chartValues, setChartValues] = useState<number[]>(randomValues);
  const [chartAnimated, setChartAnimated] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalForm, setModalForm] = useState<ModalForm>({
    name: "",
    type: "CPU",
  });
  const [widgets, setWidgets] = useState<Widget[]>([]);

  // Animate chart bars on mount
  useEffect(() => {
    const t = setTimeout(() => setChartAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  const handleCalibrate = useCallback(() => {
    setIsCalibrating(true);
    setTimeout(() => setIsCalibrating(false), 2000);
  }, []);

  const handleRefresh = useCallback(() => {
    setChartAnimated(false);
    setTimeout(() => {
      setChartValues(randomValues());
      setChartAnimated(true);
    }, 50);
  }, []);

  const handleAddWidget = useCallback(() => {
    if (!modalForm.name.trim()) return;
    setWidgets((prev) => [
      ...prev,
      { id: Date.now(), name: modalForm.name, type: modalForm.type },
    ]);
    setModalForm({ name: "", type: "CPU" });
    setShowModal(false);
  }, [modalForm]);

  const viewLabels: Record<Tab, string> = {
    dashboard: "DASHBOARD",
    voice: "VOICE INTERFACE",
    settings: "SYSTEM SETTINGS",
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar />

      {/* Main scrollable content */}
      <main
        className="flex-1 overflow-y-auto"
        style={{ paddingTop: "56px", paddingBottom: "64px" }}
      >
        <div className="max-w-lg mx-auto px-4 py-4">
          {/* View label */}
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-1 h-4 rounded-full"
              style={{
                background: "#ffc563",
                boxShadow: "0 0 8px rgba(255,197,99,0.8)",
              }}
            />
            <span className="font-grotesk font-bold text-xs tracking-widest text-white/50">
              {viewLabels[activeTab]}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {activeTab === "dashboard" && (
                <DashboardView
                  chartValues={chartValues}
                  chartAnimated={chartAnimated}
                  isCalibrating={isCalibrating}
                  onCalibrate={handleCalibrate}
                  onRefresh={handleRefresh}
                  widgets={widgets}
                />
              )}
              {activeTab === "voice" && <VoiceView />}
              {activeTab === "settings" && <SettingsView />}
            </motion.div>
          </AnimatePresence>

          <Footer />
        </div>
      </main>

      <BottomNav active={activeTab} setActive={setActiveTab} />
      <FAB onClick={() => setShowModal(true)} />

      <AddWidgetModal
        open={showModal}
        onClose={() => setShowModal(false)}
        form={modalForm}
        setForm={setModalForm}
        onAdd={handleAddWidget}
      />
    </div>
  );
}
