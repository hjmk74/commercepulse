import bcrypt from "bcryptjs";
import { z } from "zod";
import { pool } from "../config/db.js";
import { asyncHandler, ok, AppError } from "../utils/http.js";
import * as authService from "../services/auth.service.js";
import * as analytics from "../services/analytics.service.js";
import * as imports from "../services/import.service.js";
import * as XLSX from "xlsx";
const authBody = z.object({ email: z.string().email(), password: z.string().min(8) });
export const register = asyncHandler(async (req, res) => {
  throw new AppError(
    "Registration is invitation-only. Contact the project owner to request access.",
    403,
  );
});
export const login = asyncHandler(async (req, res) => {
  const body = authBody.parse(req.body);
  ok(res, await authService.login(body), "Signed in");
});
export const me = asyncHandler(async (req, res) => {
  const [u] = await pool.execute("SELECT id,name,email,created_at FROM users WHERE id=?", [
    req.user.id,
  ]);
  if (!u.length) throw new AppError("User not found", 404);
  ok(res, u[0]);
});
export const stores = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT id,name,currency,timezone,created_at FROM stores WHERE owner_id=? ORDER BY id",
    [req.user.id],
  );
  ok(res, rows);
});
export const createStore = asyncHandler(async (req, res) => {
  const name = z.string().min(2).max(100).parse(req.body.name);
  const [r] = await pool.execute(
    "INSERT INTO stores(owner_id,name,currency,timezone) VALUES(?,?,?,?)",
    [req.user.id, name, req.body.currency || "USD", req.body.timezone || "UTC"],
  );
  ok(res, { id: r.insertId, name, currency: req.body.currency || "USD" }, "Store created", 201);
});
export const updateProfile = asyncHandler(async (req, res) => {
  const body = z
    .object({ name: z.string().min(2).max(100), email: z.string().email() })
    .parse(req.body);
  await pool.execute("UPDATE users SET name=?,email=? WHERE id=?", [
    body.name,
    body.email,
    req.user.id,
  ]);
  ok(res, { ...body });
});
export const changePassword = asyncHandler(async (req, res) => {
  const body = z
    .object({ currentPassword: z.string(), newPassword: z.string().min(8) })
    .parse(req.body);
  const [rows] = await pool.execute("SELECT password_hash FROM users WHERE id=?", [req.user.id]);
  if (!(await bcrypt.compare(body.currentPassword, rows[0].password_hash)))
    throw new AppError("Current password is incorrect.", 400);
  await pool.execute("UPDATE users SET password_hash=? WHERE id=?", [
    await bcrypt.hash(body.newPassword, 12),
    req.user.id,
  ]);
  ok(res, null, "Password updated");
});
function query(req) {
  const today = new Date().toISOString().slice(0, 10);
  const from = req.query.from || today.slice(0, 8) + "01";
  const to = req.query.to || today;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  if (
    !datePattern.test(from) ||
    !datePattern.test(to) ||
    Number.isNaN(Date.parse(`${from}T00:00:00Z`)) ||
    Number.isNaN(Date.parse(`${to}T00:00:00Z`))
  ) {
    throw new AppError("Invalid date range. Use YYYY-MM-DD.", 400);
  }
  if (from > to) throw new AppError("The start date must be on or before the end date.", 400);
  const storeId = Number(req.query.storeId);
  if (!Number.isSafeInteger(storeId) || storeId <= 0)
    throw new AppError("A valid storeId is required.", 400);
  return { storeId, from, to, categoryId: req.query.categoryId };
}
export const overview = asyncHandler(async (req, res) => {
  const data = await analytics.overview(req.user.id, query(req));
  if (!data) throw new AppError("Store not found.", 404);
  ok(res, data);
});
export const trends = asyncHandler(async (req, res) =>
  ok(res, await analytics.trends(req.user.id, query(req))),
);
export const products = asyncHandler(async (req, res) =>
  ok(res, await analytics.products(req.user.id, query(req))),
);
export const categories = asyncHandler(async (req, res) =>
  ok(res, await analytics.categories(req.user.id, query(req))),
);
export const recentOrders = asyncHandler(async (req, res) =>
  ok(res, await analytics.recentOrders(req.user.id, query(req))),
);
export const previewImport = asyncHandler(async (req, res) => {
  const result = await imports.previewUpload(
    req.file,
    Number(req.body.storeId),
    req.user.id,
    req.body.importType,
  );
  ok(res, result, "Preview ready");
});
export const confirmImport = asyncHandler(async (req, res) =>
  ok(res, await imports.confirmImport(req.body.token, req.user.id), "Import completed", 201),
);
export const importHistory = asyncHandler(async (req, res) =>
  ok(res, await imports.listImports(Number(req.query.storeId), req.user.id)),
);
export const productsList = asyncHandler(async (req, res) => {
  const [owned] = await pool.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
    Number(req.query.storeId),
    req.user.id,
  ]);
  if (!owned.length) throw new AppError("Store not found.", 404);
  const [rows] = await pool.execute(
    "SELECT p.id,p.name,p.sku,p.price,p.stock,p.image_url,c.name category FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.store_id=? ORDER BY p.name LIMIT 200",
    [Number(req.query.storeId)],
  );
  ok(res, rows);
});
export const createProduct = asyncHandler(async (req, res) => {
  const body = z
    .object({
      storeId: z.coerce.number().int().positive(),
      name: z.string().trim().min(2).max(180),
      sku: z.string().trim().max(80).optional().or(z.literal("")),
      category: z.string().trim().max(100).optional().or(z.literal("")),
      price: z.coerce.number().min(0).max(999999999).default(0),
      stock: z.coerce.number().int().min(0).max(2147483647).default(0),
      imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
    })
    .parse(req.body);
  const [owned] = await pool.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
    body.storeId,
    req.user.id,
  ]);
  if (!owned.length) throw new AppError("Store not found.", 404);
  let categoryId = null;
  if (body.category) {
    await pool.execute(
      "INSERT INTO categories(store_id,name) VALUES(?,?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)",
      [body.storeId, body.category],
    );
    const [categoryRows] = await pool.execute(
      "SELECT id FROM categories WHERE store_id=? AND name=?",
      [body.storeId, body.category],
    );
    categoryId = categoryRows[0]?.id || null;
  }
  try {
    const [result] = await pool.execute(
      "INSERT INTO products(store_id,category_id,name,sku,price,stock,image_url) VALUES(?,?,?,?,?,?,?)",
      [
        body.storeId,
        categoryId,
        body.name,
        body.sku || null,
        body.price,
        body.stock,
        body.imageUrl || null,
      ],
    );
    const [rows] = await pool.execute(
      "SELECT p.id,p.name,p.sku,p.price,p.stock,p.image_url,c.name category FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=? AND p.store_id=?",
      [result.insertId, body.storeId],
    );
    ok(res, rows[0], "Product created", 201);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY")
      throw new AppError("A product with this name already exists in this store.", 409);
    throw error;
  }
});
export const ordersList = asyncHandler(async (req, res) => {
  const [owned] = await pool.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
    Number(req.query.storeId),
    req.user.id,
  ]);
  if (!owned.length) throw new AppError("Store not found.", 404);
  const [rows] = await pool.execute(
    "SELECT o.id,o.order_number,o.order_date,o.status,o.total_amount,cu.name customer FROM orders o JOIN customers cu ON cu.id=o.customer_id WHERE o.store_id=? ORDER BY o.order_date DESC LIMIT 200",
    [Number(req.query.storeId)],
  );
  ok(res, rows);
});

