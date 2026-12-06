import express from "express";
import {
  getDashboard,
  getStoreRatings,
} from "../controllers/owner.controller.js";
import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("OWNER"));

router.get("/dashboard", getDashboard);
router.get("/ratings", getStoreRatings);

export default router;