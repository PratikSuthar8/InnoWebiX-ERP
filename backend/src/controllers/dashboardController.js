import { getDashboardStats } from "../modules/dashboard/dashboard.service.js";

export const getDashboardStatsController = async (req, res, next) => {
  try {
    const data = await getDashboardStats(req.tenantId);
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};
