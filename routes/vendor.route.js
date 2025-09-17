import express from "express";
import {
  createVendor,
  getVendors,
  getVendorById,
  updateVendor,
  deleteVendor,
} from "../controllers/vendor.controller.js";

const vendorRouter = express.Router();

vendorRouter.post("/create-vendor", createVendor);
vendorRouter.get("/get-vendor", getVendors);
vendorRouter.get("/get-vendorbyId/:id", getVendorById);
vendorRouter.put("/update-vendorbyId/:id", updateVendor);
vendorRouter.delete("/deleteVendorbyId/:id", deleteVendor);

export default vendorRouter;