export const getStore = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT id,name,currency,timezone,created_at FROM stores WHERE id=? AND owner_id=?",
    [Number(req.params.id), req.user.id],
  );
  if (!rows.length) throw new AppError("Store not found.", 404);
  ok(res, rows[0]);
});
export const updateStore = asyncHandler(async (req, res) => {
  const name = z.string().min(2).max(100).parse(req.body.name);
  const currency = req.body.currency || "USD";
  const timezone = req.body.timezone || "UTC";
  const [r] = await pool.execute(
    "UPDATE stores SET name=?,currency=?,timezone=? WHERE id=? AND owner_id=?",
    [name, currency, timezone, Number(req.params.id), req.user.id],
  );
  if (!r.affectedRows) throw new AppError("Store not found.", 404);
  ok(res, { id: Number(req.params.id), name, currency, timezone }, "Store updated");
});
export const deleteStore = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
    Number(req.params.id),
    req.user.id,
  ]);
  if (!rows.length) throw new AppError("Store not found.", 404);
  const [count] = await pool.execute("SELECT COUNT(*) total FROM stores WHERE owner_id=?", [
    req.user.id,
  ]);
  if (Number(count[0].total) <= 1)
    throw new AppError("You must keep at least one store in your workspace.", 409);
  await pool.execute("DELETE FROM stores WHERE id=?", [Number(req.params.id)]);
  ok(res, null, "Store deleted");
});
export const getProduct = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT p.id,p.name,p.sku,p.image_url,c.name category FROM products p JOIN stores s ON s.id=p.store_id LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=? AND s.owner_id=?",
    [Number(req.params.id), req.user.id],
  );
  if (!rows.length) throw new AppError("Product not found.", 404);
  ok(res, rows[0]);
});
export const getOrder = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT o.id,o.order_number,o.order_date,o.status,o.total_amount,cu.name customer,cu.email customer_email FROM orders o JOIN customers cu ON cu.id=o.customer_id JOIN stores s ON s.id=o.store_id WHERE o.id=? AND s.owner_id=?",
    [Number(req.params.id), req.user.id],
  );
  if (!rows.length) throw new AppError("Order not found.", 404);
  const [items] = await pool.execute(
    "SELECT p.name product,c.name category,oi.quantity,oi.unit_price,oi.quantity*oi.unit_price line_total FROM order_items oi JOIN products p ON p.id=oi.product_id JOIN categories c ON c.id=oi.category_id WHERE oi.order_id=?",
    [Number(req.params.id)],
  );
  ok(res, { ...rows[0], items });
});
export const getImport = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT i.* FROM imports i JOIN stores s ON s.id=i.store_id WHERE i.id=? AND i.user_id=? AND s.owner_id=?",
    [Number(req.params.id), req.user.id, req.user.id],
  );
  if (!rows.length) throw new AppError("Import not found.", 404);
  ok(res, rows[0]);
});
export const salesReport = asyncHandler(async (req, res) =>
  ok(res, await analytics.trends(req.user.id, query(req))),
);

