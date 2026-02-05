import express from "express";
import { protect } from "../middleware/auth.middleware";
import {
  addPolicy,
  getPolicies,
  getPolicyById,
  getPoliciesByCustomer,
  renewPolicy,
  deletePolicy,
  searchPolicy,
  getNotifications,
  sendPolicySms,
  generatePolicyReport,
} from "../controllers/policy.controller";

const router = express.Router();

// All routes are protected
router.use(protect);

// Policy CRUD
router.post("/", addPolicy);
router.get("/", getPolicies);
router.get("/search", searchPolicy);
router.get("/notifications", getNotifications);
router.get("/customer/:customerId", getPoliciesByCustomer);
router.get("/:id", getPolicyById);
router.put("/:id", renewPolicy);
router.delete("/:id", deletePolicy);

// Policy actions
router.post("/:id/send-sms", sendPolicySms);
router.get("/:id/report", generatePolicyReport);

export default router;
