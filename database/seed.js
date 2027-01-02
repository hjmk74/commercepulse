import { createRequire } from "node:module";
import { pool } from "../backend/src/config/db.js";

// Rebuilds ONLY the dedicated CommercePulse demo store. Other users and stores
// are never modified. Run with: npm run seed
const require = createRequire(new URL("../backend/package.json", import.meta.url));
const bcrypt = require("bcryptjs");

const DEMO_EMAIL = "demo@commercepulse.dev";
const DEMO_PASSWORD = "PulseDemo2026!";

const categories = [
  "Home & Living",
  "Electronics",
  "Beauty & Personal Care",
  "Fashion & Accessories",
  "Sports & Outdoors",
];

const products = [
  ["Minimal Ceramic Vase", "HOME-001", "Home & Living", 34.0],
  ["Linen Bedding Set", "HOME-002", "Home & Living", 119.0],
  ["Walnut Desk Organizer", "HOME-003", "Home & Living", 42.0],
  ["Ambient Table Lamp", "HOME-004", "Home & Living", 76.0],
  ["Insulated Travel Mug", "HOME-005", "Home & Living", 28.0],
  ["Wireless Noise-Canceling Headphones", "ELEC-001", "Electronics", 149.0],
  ["Portable Bluetooth Speaker", "ELEC-002", "Electronics", 64.0],
  ["Smart LED Desk Light", "ELEC-003", "Electronics", 58.0],
  ["USB-C Multiport Hub", "ELEC-004", "Electronics", 39.0],
  ["Ergonomic Wireless Mouse", "ELEC-005", "Electronics", 32.0],
  ["Daily Hydration Serum", "BEAU-001", "Beauty & Personal Care", 31.0],
  ["Nourishing Face Cream", "BEAU-002", "Beauty & Personal Care", 38.0],
  ["Botanical Hand Care Set", "BEAU-003", "Beauty & Personal Care", 27.0],
  ["Everyday Canvas Tote", "FASH-001", "Fashion & Accessories", 24.0],
  ["Classic Leather Wallet", "FASH-002", "Fashion & Accessories", 49.0],
  ["Stainless Steel Water Bottle", "SPORT-001", "Sports & Outdoors", 35.0],
  ["Resistance Band Set", "SPORT-002", "Sports & Outdoors", 22.0],
  ["Compact Yoga Mat", "SPORT-003", "Sports & Outdoors", 44.0],
  ["Lightweight Training Backpack", "SPORT-004", "Sports & Outdoors", 69.0],
  ["Adjustable Laptop Stand", "ELEC-006", "Electronics", 54.0],
];

const customers = [
  ["Olivia Bennett", "olivia.bennett@example.com"],
  ["Liam Carter", "liam.carter@example.com"],
  ["Amelia Brooks", "amelia.brooks@example.com"],
  ["Noah Mitchell", "noah.mitchell@example.com"],
  ["Isabella Reed", "isabella.reed@example.com"],
  ["Ethan Parker", "ethan.parker@example.com"],
  ["Mia Collins", "mia.collins@example.com"],
  ["Lucas Morgan", "lucas.morgan@example.com"],
  ["Sophia Turner", "sophia.turner@example.com"],
  ["James Cooper", "james.cooper@example.com"],
  ["Ava Richardson", "ava.richardson@example.com"],
  ["Benjamin Ward", "benjamin.ward@example.com"],
  ["Charlotte Hughes", "charlotte.hughes@example.com"],
  ["Henry Foster", "henry.foster@example.com"],
  ["Harper Bailey", "harper.bailey@example.com"],
  ["Alexander Price", "alexander.price@example.com"],
  ["Evelyn Sanders", "evelyn.sanders@example.com"],
  ["Daniel Brooks", "daniel.brooks@example.com"],
  ["Abigail Kelly", "abigail.kelly@example.com"],
  ["Matthew Ross", "matthew.ross@example.com"],
  ["Ella Murphy", "ella.murphy@example.com"],
  ["Sebastian Gray", "sebastian.gray@example.com"],
  ["Scarlett James", "scarlett.james@example.com"],
  ["Jack Watson", "jack.watson@example.com"],
  ["Grace Howard", "grace.howard@example.com"],
  ["Owen Peterson", "owen.peterson@example.com"],
  ["Chloe Bell", "chloe.bell@example.com"],
  ["Wyatt Rivera", "wyatt.rivera@example.com"],
  ["Lily Cox", "lily.cox@example.com"],
  ["Leo Bennett", "leo.bennett@example.com"],
  ["Aria Flores", "aria.flores@example.com"],
  ["Caleb Long", "caleb.long@example.com"],
  ["Nora Patterson", "nora.patterson@example.com"],
  ["Julian Hughes", "julian.hughes@example.com"],
  ["Zoe Simmons", "zoe.simmons@example.com"],
  ["Isaac Butler", "isaac.butler@example.com"],
  ["Hannah Russell", "hannah.russell@example.com"],
  ["David Griffin", "david.griffin@example.com"],
  ["Layla Diaz", "layla.diaz@example.com"],
  ["Gabriel Hayes", "gabriel.hayes@example.com"],
];

// Fixed, deterministic patterns make the demo repeatable while dates stay current.
const statusFor = (index) => {
  if (index % 23 === 0) return "refunded";
  if (index % 19 === 0) return "cancelled";
  if (index % 17 === 0) return "returned";
  if (index % 5 === 0) return "processing";
  if (index % 4 === 0) return "shipped";
  return "completed";
};

