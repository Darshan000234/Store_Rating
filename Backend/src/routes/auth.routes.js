import express from "express";
import {
  signup,
  login,
  logout,
  getMe,
  changePassword,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);

router.get("/me", authenticate, getMe);
router.post("/logout", authenticate, logout);
router.patch("/password", authenticate, changePassword);

export default router;