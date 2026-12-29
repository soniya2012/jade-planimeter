// Jade Planimeter - Global Configuration (Phase 2: Delta-Time Loop & States)
const CONFIG = {
  TITLE: "JADE PLANIMETER",
  SUBTITLE: "Precision 2D Area Tracing",
  PHASE_LABEL: "Phase 18 — Glowing Jade Trace, Success Fill & Crack Particles",
  STORAGE_KEY: "jade_planimeter_progress",
  WIDTH: 960,
  HEIGHT: 600,
  DT_CAP: 0.033,
  MAX_ATTEMPTS: 3,
  LEVEL_TIME: 90,
  TOTAL_LEVELS: 5,
  GRID: {
    COLS: 16,
    ROWS: 9,
    CELL_SIZE: 52,
    OFFSET_X: 64,
    OFFSET_Y: 76
  },
  STATES: {
    MENU: "MENU",
    PLAYER: "PLAYER",
    PAUSED: "PAUSED",
    WIN: "WIN",
    LOSE: "LOSE"
  },
  COLORS: {
    bgTop: "#0e1f1b",
    bgBottom: "#081210",
    gridMinor: "rgba(62, 166, 132, 0.08)",
    gridMajor: "rgba(62, 166, 132, 0.16)",
    jadeLight: "#9be8cd",
    jadeMid: "#39b58d",
    jadeDark: "#1d6b53",
    goldAccent: "#d9c27a",
    textPrimary: "#e8faf3",
    textMuted: "#8cbcae",
    overlayBg: "rgba(8, 18, 16, 0.78)",
    terraceA: "#163028",
    terraceB: "#1b3a30",
    terraceBorder: "rgba(155, 232, 205, 0.16)",
    terraceBevel: "rgba(255, 255, 255, 0.04)",
    nodeOuter: "#39b58d",
    nodeInner: "#9be8cd",
    nodePin: "#d9c27a"
  }
};
