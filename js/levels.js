// Jade Planimeter - Level Definitions (5 Levels with Target Area & Required Nodes)
const LEVELS = [
  {
    id: 1,
    name: "Survey Courtyard",
    targetArea: 12,
    requiredNodes: [
      { col: 7, row: 4 },
      { col: 9, row: 5 }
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
    ]
  }
];
