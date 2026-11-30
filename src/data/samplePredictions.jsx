export const predictions = [
  { clientId: 101, churnProbability: 0.91, riskLevel: "HIGH", predictedAt: "2026-11-20" },
  { clientId: 102, churnProbability: 0.84, riskLevel: "HIGH", predictedAt: "2026-11-20" },
  { clientId: 103, churnProbability: 0.77, riskLevel: "HIGH", predictedAt: "2026-11-20" },
  { clientId: 104, churnProbability: 0.63, riskLevel: "MEDIUM", predictedAt: "2026-11-21" },
  { clientId: 105, churnProbability: 0.55, riskLevel: "MEDIUM", predictedAt: "2026-11-21" },
  { clientId: 106, churnProbability: 0.48, riskLevel: "MEDIUM", predictedAt: "2026-11-21" },
  { clientId: 107, churnProbability: 0.41, riskLevel: "MEDIUM", predictedAt: "2026-11-21" },
  { clientId: 108, churnProbability: 0.27, riskLevel: "LOW", predictedAt: "2026-11-22" },
  { clientId: 109, churnProbability: 0.19, riskLevel: "LOW", predictedAt: "2026-11-22" },
  { clientId: 110, churnProbability: 0.14, riskLevel: "LOW", predictedAt: "2026-11-22" },
  { clientId: 111, churnProbability: 0.09, riskLevel: "LOW", predictedAt: "2026-11-22" },
  { clientId: 112, churnProbability: 0.05, riskLevel: "LOW", predictedAt: "2026-11-22" },
];

export const monthlyChurn = [
  { month: "Jun", rate: 12.4 },
  { month: "Jul", rate: 13.1 },
  { month: "Aug", rate: 12.8 },
  { month: "Sep", rate: 15.6 },
  { month: "Oct", rate: 17.2 },
  { month: "Nov", rate: 18.9 },
];

export const topDrivers = [
  { feature: "Balance drop (3 months)", impact: 0.31 },
  { feature: "Fewer transactions", impact: 0.24 },
  { feature: "Days since last activity", impact: 0.19 },
  { feature: "Account age", impact: 0.12 },
  { feature: "Statement frequency", impact: 0.07 },
];

export const riskColors = {
  HIGH: "#ef4444",
  MEDIUM: "#f59e0b",
  LOW: "#22c55e",
};

export const riskCounts = ["HIGH", "MEDIUM", "LOW"].map((level) => ({
  name: level,
  value: predictions.filter((p) => p.riskLevel === level).length,
}));