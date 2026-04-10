import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

// ✅ Get current user
router.get("/me", protect, async (req, res, next) => {
	try {
		const user = await User.findById(req.user._id).select("-password"); // ✅ FIXED

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		res.json({
			success: true,
			data: user,
		});
	} catch (error) {
		next(error);
	}
});

// ✅ Update profile (FIXED)
router.put("/profile", protect, async (req, res, next) => {
	try {
		const { name } = req.body;

		const user = await User.findByIdAndUpdate(
			req.user._id, // ✅ THIS IS THE MAIN FIX
			{ name },
			{ new: true },
		).select("-password");

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		res.json({
			success: true,
			data: user,
		});
	} catch (error) {
		next(error);
	}
});

// 🔐 Admin routes

router.get("/", protect, authorize("ADMIN"), async (req, res, next) => {
	try {
		const users = await User.find({ tenantId: req.tenantId }).select(
			"-password",
		);
		res.json({ success: true, data: users });
	} catch (error) {
		next(error);
	}
});

router.get("/:id", protect, authorize("ADMIN"), async (req, res, next) => {
	try {
		const user = await User.findOne({
			_id: req.params.id,
			tenantId: req.tenantId,
		}).select("-password");

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		res.json({ success: true, data: user });
	} catch (error) {
		next(error);
	}
});

router.post("/", protect, authorize("ADMIN"), async (req, res, next) => {
	try {
		const { email, password, name, roles } = req.body;

		const existing = await User.findOne({ email });
		if (existing) {
			return res.status(400).json({
				success: false,
				message: "User already exists",
			});
		}

		const bcrypt = await import("bcryptjs");
		const hashedPassword = await bcrypt.hash(password, 10);

		const user = await User.create({
			tenantId: req.tenantId,
			email,
			password: hashedPassword,
			name: name || "",
			roles: roles || ["EMPLOYEE"],
		});

		res.status(201).json({
			success: true,
			data: {
				id: user._id,
				email,
				name: user.name,
				roles: user.roles,
			},
		});
	} catch (error) {
		next(error);
	}
});

router.put("/:id", protect, authorize("ADMIN"), async (req, res, next) => {
	try {
		const user = await User.findOneAndUpdate(
			{ _id: req.params.id, tenantId: req.tenantId },
			req.body,
			{ new: true },
		).select("-password");

		res.json({ success: true, data: user });
	} catch (error) {
		next(error);
	}
});

router.delete("/:id", protect, authorize("ADMIN"), async (req, res, next) => {
	try {
		await User.findOneAndDelete({
			_id: req.params.id,
			tenantId: req.tenantId,
		});

		res.json({
			success: true,
			message: "User deleted",
		});
	} catch (error) {
		next(error);
	}
});

export default router;
