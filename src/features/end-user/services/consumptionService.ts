
import http from "../../auth/services/http";
import type { ConsumptionSeries } from "../types/consumptionTypes";

// Get weekly and monthly consumption data for a user
export const getConsumptionSeries = async (
  userId: string
): Promise<ConsumptionSeries[]> => {
  const response = await http.get<ConsumptionSeries[]>(
    "/ConsumptionSeries",
    {
      params: {
        scopeId: userId,
      },
    }
  );

  return response.data;
};
