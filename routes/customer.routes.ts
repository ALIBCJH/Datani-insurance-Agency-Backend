import express from "express";
import { protect } from "../middleware/auth.middleware";
import {
  createOrGetCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
} from "../controllers/customer.controller";

const router = express.Router();

// All routes are protected
router.use(protect);

// Customer CRUD
router.post("/", createOrGetCustomer);
router.get("/", getCustomers);
router.get("/search", searchCustomers);
router.get("/:id", getCustomerById);
router.put("/:id", updateCustomer);
router.delete("/:id", deleteCustomer);

export default router;
