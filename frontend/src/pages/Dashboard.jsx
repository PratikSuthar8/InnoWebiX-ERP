import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Layout from "../components/Layout";
import { Package, TrendingUp, DollarSign } from "lucide-react";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { StatsCardSkeleton } from "../components/ui/skeletons/StatsCardSkeleton";
import { ChartSkeleton } from "../components/ui/skeletons/ChartSkeleton";
import { RecentSalesSkeleton } from "../components/ui/skeletons/RecentSalesSkeleton";
import {
	AreaChart,
	Area,
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Legend,
} from "recharts";

function Dashboard() {
	const [stats, setStats] = useState({
		totalItems: 0,
		totalStock: 0,
		totalSales: 0,
		totalPurchases: 0,
		recentSales: [],
		monthlySales: [],
		monthlyPurchases: [],
	});
	const [loading, setLoading] = useState(true);
	const { user } = useAuth();

	useEffect(() => {
		fetchDashboard();
	}, []);

	const fetchDashboard = async () => {
		try {
			const response = await api.get("/dashboard");
			setStats(response.data.data);
		} catch (error) {
			console.error("Failed to fetch dashboard:", error);
		} finally {
			setLoading(false);
		}
	};

	if (loading) {
		return (
			<Layout>
				<div className="max-w-7xl mx-auto">
					{/* Header Skeleton */}
					<div className="mb-8">
						<div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-2 animate-pulse" />
						<div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64 animate-pulse" />
					</div>

					{/* Stats Cards Skeletons */}
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
						{[1, 2, 3, 4].map((i) => (
							<StatsCardSkeleton key={i} />
						))}
					</div>

					{/* Charts Skeletons */}
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
						<ChartSkeleton />
						<ChartSkeleton />
					</div>

					{/* Recent Sales Skeleton */}
					<RecentSalesSkeleton />
				</div>
			</Layout>
		);
	}

	const cards = [
		{
			title: "Total Items",
			value: stats.totalItems,
			icon: Package,
			color: "from-indigo-500 to-purple-500",
			suffix: "",
		},
		{
			title: "Current Stock",
			value: stats.totalStock,
			icon: Package,
			color: "from-emerald-500 to-teal-500",
			suffix: " units",
		},
		{
			title: "Total Sales",
			value: `₹${stats.totalSales.toLocaleString("en-IN")}`,
			icon: DollarSign,
			color: "from-rose-500 to-pink-500",
			suffix: "",
		},
		{
			title: "Total Purchases",
			value: `₹${stats.totalPurchases.toLocaleString("en-IN")}`,
			icon: TrendingUp,
			color: "from-amber-500 to-orange-500",
			suffix: "",
		},
	];

	const salesData = stats.monthlySales || [];
	const purchasesData = stats.monthlyPurchases || [];

	return (
		<Layout>
			<div className="max-w-7xl mx-auto">
				{/* Header */}
				<div className="mb-8">
					<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
						Dashboard
					</h1>
					<p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
						Welcome back, {user?.name || "Admin"}!
					</p>
				</div>

				{/* Stats Cards */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
					{cards.map((card, i) => {
						const Icon = card.icon;
						return (
							<motion.div
								key={i}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: i * 0.1 }}
								whileHover={{ y: -4 }}
								className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
							>
								<div
									className={`p-2 rounded-lg bg-gradient-to-br ${card.color} bg-opacity-10 w-fit mb-3`}
								>
									<Icon size={18} className="text-white" />
								</div>
								<p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
									{card.title}
								</p>
								<p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
									{card.value}
								</p>
							</motion.div>
						);
					})}
				</div>

				{/* Charts Section */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
					{/* Sales Trend Chart */}
					<Card>
						<CardHeader>
							<CardTitle>Sales Trend</CardTitle>
							<p className="text-xs text-gray-500">
								Monthly sales performance
							</p>
						</CardHeader>
						<CardContent>
							{salesData.length > 0 ? (
								<ResponsiveContainer width="100%" height={300}>
									<AreaChart data={salesData}>
										<defs>
											<linearGradient
												id="salesGradient"
												x1="0"
												y1="0"
												x2="0"
												y2="1"
											>
												<stop
													offset="5%"
													stopColor="#6366f1"
													stopOpacity={0.8}
												/>
												<stop
													offset="95%"
													stopColor="#6366f1"
													stopOpacity={0}
												/>
											</linearGradient>
										</defs>
										<CartesianGrid
											strokeDasharray="3 3"
											stroke="#e5e7eb"
										/>
										<XAxis
											dataKey="month"
											stroke="#6b7280"
											fontSize={12}
										/>
										<YAxis stroke="#6b7280" fontSize={12} />
										<Tooltip
											contentStyle={{
												backgroundColor: "#fff",
												border: "1px solid #e5e7eb",
												borderRadius: "8px",
												fontSize: "12px",
											}}
											formatter={(value) => [
												`₹${value.toLocaleString("en-IN")}`,
												"Sales",
											]}
										/>
										<Legend />
										<Area
											type="monotone"
											dataKey="value"
											stroke="#6366f1"
											fillOpacity={1}
											fill="url(#salesGradient)"
											name="Sales (₹)"
										/>
									</AreaChart>
								</ResponsiveContainer>
							) : (
								<div className="flex items-center justify-center h-[300px] text-gray-500">
									No sales data available
								</div>
							)}
						</CardContent>
					</Card>

					{/* Purchase Trend Chart */}
					<Card>
						<CardHeader>
							<CardTitle>Purchase Trend</CardTitle>
							<p className="text-xs text-gray-500">
								Monthly purchase performance
							</p>
						</CardHeader>
						<CardContent>
							{purchasesData.length > 0 ? (
								<ResponsiveContainer width="100%" height={300}>
									<BarChart data={purchasesData}>
										<CartesianGrid
											strokeDasharray="3 3"
											stroke="#e5e7eb"
										/>
										<XAxis
											dataKey="month"
											stroke="#6b7280"
											fontSize={12}
										/>
										<YAxis stroke="#6b7280" fontSize={12} />
										<Tooltip
											contentStyle={{
												backgroundColor: "#fff",
												border: "1px solid #e5e7eb",
												borderRadius: "8px",
												fontSize: "12px",
											}}
											formatter={(value) => [
												`₹${value.toLocaleString("en-IN")}`,
												"Purchases",
											]}
										/>
										<Legend />
										<Bar
											dataKey="value"
											fill="#10b981"
											radius={[8, 8, 0, 0]}
											name="Purchases (₹)"
										/>
									</BarChart>
								</ResponsiveContainer>
							) : (
								<div className="flex items-center justify-center h-[300px] text-gray-500">
									No purchase data available
								</div>
							)}
						</CardContent>
					</Card>
				</div>

				{/* Recent Sales and Quick Actions */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<Card>
						<CardHeader>
							<CardTitle>Recent Sales</CardTitle>
						</CardHeader>
						<CardContent>
							{stats.recentSales.length === 0 ? (
								<p className="text-center text-gray-500 py-8">
									No sales yet
								</p>
							) : (
								<div className="space-y-3">
									{stats.recentSales.map((sale) => (
										<div
											key={sale._id}
											className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
										>
											<div>
												<p className="text-sm font-medium text-gray-900 dark:text-white">
													{sale.customerName}
												</p>
												<p className="text-xs text-gray-500">
													{sale.orderNumber}
												</p>
											</div>
											<div className="text-right">
												<p className="text-sm font-semibold text-gray-900 dark:text-white">
													₹
													{sale.total?.toLocaleString(
														"en-IN",
													)}
												</p>
												<p className="text-xs text-gray-500">
													{new Date(
														sale.createdAt,
													).toLocaleDateString()}
												</p>
											</div>
										</div>
									))}
								</div>
							)}
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Quick Actions</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<Button
								variant="outline"
								className="w-full justify-start"
								onClick={() =>
									(window.location.href = "/inventory")
								}
							>
								+ Add New Product
							</Button>
							<Button
								variant="outline"
								className="w-full justify-start"
								onClick={() =>
									(window.location.href = "/sales")
								}
							>
								+ Create Sales Order
							</Button>
							<Button
								variant="outline"
								className="w-full justify-start"
								onClick={() =>
									(window.location.href = "/suppliers")
								}
							>
								+ Add Supplier
							</Button>
						</CardContent>
					</Card>
				</div>
			</div>
		</Layout>
	);
}
export default Dashboard;
