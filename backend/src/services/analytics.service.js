import { pool } from "../config/db.js";
import { AppError } from "../utils/http.js";
async function assertStoreOwner(userId, storeId) {
  const [rows] = await pool.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
    Number(storeId),
    userId,
  ]);
  if (!rows.length) throw new AppError("Store not found.", 404);
}
const eligible = "o.status IN ('completed','processing','shipped')";
function filters(q, alias = "o") {
  const clauses = [
    `${alias}.store_id=?`,
    `${alias}.${"order_date"} >= ?`,
    `${alias}.order_date < DATE_ADD(?, INTERVAL 1 DAY)`,
    eligible,
  ];
  const values = [Number(q.storeId), q.from, q.to];
  if (q.categoryId) {
    clauses.push("oi.category_id=?");
    values.push(Number(q.categoryId));
  }
  return { clauses, values };
}
export async function overview(userId, q) {
  const [stores] = await pool.execute("SELECT id FROM stores WHERE id=? AND owner_id=?", [
    Number(q.storeId),
    userId,
  ]);
  if (!stores.length) return null;
  const f = filters(q);
  const join = `FROM orders o JOIN order_items oi ON oi.order_id=o.id`;
  const where = f.clauses.join(" AND ");
  const [k] = await pool.query(
    `SELECT COALESCE(SUM(oi.quantity*oi.unit_price),0) revenue, COUNT(DISTINCT o.id) orders, COALESCE(SUM(oi.quantity),0) units, COUNT(DISTINCT o.customer_id) customers FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE ${where}`,
    f.values,
  );
  const [prev] = await pool.query(
    `SELECT COALESCE(SUM(oi.quantity*oi.unit_price),0) revenue FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE o.store_id=? AND o.order_date >= DATE_SUB(?, INTERVAL DATEDIFF(?,?) + 1 DAY) AND o.order_date < ? AND ${eligible}`,
    [Number(q.storeId), q.from, q.to, q.from, q.from],
  );
  const revenue = Number(k[0].revenue || 0),
    previous = Number(prev[0].revenue || 0);
  return {
    revenue,
    orders: Number(k[0].orders),
    units: Number(k[0].units),
    customers: Number(k[0].customers),
    aov: Number(k[0].orders) ? revenue / Number(k[0].orders) : 0,
    growth: previous ? ((revenue - previous) / previous) * 100 : revenue ? 100 : 0,
    previousRevenue: previous,
  };
}
export async function trends(userId, q) {
  await assertStoreOwner(userId, q.storeId);
  const f = filters(q);
  const [rows] = await pool.query(
    `SELECT DATE(o.order_date) AS date, ROUND(SUM(oi.quantity*oi.unit_price),2) AS revenue, COUNT(DISTINCT o.id) AS orders FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE ${f.clauses.join(" AND ")} GROUP BY DATE(o.order_date) ORDER BY DATE(o.order_date)`,
    f.values,
  );
  return rows;
}
export async function products(userId, q) {
  await assertStoreOwner(userId, q.storeId);
  const f = filters(q);
  const [rows] = await pool.query(
    `SELECT p.id,p.name,p.image_url,c.name category,SUM(oi.quantity) units,ROUND(SUM(oi.quantity*oi.unit_price),2) revenue FROM orders o JOIN order_items oi ON oi.order_id=o.id JOIN products p ON p.id=oi.product_id LEFT JOIN categories c ON c.id=p.category_id WHERE ${f.clauses.join(" AND ")} GROUP BY p.id,p.name,p.image_url,c.name ORDER BY revenue DESC LIMIT 12`,
    f.values,
  );
  return rows;
}
export async function categories(userId, q) {
  await assertStoreOwner(userId, q.storeId);
  const f = filters(q);
  const [rows] = await pool.query(
    `SELECT c.id,c.name,ROUND(SUM(oi.quantity*oi.unit_price),2) revenue,SUM(oi.quantity) units FROM orders o JOIN order_items oi ON oi.order_id=o.id JOIN categories c ON c.id=oi.category_id WHERE ${f.clauses.join(" AND ")} GROUP BY c.id,c.name ORDER BY revenue DESC`,
    f.values,
  );
  return rows;
}
export async function recentOrders(userId, q) {
  await assertStoreOwner(userId, q.storeId);
  const [rows] = await pool.execute(
    `SELECT o.id,o.order_number,o.order_date,o.status,o.total_amount,cu.name customer,COUNT(oi.id) line_items FROM orders o JOIN customers cu ON cu.id=o.customer_id LEFT JOIN order_items oi ON oi.order_id=o.id WHERE o.store_id=? GROUP BY o.id,o.order_number,o.order_date,o.status,o.total_amount,cu.name ORDER BY o.order_date DESC LIMIT 8`,
    [Number(q.storeId)],
  );
  return rows;
}
