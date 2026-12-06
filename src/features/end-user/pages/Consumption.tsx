import { useEffect, useState } from "react";
import { useUser } from "../../../shared/context/UserContext";
import { getConsumptionSeries } from "../services/consumptionService";
import type { ConsumptionSeries } from "../types/consumptionTypes";
import ConsumptionChart from "../components/ConsumptionChart";

// End-User Consumption Page: fits on one desktop screen with 4 summary cards + dual-line chart
const Consumption = () => {
  const { user } = useUser();
  const [consumptionData, setConsumptionData] = useState<ConsumptionSeries[]>([]);
  const [selectedRange, setSelectedRange] = useState<"week" | "month">("month");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchConsumption = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const data = await getConsumptionSeries(user.id);
        setConsumptionData(data);
      } catch (err) {
        console.error("Failed to fetch consumption:", err);
        setError("Unable to load consumption data.");
      } finally {
        setLoading(false);
      }
    };

    fetchConsumption();
  }, [user?.id]);

  const selectedData = consumptionData.find((item) => item.range === selectedRange);

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500 dark:text-slate-400">
        Loading consumption data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-600 dark:text-red-400">
        {error}
      </div>
    );
  }

  if (!selectedData) {
    return (
      <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-4 text-sm text-slate-500 dark:text-slate-400">
        No consumption data available.
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Total Consumption",
      value: selectedData.totalConsumption,
      unit: "kWh",
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Daily Average",
      value: selectedData.averageConsumption,
      unit: "kWh",
      color: "text-violet-600 dark:text-violet-400",
    },
    {
      title: "Peak Usage",
      value: selectedData.maxUsage,
      unit: "kWh",
      color: "text-orange-600 dark:text-orange-400",
    },
    {
      title: "Lowest Usage",
      value: selectedData.minUsage,
      unit: "kWh",
      color: "text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="flex flex-col gap-3 lg:h-[calc(100vh-5.5rem)]">
      {/* Compact Header + Week/Month Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div>
          <h1 className="text-[22px] leading-tight font-bold text-slate-900 dark:text-slate-100">
            My Consumption
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track your electricity usage across periods
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shadow-sm">
          {(["week", "month"] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setSelectedRange(range)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                selectedRange === range
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Compact Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {card.title}
            </p>
            <p className={`text-[22px] leading-tight font-bold mt-1 ${card.color}`}>
              {card.value}{" "}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.unit}
              </span>
            </p>
          </div>
        ))}
      </div>

      {/* Consumption Trend Chart filling remaining viewport height */}
      <div className="lg:flex-1 lg:min-h-0">
        <ConsumptionChart data={selectedData} />
      </div>
    </div>
  );
};

export default Consumption;
