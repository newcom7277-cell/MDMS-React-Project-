
export interface ConsumptionSeries {
  id: string;
  scope: string;
  scopeId: string;
  range: "month" | "week";

  labels: string[];

  // Current period daily consumption
  current: number[];

  // Previous period daily consumption
  previous: number[];

  totalConsumption: number;
  averageConsumption: number;
  maxUsage: number;
  minUsage: number;
}
