// Jade Planimeter - Level Definitions (5 Levels with Valid Solutions & Hints)
// Level 1: 2 required nodes, no stones, full light, clear hints.
const LEVELS = [
  {
    id: 1,
    name: "Survey Courtyard",
    targetArea: 12,
    spotlightDefault: false,
    hint: "Hint: Drag or use Arrows to trace a 4×3 rectangle around both gold nodes, close it, then press ENTER.",
    requiredNodes: [
      { col: 7, row: 4 },
      { col: 9, row: 5 }
    ],
    counterweights: [],
    // Valid closed rectangle: 4 x 3 = 12 cells, strictly encloses (7,4) and (9,5)
    solution: [
      { col: 6, row: 3 },
      { col: 10, row: 3 },
      { col: 10, row: 6 },
      { col: 6, row: 6 },
      { col: 6, row: 3 }
    ]
  },
  {
    id: 2,
    name: "Jade Basin",
    targetArea: 12,
    targetAreas: [12, 16],
    timeLimit: 100,
    spotlightDefault: true,
    hint: "Hint: Complete Target 1 (12 cells), then Target 2 (16 cells) — watch the slow stone!",
    requiredNodes: [
      { col: 6, row: 3 },
      { col: 7, row: 4 },
      { col: 8, row: 5 }
    ],
    counterweights: [
      { col: 3, row: 4.0, dirCol: 0, dirRow: 1, range: 2.0, speed: 0.75, radius: 14 }
    ],
    // Valid closed rectangle for final target: 4 x 4 = 16 cells, encloses (6,3), (7,4), (8,5)
    solution: [
      { col: 5, row: 2 },
      { col: 9, row: 2 },
      { col: 9, row: 6 },
      { col: 5, row: 6 },
      { col: 5, row: 2 }
    ]
  },
  {
    id: 3,
    name: "Canal Bend",
    targetArea: 20,
    spotlightDefault: true,
    hint: "Hint: Rotating spotlight active & 2 warning stones — trace 20 cells around all 3 gold nodes!",
    requiredNodes: [
      { col: 5, row: 3 },
      { col: 7, row: 4 },
      { col: 8, row: 5 }
    ],
    counterweights: [
      { col: 2.0, row: 4.5, dirCol: 0, dirRow: 1, range: 2.2, speed: 1.25, radius: 14, warnsBeforeCrack: true },
      { col: 12.0, row: 4.5, dirCol: 0, dirRow: 1, range: 2.2, speed: 1.35, radius: 14, warnsBeforeCrack: true }
    ],
    // Valid closed rectangle: 5 x 4 = 20 cells, strictly encloses (5,3), (7,4), (8,5)
    solution: [
      { col: 4, row: 2 },
      { col: 9, row: 2 },
      { col: 9, row: 6 },
      { col: 4, row: 6 },
      { col: 4, row: 2 }
    ]
  },
  {
    id: 4,
    name: "Terrace Parcel",
    targetArea: 24,
    spotlightDefault: true,
    hint: "Hint: Avoid blocked tiles & 3 warning stones — trace 24 cells around all 4 gold nodes!",
    requiredNodes: [
      { col: 5, row: 3 },
      { col: 7, row: 3 },
      { col: 7, row: 5 },
      { col: 9, row: 4 }
    ],
    blockedTiles: [
      { col: 1, row: 2 },
      { col: 2, row: 2 },
      { col: 11, row: 2 },
      { col: 12, row: 2 },
      { col: 11, row: 6 },
      { col: 12, row: 6 }
    ],
    counterweights: [
      { col: 7.0, row: 1.0, dirCol: 1, dirRow: 0, range: 2.5, speed: 1.5, radius: 14, warnsBeforeCrack: true },
      { col: 13.5, row: 4.5, dirCol: 0, dirRow: 1, range: 2.5, speed: 1.6, radius: 14, warnsBeforeCrack: true },
      { col: 1.5, row: 5.5, dirCol: 0, dirRow: 1, range: 2.0, speed: 1.4, radius: 14, warnsBeforeCrack: true }
    ],
    // Valid closed rectangle: 6 x 4 = 24 cells, strictly encloses (5,3), (7,3), (7,5), (9,4)
    solution: [
      { col: 4, row: 2 },
      { col: 10, row: 2 },
      { col: 10, row: 6 },
      { col: 4, row: 6 },
      { col: 4, row: 2 }
    ]
  },
  {
    id: 5,
    name: "Grand Enclosure",
    targetArea: 20,
    targetAreas: [20, 24, 30],
    timeLimit: 150,
    spotlightDefault: true,
    spotlightSpread: 0.22,
    hint: "Hint: Narrow spotlight, 3 targets (20 → 24 → 30 cells), 5 nodes, 150s!",
    requiredNodes: [
      { col: 5, row: 3 },
      { col: 7, row: 3 },
      { col: 7, row: 4 },
      { col: 8, row: 5 },
      { col: 6, row: 5 }
    ],
    counterweights: [
      { col: 2.0, row: 4.5, dirCol: 0, dirRow: 1, range: 2.8, speed: 1.8, radius: 14, warnsBeforeCrack: true },
      { col: 7.0, row: 1.0, dirCol: 1, dirRow: 0, range: 2.8, speed: 1.9, radius: 14, warnsBeforeCrack: true },
      { col: 13.5, row: 4.5, dirCol: 0, dirRow: 1, range: 2.6, speed: 2.0, radius: 14, warnsBeforeCrack: true }
    ],
    // Valid closed rectangle for final target: 6 x 5 = 30 cells, strictly encloses all 5 nodes
    solution: [
      { col: 4, row: 2 },
      { col: 10, row: 2 },
      { col: 10, row: 7 },
      { col: 4, row: 7 },
      { col: 4, row: 2 }
    ]
  }
];
