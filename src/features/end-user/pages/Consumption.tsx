
import { useEffect, useState } from "react";

import { useUser } from "../../../shared/context/UserContext";

import { getConsumptionSeries } from "../services/consumptionService";
import type { ConsumptionSeries } from "../types/consumptionTypes";

import ConsumptionChart from "../components/ConsumptionChart";

const Consumption = () => {
  const { user } = useUser();

  const [consumptionData, setConsumptionData] = useState<
    ConsumptionSeries[]
  >([]);

  const [selectedRange, setSelectedRange] = useState<"week" | "month">(
    "month"
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch consumption data for the logged-in user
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

  // Select weekly or monthly data from the API response
  const selectedData = consumptionData.find(
    (item) => item.range === selectedRange
  );

  if (loading) {
    return (
      <div className="p-6 text-slate-500">
        Loading consumption data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-6 text-red-600">
        {error}
      </div>
    );
  }

  if (!selectedData) {
    return (
      <div className="rounded-xl bg-slate-50 p-6 text-slate-500">
        No consumption data available.
      </div>
    );
  }

  // Summary cards use values returned by the backend
  const summaryCards = [
    {
      title: "Total Consumption",
      value: selectedData.totalConsumption,
      unit: "kWh",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Daily Average",
      value: selectedData.averageConsumption,
      unit: "kWh",
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      title: "Peak Usage",
      value: selectedData.maxUsage,
      unit: "kWh",
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Lowest Usage",
      value: selectedData.minUsage,
      unit: "kWh",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Page heading and range selector */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My Consumption
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track your electricity usage
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            onClick={() => setSelectedRange("week")}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition ${
              selectedRange === "week"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Week
          </button>

          <button
            onClick={() => setSelectedRange("month")}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition ${
              selectedRange === "month"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Month
          </button>
        </div>
      </div>

      {/* Consumption summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div
              className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${card.bg}`}
            >
              <span className={`text-xl font-bold ${card.color}`}>
                ⚡
              </span>
            </div>

            <p className="text-sm text-slate-500">
              {card.title}
            </p>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-800">
                {card.value}
              </span>

              <span className="text-sm text-slate-500">
                {card.unit}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Current vs previous consumption chart */}
      <ConsumptionChart data={selectedData} />
    </div>
  );
};

export default Consumption;
