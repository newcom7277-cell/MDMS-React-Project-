import http from "../../auth/services/http";
import type {
  EnterpriseDashboard,
} from "../types/enterpriseDashboardTypes";

// Fetch enterprise dashboard data from backend
export const getEnterpriseDashboard =
  async (): Promise<EnterpriseDashboard> => {
    const response = await http.get<EnterpriseDashboard>(
      "/Dashboard/enterprise"
    );

    return response.data;
  };