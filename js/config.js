// Jade Planimeter - Global Configuration (Phase 2: Delta-Time Loop & States)
const CONFIG = {
  TITLE: "JADE PLANIMETER",
  SUBTITLE: "Precision 2D Area Tracing",
  PHASE_LABEL: "Phase 2 — States & Delta-Time Loop",
  WIDTH: 960,
  HEIGHT: 600,
  DT_CAP: 0.033,
  TOTAL_LEVELS: 5,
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
    overlayBg: "rgba(8, 18, 16, 0.78)"
  }
};