export const reportCsv = asyncHandler(async (req, res) => {
  const q = query(req);
  const rows = await analytics.trends(req.user.id, q);
  const csv = [
    "date,revenue,orders",
    ...rows.map((r) => `${r.date},${r.revenue},${r.orders}`),
  ].join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="commercepulse-sales-report.csv"');
  res.send(csv);
});
export const reportExcel = asyncHandler(async (req, res) => {
  const q = query(req);
  const rows = await analytics.trends(req.user.id, q);
  const sheet = XLSX.utils.json_to_sheet(
    rows.map((r) => ({
      Date: r.date,
      Revenue: Number(r.revenue || 0),
      Orders: Number(r.orders || 0),
    })),
  );
  sheet["!cols"] = [{ wch: 16 }, { wch: 16 }, { wch: 12 }];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Sales report");
  const buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
  res.setHeader("Content-Disposition", 'attachment; filename="commercepulse-sales-report.xlsx"');
  res.send(buffer);
});

export const orderFormData = asyncHandler(async (req, res) => {
  const storeId = Number(req.query.storeId);
  const [owned] = await pool.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
    storeId,
    req.user.id,
  ]);
  if (!owned.length) throw new AppError("Store not found.", 404);
  const [customers] = await pool.execute(
    "SELECT id,name,email FROM customers WHERE store_id=? ORDER BY name LIMIT 500",
    [storeId],
  );
  const [products] = await pool.execute(
    "SELECT p.id,p.name,p.sku,p.price,p.stock,p.category_id,c.name category FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.store_id=? ORDER BY p.name LIMIT 500",
    [storeId],
  );
  ok(res, { customers, products });
});
export const createOrder = asyncHandler(async (req, res) => {
  const body = z
    .object({
      storeId: z.coerce.number().int().positive(),
      customerName: z.string().trim().min(2).max(160),
      customerEmail: z.union([z.string().email().max(190), z.literal("")]).optional(),
      orderDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      status: z
        .enum(["completed", "processing", "shipped", "cancelled", "refunded", "returned"])
        .default("completed"),
      items: z
        .array(
          z.object({
            productId: z.coerce.number().int().positive(),
            quantity: z.coerce.number().int().min(1).max(100000),
            unitPrice: z.coerce.number().min(0).max(999999999),
          }),
        )
        .min(1)
        .max(100),
    })
    .parse(req.body);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [owned] = await conn.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
      body.storeId,
      req.user.id,
    ]);
    if (!owned.length) throw new AppError("Store not found.", 404);
    const [existingCustomer] = body.customerEmail
      ? await conn.execute("SELECT id FROM customers WHERE store_id=? AND email=?", [
          body.storeId,
          body.customerEmail,
        ])
      : [[]];
    let customerId = existingCustomer[0]?.id;
    if (customerId) {
      await conn.execute("UPDATE customers SET name=? WHERE id=? AND store_id=?", [
        body.customerName,
        customerId,
        body.storeId,
      ]);
    } else {
      const [customer] = await conn.execute(
        "INSERT INTO customers(store_id,name,email) VALUES(?,?,?)",
        [body.storeId, body.customerName, body.customerEmail || null],
      );
      customerId = customer.insertId;
    }
    const ids = [...new Set(body.items.map((i) => i.productId))];
    const [products] = await conn.query(
      `SELECT p.id,p.category_id FROM products p WHERE p.store_id=? AND p.id IN (${ids.map(() => "?").join(",")})`,
      [body.storeId, ...ids],
    );
    if (products.length !== ids.length)
      throw new AppError("One or more products do not belong to this store.", 400);
    const byId = new Map(products.map((p) => [Number(p.id), p]));
    const [catRows] = await conn.execute(
      "INSERT INTO categories(store_id,name) VALUES(?,'Uncategorized') ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)",
      [body.storeId],
    );
    const [fallbackRows] = await conn.execute(
      "SELECT id FROM categories WHERE store_id=? AND name='Uncategorized'",
      [body.storeId],
    );
    const fallbackCategoryId = fallbackRows[0]?.id;
    const total = body.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
    const [order] = await conn.execute(
      "INSERT INTO orders(store_id,customer_id,order_number,order_date,status,total_amount) VALUES(?,?,?,?,?,?)",
      [body.storeId, customerId, orderNumber, body.orderDate, body.status, total],
    );
    for (const item of body.items) {
      const product = byId.get(item.productId);
      let categoryId = product.category_id || fallbackCategoryId;
      await conn.execute(
        "INSERT INTO order_items(order_id,product_id,category_id,quantity,unit_price) VALUES(?,?,?,?,?)",
        [order.insertId, item.productId, categoryId, item.quantity, item.unitPrice],
      );
    }
    await conn.commit();
    ok(
      res,
      {
        id: order.insertId,
        orderNumber,
        customer: body.customerName,
        totalAmount: Number(total),
        status: body.status,
      },
      "Order created",
      201,
    );
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const status = z
    .enum(["completed", "processing", "shipped", "cancelled", "refunded", "returned"])
    .parse(req.body.status);
  const [owned] = await pool.execute(
    "SELECT o.id FROM orders o JOIN stores s ON s.id=o.store_id WHERE o.id=? AND s.owner_id=?",
    [Number(req.params.id), req.user.id],
  );
  if (!owned.length) throw new AppError("Order not found.", 404);
  await pool.execute("UPDATE orders SET status=? WHERE id=?", [status, Number(req.params.id)]);
  ok(res, { id: Number(req.params.id), status }, "Order status updated");
});

