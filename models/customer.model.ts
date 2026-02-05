import mongoose, { Document, Schema, Types } from "mongoose";

// -------------------- Customer Interface --------------------
export interface ICustomer extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phoneNumber: string;
  adminId: Types.ObjectId; // Reference to the admin who manages this customer
  createdAt: Date;
  updatedAt: Date;
}

// -------------------- Customer Schema --------------------
const customerSchema = new Schema<ICustomer>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true },
    phoneNumber: { type: String, required: true },
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
  },
  { timestamps: true }
);

// Create compound index to ensure unique customer per admin
customerSchema.index({ email: 1, adminId: 1 }, { unique: true });

// -------------------- Customer Model --------------------
const Customer = mongoose.model<ICustomer>("Customer", customerSchema);
export default Customer;
