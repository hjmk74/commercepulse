import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import rateLimit from "express-rate-limit";
import * as c from "../controllers/controllers.js";
import { authenticate, requireFullAccess } from "../middleware/auth.js";
const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Number(process.env.UPLOAD_MAX_MB || 8) * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const valid = [".csv", ".xlsx", ".xls"].includes(ext);
    cb(valid ? null : new Error("Only CSV and Excel files are allowed."), valid);
  },
});
const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const uploadDir =
  process.env.VERCEL === "1"
    ? path.join("/tmp", "commercepulse-uploads")
    : path.join(backendRoot, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const imageUpload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) =>
      cb(
        null,
        `${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname).toLowerCase()}`,
      ),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const valid = ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype);
    cb(valid ? null : new Error("Use JPG, PNG, WEBP or GIF images."), valid);
  },
});
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});
router.post("/auth/register", c.register);
router.post("/auth/login", loginLimit, c.login);
router.use(authenticate);
router.get("/auth/me", c.me);
router.put("/auth/profile", requireFullAccess, c.updateProfile);
router.put("/auth/password", requireFullAccess, c.changePassword);
router.get("/stores", c.stores);
router.post("/stores", requireFullAccess, c.createStore);
router.get("/stores/:id", c.getStore);
router.put("/stores/:id", requireFullAccess, c.updateStore);
router.delete("/stores/:id", requireFullAccess, c.deleteStore);
router.get("/analytics/overview", c.overview);
router.get("/analytics/sales-trends", c.trends);
router.get("/analytics/products", c.products);
router.get("/analytics/categories", c.categories);
router.get("/analytics/recent-orders", c.recentOrders);
router.post("/imports/preview", requireFullAccess, upload.single("file"), c.previewImport);
router.post("/imports/confirm", requireFullAccess, c.confirmImport);
router.get("/imports", c.importHistory);
router.get("/imports/:id", c.getImport);
router.get("/products", c.productsList);
router.post("/products", requireFullAccess, c.createProduct);
router.put("/products/:id", requireFullAccess, c.updateProduct);
router.delete("/products/:id", requireFullAccess, c.deleteProduct);
router.post("/uploads/product-image", requireFullAccess, imageUpload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: "Choose an image." });
  res.status(201).json({ success: true, data: { url: `/uploads/${req.file.filename}` } });
});
router.get("/products/:id", c.getProduct);
router.get("/orders/form-data", c.orderFormData);
router.get("/orders", c.ordersList);
router.post("/orders", requireFullAccess, c.createOrder);
router.patch("/orders/:id/status", requireFullAccess, c.updateOrderStatus);
router.get("/orders/:id", c.getOrder);
router.get("/reports/sales", c.salesReport);
router.get("/reports/export", c.reportCsv);
router.get("/reports/export.xlsx", c.reportExcel);
export default router;
