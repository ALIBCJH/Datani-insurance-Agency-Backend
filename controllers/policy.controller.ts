import { Request, Response } from "express";
import PDFDocument from "pdfkit";
import Policy from "../models/policy.model";
import Customer from "../models/customer.model";

interface AuthenticatedRequest extends Request {
  admin?: any;
}

// -------------------- Add Policy --------------------
export const addPolicy = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const {
      customerId,
      customerName,
      customerEmail,
      customerPhone,
      insuranceType,
      insuranceCompany,
      policyNumber,
      policyStartDate,
      policyEndDate,
      premiumAmount,
      messages,
    } = req.body;

    let customer;

    // If customerId is provided, use it
    if (customerId) {
      customer = await Customer.findOne({
        _id: customerId,
        adminId: admin._id,
      });

      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
    } else if (customerName && customerEmail && customerPhone) {
      // Create or find customer by email
      customer = await Customer.findOne({
        email: customerEmail,
        adminId: admin._id,
      });

      if (!customer) {
        customer = new Customer({
          name: customerName,
          email: customerEmail,
          phoneNumber: customerPhone,
          adminId: admin._id,
        });
        await customer.save();
      }
    } else {
      return res.status(400).json({
        message: "Either customerId or customer details (name, email, phone) are required",
      });
    }

    // Check for duplicate policy number
    const existingPolicy = await Policy.findOne({ policyNumber });
    if (existingPolicy) {
      return res.status(400).json({ message: "Policy number already exists" });
    }

    // Create new policy
    const newPolicy = new Policy({
      customerId: customer._id,
      adminId: admin._id,
      insuranceType,
      insuranceCompany,
      policyNumber,
      policyStartDate,
      policyEndDate,
      premiumAmount,
      messages: Array.isArray(messages)
        ? messages.map((msg: any) => ({
            content: msg.content,
            status: msg.status || "pending",
            sentAt: msg.sentAt || new Date(),
          }))
        : [],
    });

    await newPolicy.save();

    // Populate customer details in response
    await newPolicy.populate("customerId");

    res.status(201).json({
      message: "Policy added successfully",
      policy: newPolicy,
    });
  } catch (error) {
    console.error("❌ Error adding policy:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Get All Policies --------------------
export const getPolicies = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const policies = await Policy.find({ adminId: admin._id })
      .populate("customerId")
      .sort({ createdAt: -1 });

    res.status(200).json(policies);
  } catch (error) {
    console.error("❌ Error fetching policies:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Get Policy by ID --------------------
export const getPolicyById = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const policy = await Policy.findOne({
      _id: req.params.id,
      adminId: admin._id,
    }).populate("customerId");

    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }

    res.status(200).json(policy);
  } catch (error) {
    console.error("❌ Error fetching policy:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Get Policies by Customer --------------------
export const getPoliciesByCustomer = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const { customerId } = req.params;

    const policies = await Policy.find({
      customerId,
      adminId: admin._id,
    }).sort({ policyEndDate: 1 });

    res.status(200).json(policies);
  } catch (error) {
    console.error("❌ Error fetching customer policies:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Update/Renew Policy --------------------
export const renewPolicy = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const policy = await Policy.findOneAndUpdate(
      { _id: req.params.id, adminId: admin._id },
      req.body,
      { new: true, runValidators: true }
    ).populate("customerId");

    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }

    res.status(200).json({
      message: "Policy updated successfully",
      policy,
    });
  } catch (error) {
    console.error("❌ Error renewing policy:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Delete Policy --------------------
export const deletePolicy = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const policy = await Policy.findOneAndDelete({
      _id: req.params.id,
      adminId: admin._id,
    });

    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }

    res.status(200).json({ message: "Policy deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting policy:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Search Policies --------------------
export const searchPolicy = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const { q = "" } = req.query as { q: string };
    const regex = new RegExp(q, "i");

    // Search in policy number or insurance type
    const policies = await Policy.find({
      adminId: admin._id,
      $or: [{ policyNumber: regex }, { insuranceType: regex }],
    }).populate("customerId");

    // Also search by customer name
    const customers = await Customer.find({
      adminId: admin._id,
      name: regex,
    });

    const customerIds = customers.map((c) => c._id);
    const customerPolicies = await Policy.find({
      adminId: admin._id,
      customerId: { $in: customerIds },
    }).populate("customerId");

    // Combine and deduplicate results
    const allPolicies = [...policies, ...customerPolicies];
    const uniquePolicies = Array.from(
      new Map(allPolicies.map((p) => [p._id.toString(), p])).values()
    );

    res.status(200).json(uniquePolicies);
  } catch (error) {
    console.error("❌ Error searching policies:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Get Notifications --------------------
export const getNotifications = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const today = new Date();
    const fourteenDaysFromNow = new Date();
    fourteenDaysFromNow.setDate(today.getDate() + 14);

    // Find policies expiring within 14 days or already expired
    const expiringPolicies = await Policy.find({
      adminId: admin._id,
      policyEndDate: { $lte: fourteenDaysFromNow },
    }).populate("customerId");

    const notifications = expiringPolicies.map((policy) => {
      const endDate = new Date(policy.policyEndDate);
      const expired = endDate < today;
      const customer = policy.customerId as any;

      return {
        id: policy._id,
        title: expired ? "Policy Expired" : "Policy Expiring Soon",
        message: expired
          ? `The policy for ${customer.name} (Policy No: ${policy.policyNumber}) has already expired.`
          : `The policy for ${customer.name} (Policy No: ${
              policy.policyNumber
            }) will expire on ${endDate.toDateString()}.`,
        holderName: customer.name,
        dueDate: endDate,
        status: expired ? "Expired" : "Expiring Soon",
        dismissible: true,
        popup: true,
      };
    });

    res.status(200).json({
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    console.error("❌ Error generating notifications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Send Policy SMS --------------------
export const sendPolicySms = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const policy = await Policy.findOne({
      _id: req.params.id,
      adminId: admin._id,
    }).populate("customerId");

    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }

    const customer = policy.customerId as any;
    const expiryDate = new Date(policy.policyEndDate).toDateString();
    const message = `Hello ${customer.name}, please remember to renew your ${policy.insuranceType} policy (Policy No: ${policy.policyNumber}). It expires on ${expiryDate}.`;

    res.status(200).json({
      phoneNumber: customer.phoneNumber,
      message,
    });
  } catch (error) {
    console.error("❌ Error generating SMS:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// -------------------- Generate PDF Report --------------------
export const generatePolicyReport = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const policy = await Policy.findOne({
      _id: req.params.id,
      adminId: admin._id,
    }).populate("customerId");

    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }

    const customer = policy.customerId as any;

    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${customer.name.replace(
        /\s+/g,
        "_"
      )}_Policy_Report.pdf`
    );

    doc.pipe(res);
    doc
      .fontSize(20)
      .text("Insurance Policy Report", { align: "center" })
      .moveDown();

    doc.fontSize(12).text(`Name: ${customer.name}`);
    doc.text(`Email: ${customer.email}`);
    doc.text(`Phone: ${customer.phoneNumber}`);
    doc.text(`Insurance Type: ${policy.insuranceType}`);
    doc.text(`Insurance Company: ${policy.insuranceCompany}`);
    doc.text(`Policy Number: ${policy.policyNumber}`);
    doc.text(
      `Policy Start Date: ${new Date(policy.policyStartDate).toDateString()}`
    );
    doc.text(
      `Policy End Date: ${new Date(policy.policyEndDate).toDateString()}`
    );
    doc.text(`Premium Amount: ${policy.premiumAmount}`);

    doc.end();
  } catch (error) {
    console.error("❌ Error generating PDF report:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// -------------------- Generate Customer Report with All Policies --------------------
export const generateCustomerReport = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const admin = req.admin;
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const { customerId } = req.params;

    // Get customer
    const customer = await Customer.findOne({
      _id: customerId,
      adminId: admin._id,
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Get all policies for this customer
    const policies = await Policy.find({
      customerId: customer._id,
      adminId: admin._id,
    }).sort({ policyEndDate: 1 });

    if (policies.length === 0) {
      return res.status(404).json({ message: "No policies found for this customer" });
    }

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${customer.name.replace(/\s+/g, "_")}_Complete_Report.pdf`
    );

    doc.pipe(res);

    // Header
    doc
      .fontSize(24)
      .fillColor("#1A5F7A")
      .text("Insurance Portfolio Report", { align: "center" })
      .moveDown();

    // Customer Information
    doc
      .fontSize(16)
      .fillColor("#000")
      .text("Customer Information", { underline: true })
      .moveDown(0.5);

    doc.fontSize(12);
    doc.text(`Name: ${customer.name}`);
    doc.text(`Email: ${customer.email}`);
    doc.text(`Phone: ${customer.phoneNumber}`);
    doc.text(`Report Date: ${new Date().toDateString()}`);
    doc.moveDown();

    // Summary
    const totalPremium = policies.reduce((sum, p) => sum + p.premiumAmount, 0);
    doc
      .fontSize(14)
      .fillColor("#1A5F7A")
      .text("Portfolio Summary", { underline: true })
      .moveDown(0.5);

    doc.fontSize(12).fillColor("#000");
    doc.text(`Total Active Policies: ${policies.length}`);
    doc.text(`Total Annual Premium: KES ${totalPremium.toLocaleString()}`);
    doc.moveDown();

    // Policies Details
    doc
      .fontSize(16)
      .fillColor("#1A5F7A")
      .text("Policy Details", { underline: true })
      .moveDown(0.5);

    policies.forEach((policy, index) => {
      doc.fontSize(14).fillColor("#000").text(`Policy ${index + 1}`, { underline: true });
      doc.fontSize(11).moveDown(0.3);
      
      doc.text(`Insurance Type: ${policy.insuranceType}`);
      doc.text(`Insurance Company: ${policy.insuranceCompany}`);
      doc.text(`Policy Number: ${policy.policyNumber}`);
      doc.text(`Start Date: ${new Date(policy.policyStartDate).toDateString()}`);
      doc.text(`End Date: ${new Date(policy.policyEndDate).toDateString()}`);
      doc.text(`Premium Amount: KES ${policy.premiumAmount.toLocaleString()}`);
      
      // Calculate days until expiry
      const today = new Date();
      const endDate = new Date(policy.policyEndDate);
      const daysUntilExpiry = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry < 0) {
        doc.fillColor("#E53935").text(`Status: EXPIRED (${Math.abs(daysUntilExpiry)} days ago)`);
      } else if (daysUntilExpiry <= 30) {
        doc.fillColor("#F57C00").text(`Status: Expiring Soon (${daysUntilExpiry} days)`);
      } else {
        doc.fillColor("#2E7D32").text(`Status: Active (${daysUntilExpiry} days remaining)`);
      }
      
      doc.fillColor("#000").moveDown();
    });

    // Footer
    doc
      .fontSize(10)
      .fillColor("#666")
      .text(
        "This is a computer-generated report. For any queries, please contact your insurance agent.",
        { align: "center" }
      );

    doc.end();
  } catch (error) {
    console.error("❌ Error generating customer report:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
