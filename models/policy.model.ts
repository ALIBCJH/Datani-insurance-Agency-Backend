import mongoose, { Document, Schema, Types } from "mongoose";

// -------------------- Message Schema --------------------
const MessageSchema = new Schema({
  content: { type: String, required: true },
  sentAt: { type: Date, default: Date.now },
  status: { type: String, enum: ["pending", "sent"], default: "pending" },
});

// -------------------- Policy Interface --------------------
export interface IPolicy extends Document {
  _id: Types.ObjectId;
  customerId: Types.ObjectId; // Reference to customer
  adminId: Types.ObjectId; // Reference to admin who created this policy
  insuranceType: string;
  insuranceCompany: string;
  policyNumber: string;
  policyStartDate: Date;
  policyEndDate: Date;
  premiumAmount: number;
  messages?: {
    content: string;
    sentAt?: Date;
    status?: "pending" | "sent";
  }[];
  createdAt: Date;
  updatedAt: Date;
}

// -------------------- Policy Schema --------------------
const policySchema = new Schema<IPolicy>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
    insuranceType: { type: String, required: true },
    insuranceCompany: { type: String, required: true },
    policyNumber: { type: String, required: true, unique: true },
    policyStartDate: { type: Date, required: true },
    policyEndDate: { type: Date, required: true },
    premiumAmount: { type: Number, required: true },
    messages: [MessageSchema],
  },
  { timestamps: true }
);

// Create index for faster queries
policySchema.index({ customerId: 1, adminId: 1 });
policySchema.index({ policyEndDate: 1 }); // For expiry notifications

// -------------------- Policy Model --------------------
const Policy = mongoose.model<IPolicy>("Policy", policySchema);
export default Policy;
