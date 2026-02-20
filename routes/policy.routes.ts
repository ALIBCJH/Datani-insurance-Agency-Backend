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
  generateCustomerReport,
} from "../controllers/policy.controller";

const router = express.Router();

// All routes are protected
router.use(protect);

// Policy CRUD
router.post("/", addPolicy);
router.get("/", getPolicies);
router.get("/search", searchPolicy);
router.get("/notifications", getNotifications);

// Customer-specific routes (MUST come before /:id routes)
router.get("/customer/:customerId/report", generateCustomerReport);
router.get("/customer/:customerId", getPoliciesByCustomer);

// Policy-specific routes
router.get("/:id", getPolicyById);
router.put("/:id", renewPolicy);
router.delete("/:id", deletePolicy);

// Policy actions
router.post("/:id/send-sms", sendPolicySms);
router.get("/:id/report", generatePolicyReport);

export default router;
