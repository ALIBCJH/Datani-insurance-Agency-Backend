import { Request, Response } from "express";
import Customer from "../models/customer.model";
import Policy from "../models/policy.model";

interface AuthenticatedRequest extends Request {
  admin?: any;
}

// -------------------- Create or Get Customer --------------------
export const createOrGetCustomer = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const { name, email, phoneNumber } = req.body;

    // Check if customer already exists for this admin
    let customer = await Customer.findOne({
      email,
      adminId: admin._id,
    });

    if (customer) {
      return res.status(200).json({
        message: "Customer already exists",
        customer,
      });
    }

    // Create new customer
    customer = new Customer({
      name,
      email,
      phoneNumber,
      adminId: admin._id,
    });

    await customer.save();

    res.status(201).json({
      message: "Customer created successfully",
      customer,
    });
  } catch (error) {
    console.error("❌ Error creating customer:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Get All Customers --------------------
export const getCustomers = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const customers = await Customer.find({ adminId: admin._id }).sort({
      createdAt: -1,
    });

    res.status(200).json(customers);
  } catch (error) {
    console.error("❌ Error fetching customers:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Get Customer by ID --------------------
export const getCustomerById = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const customer = await Customer.findOne({
      _id: req.params.id,
      adminId: admin._id,
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Get all policies for this customer
    const policies = await Policy.find({ customerId: customer._id });

    res.status(200).json({
      customer,
      policies,
      policyCount: policies.length,
    });
  } catch (error) {
    console.error("❌ Error fetching customer:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Update Customer --------------------
export const updateCustomer = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const { name, email, phoneNumber } = req.body;

    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, adminId: admin._id },
      { name, email, phoneNumber },
      { new: true, runValidators: true }
    );

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.status(200).json({
      message: "Customer updated successfully",
      customer,
    });
  } catch (error) {
    console.error("❌ Error updating customer:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Delete Customer --------------------
export const deleteCustomer = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    // Check if customer has active policies
    const policyCount = await Policy.countDocuments({
      customerId: req.params.id,
    });

    if (policyCount > 0) {
      return res.status(400).json({
        message: `Cannot delete customer with ${policyCount} active policies. Please delete policies first.`,
      });
    }

    const customer = await Customer.findOneAndDelete({
      _id: req.params.id,
      adminId: admin._id,
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.status(200).json({
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("❌ Error deleting customer:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Search Customers --------------------
export const searchCustomers = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const { q = "" } = req.query as { q: string };
    const regex = new RegExp(q, "i");

    const customers = await Customer.find({
      adminId: admin._id,
      $or: [{ name: regex }, { email: regex }, { phoneNumber: regex }],
    });

    res.status(200).json(customers);
  } catch (error) {
    console.error("❌ Error searching customers:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