export const updateProduct = asyncHandler(async (req, res) => {
  const body = z
    .object({
      name: z.string().trim().min(2).max(180),
      sku: z.string().trim().max(80).optional().or(z.literal("")),
      category: z.string().trim().max(100).optional().or(z.literal("")),
      price: z.coerce.number().min(0).max(999999999).default(0),
      stock: z.coerce.number().int().min(0).max(2147483647).default(0),
      imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
    })
    .parse(req.body);
  const [owned] = await pool.execute(
    "SELECT p.id,p.store_id FROM products p JOIN stores s ON s.id=p.store_id WHERE p.id=? AND s.owner_id=?",
    [Number(req.params.id), req.user.id],
  );
  if (!owned.length) throw new AppError("Product not found.", 404);
  const storeId = owned[0].store_id;
  let categoryId = null;
  if (body.category) {
    await pool.execute(
      "INSERT INTO categories(store_id,name) VALUES(?,?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)",
      [storeId, body.category],
    );
    const [cats] = await pool.execute("SELECT id FROM categories WHERE store_id=? AND name=?", [
      storeId,
      body.category,
    ]);
    categoryId = cats[0]?.id || null;
  }
  try {
    await pool.execute(
      "UPDATE products SET name=?,sku=?,category_id=?,price=?,stock=?,image_url=IF(? IS NULL,image_url,?) WHERE id=? AND store_id=?",
      [
        body.name,
        body.sku || null,
        categoryId,
        body.price,
        body.stock,
        body.imageUrl ?? null,
        body.imageUrl ?? null,
        Number(req.params.id),
        storeId,
      ],
    );
    const [rows] = await pool.execute(
      "SELECT p.id,p.name,p.sku,p.price,p.stock,p.image_url,c.name category FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=?",
      [Number(req.params.id)],
    );
    ok(res, rows[0], "Product updated");
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY")
      throw new AppError("A product with this name already exists in this store.", 409);
    throw error;
  }
});
export const deleteProduct = asyncHandler(async (req, res) => {
  const [owned] = await pool.execute(
    "SELECT p.id FROM products p JOIN stores s ON s.id=p.store_id WHERE p.id=? AND s.owner_id=?",
    [Number(req.params.id), req.user.id],
  );
  if (!owned.length) throw new AppError("Product not found.", 404);
  const [used] = await pool.execute("SELECT COUNT(*) total FROM order_items WHERE product_id=?", [
    Number(req.params.id),
  ]);
  if (Number(used[0].total) > 0)
    throw new AppError(
      "This product is used by existing orders and cannot be deleted. You can edit it instead.",
      409,
    );
  await pool.execute("DELETE FROM products WHERE id=?", [Number(req.params.id)]);
  ok(res, null, "Product deleted");
});
