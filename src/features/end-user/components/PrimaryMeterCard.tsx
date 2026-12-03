interface PrimaryMeterCardProps {
  meter: {
    id: string;
    tariffCategory: string;
    lastReading: number;
    status: string;
  };
}

const PrimaryMeterCard = ({ meter }: PrimaryMeterCardProps) => {
  return (
    <div className="h-full rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-blue-100">
            Primary Meter
          </p>

          <h2 className="mt-1 text-lg font-semibold">
            {meter.id}
          </h2>
        </div>

        <div className="rounded-xl bg-white/20 p-3 text-2xl">
          ⚡
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm text-blue-100">
          Latest Reading
        </p>

        <h3 className="mt-1 text-3xl font-bold">
          {meter.lastReading.toLocaleString("en-IN")}
          <span className="ml-2 text-sm font-medium">
            kWh
          </span>
        </h3>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4">
        <div>
          <p className="text-xs text-blue-100">
            Tariff
          </p>

          <p className="mt-1 font-medium">
            {meter.tariffCategory}
          </p>
        </div>

        <span className="rounded-full bg-green-400/20 px-3 py-1 text-sm font-medium text-green-100">
          {meter.status}
        </span>
      </div>
    </div>
  );
};

export default PrimaryMeterCard;