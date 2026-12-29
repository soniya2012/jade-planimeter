// Jade Planimeter - Level Definitions (5 Levels with Target Area, Required Nodes & Counterweights)
const LEVELS = [
  {
    id: 1,
    name: "Survey Courtyard",
    targetArea: 12,
    requiredNodes: [
      { col: 7, row: 4 },
      { col: 9, row: 5 }
    ],
    counterweights: [
      { col: 4, row: 4.5, dirCol: 0, dirRow: 1, range: 2.2, speed: 1.4, radius: 14 }
    ]
  },
  {
    id: 2,
    name: "Jade Basin",
    targetArea: 16,
    requiredNodes: [
      { col: 6, row: 3 },
      { col: 8, row: 4 },
      { col: 10, row: 5 }
    ],
    counterweights: [
      { col: 4, row: 2.5, dirCol: 1, dirRow: 0, range: 2.0, speed: 1.6, radius: 14 },
      { col: 12, row: 6.0, dirCol: 0, dirRow: 1, range: 2.0, speed: 1.5, radius: 14 }
    ]
  },
  {
    id: 3,
    name: "Canal Bend",
    targetArea: 20,
    requiredNodes: [
      { col: 5, row: 3 },
      { col: 7, row: 6 },
      { col: 10, row: 4 }
    ],
    counterweights: [
      { col: 3, row: 5.0, dirCol: 0, dirRow: 1, range: 2.5, speed: 1.8, radius: 14 },
      { col: 11.5, row: 2.5, dirCol: 1, dirRow: 0, range: 2.2, speed: 1.7, radius: 14 }
    ]
  },
  {
    id: 4,
    name: "Terrace Parcel",
    targetArea: 24,
    requiredNodes: [
      { col: 4, row: 3 },
      { col: 8, row: 3 },
      { col: 8, row: 6 },
      { col: 11, row: 5 }
    ],
    counterweights: [
      { col: 6, row: 1.5, dirCol: 1, dirRow: 0, range: 2.6, speed: 1.9, radius: 14 },
      { col: 13, row: 4.5, dirCol: 0, dirRow: 1, range: 2.8, speed: 2.0, radius: 14 }
    ]
  },
  {
    id: 5,
    name: "Grand Enclosure",
    targetArea: 30,
    requiredNodes: [
      { col: 4, row: 2 },
      { col: 7, row: 5 },
      { col: 10, row: 3 },
      { col: 12, row: 6 }
    ],
    counterweights: [
      { col: 2.5, row: 4.5, dirCol: 0, dirRow: 1, range: 3.0, speed: 2.1, radius: 14 },
      { col: 8.5, row: 1.5, dirCol: 1, dirRow: 0, range: 3.0, speed: 2.0, radius: 14 },
      { col: 14, row: 5.0, dirCol: 0, dirRow: 1, range: 2.6, speed: 2.2, radius: 14 }
    ]
  }
];
