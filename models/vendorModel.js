import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    vendorType: { type: String, required: true },
    aadharNumber: { type: String, required: true, unique: true },
    panNumber: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    gstNumber: { type: String, required: true, unique: true },
    address: { type: String, required: true },
  },
  { timestamps: true }
);

const Vendor = mongoose.model("Vendor", vendorSchema);

export default Vendor;
