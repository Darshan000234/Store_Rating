import express from "express";
import {
  getDashboard,
  createUser,
  getUsers,
  getUserDetails,
  createStore,
  getStores,
} from "../controllers/admin.controller.js";
import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("ADMIN"));

router.get("/dashboard", getDashboard);

router.post("/users", createUser);
router.get("/users", getUsers);
router.get("/users/:userId", getUserDetails);

router.post("/stores", createStore);
router.get("/stores", getStores);

export default router;