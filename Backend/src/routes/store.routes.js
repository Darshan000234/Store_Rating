import express from "express";
import {
  getStores,
  saveRating,
} from "../controllers/store.controller.js";
import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("USER"));

router.get("/", getStores);
router.put("/:storeId/rating", saveRating);

export default router;