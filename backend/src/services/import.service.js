import { parse } from "csv-parse/sync";
import * as XLSX from "xlsx";
import { randomUUID } from "node:crypto";
import { pool } from "../config/db.js";
import { AppError } from "../utils/http.js";

const staged = new Map();
const clean = (value) => String(value ?? "").trim();
const norm = (value) =>
  clean(value)
    .toLowerCase()
    .replace(/[\s_-]+/g, " ");
const aliases = {
  orderId: ["order_id", "order id", "order number", "order_number", "id"],
  orderDate: ["order_date", "date", "order date", "created_at"],
  customerName: ["customer_name", "customer", "name"],
  customerEmail: ["customer_email", "email"],
  productName: ["product_name", "product", "item"],
  category: ["category", "product_category"],
  quantity: ["quantity", "qty", "units"],
  unitPrice: ["unit_price", "price", "selling_price"],
  status: ["status", "order_status"],
};
const productAliases = {
  name: ["name", "product name", "product_name", "title"],
  sku: ["sku", "product sku", "product_sku"],
  category: ["category", "product category", "product_category"],
  price: ["price", "unit price", "unit_price"],
  stock: ["stock", "quantity", "stock quantity", "inventory"],
};
function detect(headers, schema) {
  const mapping = {};
  for (const [key, options] of Object.entries(schema)) {
    const found = headers.find((header) => options.map(norm).includes(norm(header)));
    if (found) mapping[key] = found;
  }
  return mapping;
}
function readRows(file) {
  const ext = file.originalname.toLowerCase().split(".").pop();
  if (ext === "csv")
    return parse(file.buffer.toString("utf8").replace(/^\uFEFF/, ""), {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
    });
  if (ext === "xlsx" || ext === "xls") {
    const workbook = XLSX.read(file.buffer, { type: "buffer", cellDates: true });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) throw new AppError("The Excel workbook has no worksheet.", 422);
    return XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
  }
  throw new AppError("Only CSV and Excel (.xlsx, .xls) files are supported.", 415);
}
function validateOrders(records, mapping) {
  const seen = new Set(),
    valid = [],
    errors = [],
    duplicates = [];
  records.forEach((row, index) => {
    const get = (key) => clean(row[mapping[key]]);
    const orderId = get("orderId"),
      date = get("orderDate"),
      customer = get("customerName"),
      product = get("productName"),
      category = get("category");
    const quantity = Number(get("quantity")),
      unitPrice = Number(get("unitPrice")),
      status = (get("status") || "completed").toLowerCase();
    const issues = [];
    if (!orderId) issues.push("Missing order ID");
    if (!date || Number.isNaN(Date.parse(date))) issues.push("Invalid or missing order date");
    if (!customer) issues.push("Missing customer name");
    if (!product) issues.push("Missing product name");
    if (!category) issues.push("Missing category");
    if (!Number.isInteger(quantity) || quantity <= 0)
      issues.push("Quantity must be a positive whole number");
    if (!Number.isFinite(unitPrice) || unitPrice < 0)
      issues.push("Unit price must be a valid non-negative number");
    const key = orderId && product ? `${orderId}::${norm(product)}` : "";
    if (key && seen.has(key)) {
      duplicates.push({ row: index + 2, orderId, productName: product });
      issues.push("Duplicate order + product line within this file");
    } else if (key) seen.add(key);
    if (
      !["completed", "processing", "shipped", "cancelled", "refunded", "returned"].includes(status)
    )
      issues.push("Unsupported order status");
    const item = {
      orderId,
      orderDate: date,
      customerName: customer,
      customerEmail: get("customerEmail"),
      productName: product,
      category,
      quantity,
      unitPrice,
      status,
    };
    if (issues.length) errors.push({ row: index + 2, orderId: orderId || "—", errors: issues });
    else valid.push(item);
  });
  return { valid, errors, duplicates };
}
function validateProducts(records, mapping) {
  const valid = [],
    errors = [],
    duplicates = [],
    seen = new Set();
  records.forEach((row, index) => {
    const get = (key) => clean(row[mapping[key]]);
    const name = get("name"),
      sku = get("sku"),
      category = get("category"),
      price = Number(get("price")),
      stock = Number(get("stock"));
    const issues = [];
    if (!name) issues.push("Missing product name");
    if (!category) issues.push("Missing category");
    if (get("price") === "" || !Number.isFinite(price) || price < 0)
      issues.push("Price must be a non-negative number");
    if (get("stock") === "" || !Number.isInteger(stock) || stock < 0)
      issues.push("Stock must be a non-negative whole number");
    const key = sku ? `sku:${norm(sku)}` : `name:${norm(name)}`;
    if (name && seen.has(key)) {
      duplicates.push({ row: index + 2, name, sku });
      issues.push("Duplicate product within this file");
    } else if (name) seen.add(key);
    const item = { name, sku, category, price, stock };
    if (issues.length) errors.push({ row: index + 2, orderId: name || "—", errors: issues });
    else valid.push(item);
  });
  return { valid, errors, duplicates };
}
export async function previewUpload(file, storeId, userId, importType = "orders") {
  if (!file) throw new AppError("Choose a file first.");
  if (file.size === 0) throw new AppError("The uploaded file is empty.");
  const ext = file.originalname.toLowerCase().split(".").pop();
  if (!["csv", "xlsx", "xls"].includes(ext))
    throw new AppError("Only CSV and Excel files are supported.", 415);
  let records;
  try {
    records = readRows(file);
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Could not read file: ${error.message}`, 422);
  }
  if (!records.length) throw new AppError("The file contains headers but no data rows.", 422);
  const headers = Object.keys(records[0]);
  const type = importType === "products" ? "products" : "orders";
  const mapping = detect(headers, type === "products" ? productAliases : aliases);
  const required =
    type === "products"
      ? ["name", "category", "price", "stock"]
      : [
          "orderId",
          "orderDate",
          "customerName",
          "productName",
          "category",
          "quantity",
          "unitPrice",
        ];
  const missing = required.filter((key) => !mapping[key]);
  if (missing.length)
    throw new AppError(
      "Required columns are missing. Check the import guide and use the documented column names.",
      422,
      { missing, headers },
    );
  const result =
    type === "products" ? validateProducts(records, mapping) : validateOrders(records, mapping);
  const [owned] = await pool.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
    storeId,
    userId,
  ]);
  if (!owned.length) throw new AppError("Store not found.", 404);
  const token = randomUUID();
  staged.set(token, {
    type,
    storeId,
    userId,
    valid: result.valid,
    headers,
    filename: file.originalname,
    totalRows: records.length,
    invalidRows: result.errors.length,
  });
  return {
    token,
    type,
    filename: file.originalname,
    totalRows: records.length,
    validRows: result.valid.length,
    invalidRows: result.errors.length,
    duplicateRows: result.duplicates.length,
    headers,
    mapping,
    errors: result.errors.slice(0, 100),
    duplicates: result.duplicates.slice(0, 100),
    preview: result.valid.slice(0, 8),
  };
}
export async function confirmImport(token, userId) {
  const data = staged.get(token);
  if (!data || data.userId !== userId)
    throw new AppError("Import preview expired. Upload the file again.", 410);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [imp] = await conn.execute(
      "INSERT INTO imports(store_id,user_id,filename,status,total_rows,valid_rows,invalid_rows) VALUES(?,?,?,'processing',?,?,?)",
      [data.storeId, userId, data.filename, data.totalRows, data.valid.length, data.invalidRows],
    );
    let inserted = 0,
      skipped = 0;
    if (data.type === "products") {
      for (const row of data.valid) {
        const [existing] = await conn.execute(
          "SELECT id FROM products WHERE store_id=? AND ((sku IS NOT NULL AND sku<>? AND sku=?) OR LOWER(name)=LOWER(?))",
          [data.storeId, "", row.sku || "", row.name],
        );
        if (existing.length) {
          skipped++;
          continue;
        }
        await conn.execute(
          "INSERT INTO categories(store_id,name) VALUES(?,?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)",
          [data.storeId, row.category],
        );
        const [cats] = await conn.execute("SELECT id FROM categories WHERE store_id=? AND name=?", [
          data.storeId,
          row.category,
        ]);
        await conn.execute(
          "INSERT INTO products(store_id,category_id,name,sku,price,stock,image_url) VALUES(?,?,?,?,?,?,NULL)",
          [data.storeId, cats[0].id, row.name, row.sku || null, row.price, row.stock],
        );
        inserted++;
      }
    } else {
      const orderMap = new Map();
      for (const row of data.valid) {
        let orderId = orderMap.get(row.orderId);
        if (!orderId) {
          const [existing] = await conn.execute(
            "SELECT id FROM orders WHERE store_id=? AND order_number=?",
            [data.storeId, row.orderId],
          );
          if (existing.length) {
            skipped++;
            continue;
          }
          let customerId;
          if (row.customerEmail) {
            const [c] = await conn.execute(
              "SELECT id FROM customers WHERE store_id=? AND email=?",
              [data.storeId, row.customerEmail],
            );
            customerId = c[0]?.id;
          }
          if (!customerId) {
            const [c] = await conn.execute(
              "INSERT INTO customers(store_id,name,email) VALUES(?,?,?)",
              [data.storeId, row.customerName, row.customerEmail || null],
            );
            customerId = c.insertId;
          }
          const total = row.quantity * row.unitPrice;
          const [o] = await conn.execute(
            "INSERT INTO orders(store_id,customer_id,order_number,order_date,status,total_amount,import_id) VALUES(?,?,?,?,?,?,?)",
            [
              data.storeId,
              customerId,
              row.orderId,
              new Date(row.orderDate),
              row.status,
              total,
              imp.insertId,
            ],
          );
          orderId = o.insertId;
          orderMap.set(row.orderId, orderId);
        } else
          await conn.execute("UPDATE orders SET total_amount=total_amount+? WHERE id=?", [
            row.quantity * row.unitPrice,
            orderId,
          ]);
        const [cats] = await conn.execute(
          "SELECT id FROM categories WHERE store_id=? AND LOWER(name)=LOWER(?)",
          [data.storeId, row.category],
        );
        let categoryId = cats[0]?.id;
        if (!categoryId) {
          const [c] = await conn.execute("INSERT INTO categories(store_id,name) VALUES(?,?)", [
            data.storeId,
            row.category,
          ]);
          categoryId = c.insertId;
        }
        const [ps] = await conn.execute(
          "SELECT id FROM products WHERE store_id=? AND LOWER(name)=LOWER(?)",
          [data.storeId, row.productName],
        );
        let productId = ps[0]?.id;
        if (!productId) {
          const [p] = await conn.execute(
            "INSERT INTO products(store_id,category_id,name) VALUES(?,?,?)",
            [data.storeId, categoryId, row.productName],
          );
          productId = p.insertId;
        }
        await conn.execute(
          "INSERT INTO order_items(order_id,product_id,category_id,quantity,unit_price) VALUES(?,?,?,?,?)",
          [orderId, productId, categoryId, row.quantity, row.unitPrice],
        );
        inserted++;
      }
    }
    await conn.execute(
      "UPDATE imports SET status='completed', imported_rows=?, skipped_rows=?, completed_at=NOW() WHERE id=?",
      [inserted, skipped, imp.insertId],
    );
    await conn.commit();
    staged.delete(token);
    return {
      importId: imp.insertId,
      insertedRows: inserted,
      skippedRows: skipped,
      status: "completed",
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
export async function listImports(storeId, userId) {
  const [rows] = await pool.execute(
    "SELECT id,filename,status,total_rows,valid_rows,invalid_rows,imported_rows,skipped_rows,created_at,completed_at FROM imports WHERE store_id=? AND user_id=? ORDER BY created_at DESC LIMIT 50",
    [storeId, userId],
  );
  return rows;
}
