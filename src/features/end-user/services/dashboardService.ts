
import http from "../../auth/services/http";
import type { DashboardResponse } from "../types/dashboardTypes";

// Fetch dashboard information for the logged-in user
export const getEndUserDashboard = async (
  userId: string
): Promise<DashboardResponse> => {
  const response = await http.get<DashboardResponse>(
    `/Dashboard/end-user/${userId}`
  );

  return response.data;
};