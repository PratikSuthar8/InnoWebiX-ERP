import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "../components/ui/Card";
import { Building2, Mail, Lock, Sun, Moon, Eye, EyeOff } from "lucide-react";
import { showSuccess, showError } from "../config/toast";

function Login() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const { login } = useAuth();
	const { theme, toggleTheme } = useTheme();
	const navigate = useNavigate();

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!email || !password) {
			showError("Please enter email and password");
			return;
		}
		setLoading(true);
		try {
			await login(email, password);
			showSuccess("Login successful! Welcome back.");
			navigate("/");
		} catch (err) {
			showError(err.response?.data?.message || "Invalid credentials");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 p-4">
			<button
				onClick={toggleTheme}
				className="fixed top-6 right-6 p-2 rounded-full bg-background shadow-md z-50"
			>
				{theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
			</button>

			<motion.div
				initial={{ opacity: 0, y: 30 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
				className="w-full max-w-md"
			>
				<div className="text-center mb-8">
					<motion.div
						initial={{ scale: 0 }}
						animate={{ scale: 1 }}
						transition={{ duration: 0.5, type: "spring" }}
						className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg mb-4"
					>
						<Building2 className="text-white" size={32} />
					</motion.div>
					<h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
						InnoWebiX
					</h1>
					<p className="text-muted-foreground mt-2">
						Enterprise ERP System
					</p>
				</div>

				<Card className="backdrop-blur-xl bg-background/80 border-border">
					<CardHeader>
						<CardTitle>Welcome Back</CardTitle>
						<CardDescription>
							Sign in to your account
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit} className="space-y-4">
							<div>
								<label className="block text-sm font-medium mb-1">
									Email Address
								</label>
								<div className="relative">
									<Mail
										className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
										size={18}
									/>
									<Input
										type="email"
										value={email}
										onChange={(e) =>
											setEmail(e.target.value)
										}
										className="pl-10"
										placeholder="admin@company.com"
										required
									/>
								</div>
							</div>
							<div>
								<label className="block text-sm font-medium mb-1">
									Password
								</label>
								<div className="relative">
									<Lock
										className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
										size={18}
									/>
									<Input
										type={
											showPassword ? "text" : "password"
										}
										value={password}
										onChange={(e) =>
											setPassword(e.target.value)
										}
										className="pl-10 pr-10"
										placeholder="••••••••"
										required
									/>
									<button
										type="button"
										onClick={() =>
											setShowPassword(!showPassword)
										}
										className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
									>
										{showPassword ? (
											<EyeOff size={18} />
										) : (
											<Eye size={18} />
										)}
									</button>
								</div>
							</div>
							<Button
								type="submit"
								disabled={loading}
								className="w-full"
							>
								{loading ? "Signing in..." : "Sign In"}
							</Button>
						</form>
						<div className="mt-6 text-center">
							<Link
								to="/register"
								className="text-sm text-primary hover:underline"
							>
								Don't have an account? Create Company
							</Link>
						</div>
					</CardContent>
				</Card>
			</motion.div>
		</div>
	);
}
export default Login;