const run = async () => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [users] = await conn.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [
      DEMO_EMAIL,
    ]);
    let userId = users[0]?.id;
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

    if (!userId) {
      const [result] = await conn.execute(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
        ["CommercePulse Demo", DEMO_EMAIL, passwordHash],
      );
      userId = result.insertId;
    } else {
      await conn.execute("UPDATE users SET name = ?, password_hash = ? WHERE id = ?", [
        "CommercePulse Demo",
        passwordHash,
        userId,
      ]);
    }

    const [stores] = await conn.execute(
      "SELECT id FROM stores WHERE owner_id = ? ORDER BY id LIMIT 1",
      [userId],
    );
    let storeId = stores[0]?.id;
    if (!storeId) {
      const [result] = await conn.execute(
        "INSERT INTO stores (owner_id, name, currency, timezone) VALUES (?, ?, ?, ?)",
        [userId, "Nexa Market", "USD", "Asia/Baghdad"],
      );
      storeId = result.insertId;
    } else {
      await conn.execute("UPDATE stores SET name = ?, currency = ?, timezone = ? WHERE id = ?", [
        "Nexa Market",
        "USD",
        "Asia/Baghdad",
        storeId,
      ]);
    }

    // Clear only records belonging to this demo store, in FK-safe order.
    await conn.execute("DELETE FROM imports WHERE store_id = ?", [storeId]);
    await conn.execute("DELETE FROM orders WHERE store_id = ?", [storeId]);
    await conn.execute("DELETE FROM customers WHERE store_id = ?", [storeId]);
    await conn.execute("DELETE FROM products WHERE store_id = ?", [storeId]);
    await conn.execute("DELETE FROM categories WHERE store_id = ?", [storeId]);

    const categoryIds = new Map();
    for (const name of categories) {
      const [result] = await conn.execute("INSERT INTO categories (store_id, name) VALUES (?, ?)", [
        storeId,
        name,
      ]);
      categoryIds.set(name, result.insertId);
    }

    const productRecords = [];
    for (const [name, sku, category, unitPrice] of products) {
      const [result] = await conn.execute(
        "INSERT INTO products (store_id, category_id, name, sku) VALUES (?, ?, ?, ?)",
        [storeId, categoryIds.get(category), name, sku],
      );
      productRecords.push({ id: result.insertId, name, category, unitPrice });
    }

    const customerIds = [];
    for (const [name, email] of customers) {
      const [result] = await conn.execute(
        "INSERT INTO customers (store_id, name, email) VALUES (?, ?, ?)",
        [storeId, name, email],
      );
      customerIds.push(result.insertId);
    }

    const now = new Date();
    for (let index = 0; index < 120; index += 1) {
      const orderDate = new Date(now);
      orderDate.setDate(now.getDate() - ((index * 7) % 90));
      orderDate.setHours(8 + (index % 10), (index * 13) % 60, 0, 0);

      const orderNumber = `NX-${String(2001 + index).padStart(5, "0")}`;
      const customerId = customerIds[(index * 7) % customerIds.length];
      const lineCount = 1 + (index % 3);
      const lines = [];
      let totalAmount = 0;

      for (let line = 0; line < lineCount; line += 1) {
        const product = productRecords[(index * 3 + line * 7) % productRecords.length];
        const quantity = 1 + ((index + line) % 3);
        const unitPrice = product.unitPrice;
        totalAmount += quantity * unitPrice;
        lines.push({ product, quantity, unitPrice });
      }

      const [order] = await conn.execute(
        "INSERT INTO orders (store_id, customer_id, order_number, order_date, status, total_amount) VALUES (?, ?, ?, ?, ?, ?)",
        [storeId, customerId, orderNumber, orderDate, statusFor(index), totalAmount.toFixed(2)],
      );

      for (const line of lines) {
        await conn.execute(
          "INSERT INTO order_items (order_id, product_id, category_id, quantity, unit_price) VALUES (?, ?, ?, ?, ?)",
          [
            order.insertId,
            line.product.id,
            categoryIds.get(line.product.category),
            line.quantity,
            line.unitPrice,
          ],
        );
      }
    }

    // Provision one separate, initially empty guest-testing workspace when
    // credentials are configured in backend/.env. Existing guest data is kept.
    const guestEmail = process.env.GUEST_EMAIL?.trim();
    const guestPassword = process.env.GUEST_PASSWORD;
    const guestName = process.env.GUEST_NAME?.trim() || "CommercePulse Guest";
    if (guestEmail && guestPassword) {
      const [guestRows] = await conn.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [
        guestEmail,
      ]);
      let guestUserId = guestRows[0]?.id;
      if (!guestUserId) {
        const guestHash = await bcrypt.hash(guestPassword, 12);
        const [created] = await conn.execute(
          "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
          [guestName, guestEmail, guestHash],
        );
        guestUserId = created.insertId;
      }
      const [guestStores] = await conn.execute(
        "SELECT id FROM stores WHERE owner_id = ? ORDER BY id LIMIT 1",
        [guestUserId],
      );
      if (!guestStores.length) {
        await conn.execute(
          "INSERT INTO stores (owner_id, name, currency, timezone) VALUES (?, ?, ?, ?)",
          [guestUserId, "Your Store", "USD", "Asia/Baghdad"],
        );
      }
      console.log(`Guest testing account is ready: ${guestEmail}`);
      console.log("Guest workspace data was preserved.");
    } else {
      console.log(
        "Guest account not provisioned. Set GUEST_EMAIL and GUEST_PASSWORD in backend/.env to enable it.",
      );
    }

    await conn.commit();
    console.log("CommercePulse demo data refreshed successfully.");
    console.log(
      `Demo store: Nexa Market | ${categories.length} categories | ${products.length} products | ${customers.length} customers | 120 orders`,
    );
    console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
    await pool.end();
  }
};

run().catch((error) => {
  console.error("Failed to seed CommercePulse demo data:", error);
  process.exit(1);
});
