import Service from "../models/serviceModel.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getBase = (req) => (req ? `${req.protocol}://${req.get("host")}` : "");

const asFullUrl = (p, req) => {
  if (!p) return "";
  if (p.startsWith("http")) return p;
  return `${getBase(req)}${p}`;
};

const formatService = (s, req) => {
  return {
    id: s._id,
    name: s.name,
    quantity: s.quantity,
    price: s.price,
    description: s.description,
    image: asFullUrl(s.image, req),
    images: (s.images || []).map((i) => asFullUrl(i, req)),
    isActive: s.isActive,
    createdBy: s.createdBy,
    meta: s.meta,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
};

const cleanupFiles = (files) => {
  if (!files) return;
  if (Array.isArray(files))
    files.forEach((f) => {
      try {
        fs.unlinkSync(f.path);
      } catch (e) {}
    });
  else if (files.path) {
    try {
      fs.unlinkSync(files.path);
    } catch (e) {}
  }
};

export const createService = async (req, res) => {
  try {
    const { name, quantity, price, description, meta } = req.body;
    if (!name) {
      cleanupFiles(req.files);
      return res.status(400).json({ error: "name required" });
    }
    const filesObj = req.files || {};
    let uploaded = [];
    if (Array.isArray(filesObj)) {
      uploaded = filesObj.map((f) => `/uploads/services/${f.filename}`);
    } else {
      const arr = Array.isArray(filesObj.images)
        ? filesObj.images.map((f) => `/uploads/services/${f.filename}`)
        : [];
      const single =
        Array.isArray(filesObj.image) && filesObj.image[0]
          ? `/uploads/services/${filesObj.image[0].filename}`
          : null;
      uploaded = single ? [single, ...arr] : arr;
    }
    const image = uploaded.length ? uploaded[0] : req.body.image || "";
    const imagesFromBody =
      req.body.images && Array.isArray(req.body.images)
        ? req.body.images
        : typeof req.body.images === "string" && req.body.images
        ? req.body.images
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    const service = new Service({
      name: String(name).trim(),
      quantity: quantity ? parseInt(quantity) : 0,
      price: price ? parseFloat(price) : 0,
      description: description ? String(description).trim() : "",
      image,
      images: [...uploaded, ...imagesFromBody],
      meta:
        typeof meta === "string"
          ? (() => {
              try {
                return JSON.parse(meta);
              } catch (e) {
                return {};
              }
            })()
          : meta || {},
    });
    await service.save();
    return res
      .status(201)
      .json({ success: true, service: formatService(service, req) });
  } catch (err) {
    cleanupFiles(req.files);
    return res
      .status(500)
      .json({ error: "create failed", message: err.message });
  }
};

export const listServices = async (req, res) => {
  try {
    const { limit, skip, q } = req.query;
    let filter = {};
    if (q) filter.name = { $regex: q, $options: "i" };
    let items = await Service.find(filter).sort({ createdAt: -1 });
    if (skip) items = items.slice(parseInt(skip));
    if (limit) items = items.slice(0, parseInt(limit));
    return res
      .status(200)
      .json({
        success: true,
        total: items.length,
        services: items.map((i) => formatService(i, req)),
      });
  } catch (err) {
    return res.status(500).json({ error: "list failed" });
  }
};

export const getService = async (req, res) => {
  try {
    const { id } = req.params;
    const s = await Service.findById(id);
    if (!s) return res.status(404).json({ error: "not found" });
    return res
      .status(200)
      .json({ success: true, service: formatService(s, req) });
  } catch (err) {
    return res.status(500).json({ error: "fetch failed" });
  }
};

export const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const s = await Service.findById(id);
    if (!s) {
      cleanupFiles(req.files);
      return res.status(404).json({ error: "not found" });
    }
    if (req.files && req.files.length) {
      const uploaded = req.files.map((f) => `/uploads/services/${f.filename}`);
      if (uploaded.length) {
        if (s.image) {
          try {
            fs.unlinkSync(path.join(__dirname, "..", s.image));
          } catch (e) {}
        }
        s.image = uploaded[0];
        s.images = [
          ...uploaded,
          ...(Array.isArray(body.images)
            ? body.images
            : typeof body.images === "string"
            ? body.images
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean)
            : []),
        ];
      }
    } else if (body.image) {
      s.image = String(body.image).trim();
    }
    if (body.name) s.name = String(body.name).trim();
    if (body.quantity !== undefined) s.quantity = parseInt(body.quantity);
    if (body.price !== undefined) s.price = parseFloat(body.price);
    if (body.description !== undefined)
      s.description = String(body.description).trim();
    if (body.meta)
      s.meta =
        typeof body.meta === "string"
          ? (() => {
              try {
                return JSON.parse(body.meta);
              } catch (e) {
                return {};
              }
            })()
          : body.meta;
    if (body.isActive !== undefined)
      s.isActive = body.isActive === "false" ? false : Boolean(body.isActive);
    await s.save();
    return res
      .status(200)
      .json({ success: true, service: formatService(s, req) });
  } catch (err) {
    cleanupFiles(req.files);
    return res
      .status(500)
      .json({ error: "update failed", message: err.message });
  }
};

export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const s = await Service.findById(id);
    if (!s) return res.status(404).json({ error: "not found" });
    if (s.image) {
      try {
        fs.unlinkSync(path.join(__dirname, "..", s.image));
      } catch (e) {}
    }
    if (s.images && s.images.length) {
      s.images.forEach((img) => {
        try {
          fs.unlinkSync(path.join(__dirname, "..", img));
        } catch (e) {}
      });
    }
    await Service.deleteOne({ _id: id });
    return res.status(200).json({ success: true, message: "deleted" });
  } catch (err) {
    return res.status(500).json({ error: "delete failed" });
  }
};
