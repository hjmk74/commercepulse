import { useEffect, useState } from "react";
import {
  Download,
  Search,
  ShoppingBag,
  FileBarChart2,
  Save,
  LockKeyhole,
  Store,
  Plus,
  X,
  Pencil,
  Trash2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import api from "../services/api";
import { PageHeading, SectionTitle, Currency, EmptyState } from "../components/Ui";
const assetUrl = (value) => {
  if (!value) return "";
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  const base = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
    /\/api\/?$/,
    "",
  );
  return `${base}${value.startsWith("/") ? value : `/${value}`}`;
};
const today = () => new Date().toISOString().slice(0, 10),
  month = () => today().slice(0, 8) + "01";
export function Analytics() {
  const { storeId, t } = useApp();
  const [rows, setRows] = useState([]);
  const [cats, setCats] = useState([]);
  const [from, setFrom] = useState(month());
  const [to, setTo] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!storeId) {
      setRows([]);
      setCats([]);
      return;
    }

    let cancelled = false;
    const query = new URLSearchParams({ storeId, from, to }).toString();

    const loadAnalytics = async () => {
      setBusy(true);
      setError("");

      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          api.get(`/analytics/products?${query}`),
          api.get(`/analytics/categories?${query}`),
        ]);

        if (cancelled) return;
        setRows(Array.isArray(productsResponse.data) ? productsResponse.data : []);
        setCats(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : []);
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load analytics:", err);
          setError("We couldn't load analytics. Please check your connection and try again.");
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    };

    loadAnalytics();
    return () => {
      cancelled = true;
    };
  }, [storeId, from, to]);

  const topRevenue = Number(rows[0]?.revenue) || 1;

  return (
    <div className="analytics-page w-full min-w-0">
      <PageHeading
        eyebrow="PERFORMANCE INTELLIGENCE"
        title="Understand what moves."
        description="Explore product and category performance across your selected period."
        action={
          <div className="date-pair">
            <input
              className="date-control"
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
            />
            <span>{t("to")}</span>
            <input
              className="date-control"
              type="date"
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
        }
      />

      {error && (
        <div className="analytics-error" role="alert">
          {error}
        </div>
      )}

      <div className="metrics-grid compact-metrics my-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="metric-card flex min-h-[125px] min-w-0 flex-col justify-center gap-2.5 p-5 sm:min-h-[150px] sm:p-6">
          <div className="metric-copy flex w-full min-w-0 flex-col items-start gap-2">
            <span className="metric-label block text-base font-medium leading-6">
              {t("Categories tracked")}
            </span>
            <b className="metric-value block max-w-full text-[30px] font-bold leading-tight [overflow-wrap:anywhere] sm:text-[34px]">
              {cats.length}
            </b>
            <small className="metric-note block text-sm leading-6">
              {t("With sales activity")}
            </small>
          </div>
        </div>
        <div className="metric-card flex min-h-[125px] min-w-0 flex-col justify-center gap-2.5 p-5 sm:min-h-[150px] sm:p-6">
          <div className="metric-copy flex w-full min-w-0 flex-col items-start gap-2">
            <span className="metric-label block text-base font-medium leading-6">
              {t("Products ranked")}
            </span>
            <b className="metric-value block max-w-full text-[30px] font-bold leading-tight [overflow-wrap:anywhere] sm:text-[34px]">
              {rows.length}
            </b>
            <small className="metric-note block text-sm leading-6">{t("By net sales value")}</small>
          </div>
        </div>
        <div className="metric-card flex min-h-[125px] min-w-0 flex-col justify-center gap-2.5 p-5 sm:min-h-[150px] sm:p-6">
          <div className="metric-copy flex w-full min-w-0 flex-col items-start gap-2">
            <span className="metric-label block text-base font-medium leading-6">
              {t("Top category")}
            </span>
            <b className="metric-value small-value block max-w-full text-[22px] font-bold leading-snug [overflow-wrap:anywhere] sm:text-2xl">
              {cats[0]?.name || "—"}
            </b>
            <small className="metric-note block text-sm leading-6">
              {cats[0] ? <Currency value={cats[0].revenue} /> : t("Awaiting data")}
            </small>
          </div>
        </div>
        <div className="metric-card flex min-h-[125px] min-w-0 flex-col justify-center gap-2.5 p-5 sm:min-h-[150px] sm:p-6">
          <div className="metric-copy flex w-full min-w-0 flex-col items-start gap-2">
            <span className="metric-label block text-base font-medium leading-6">
              {t("Top product")}
            </span>
            <b className="metric-value small-value block max-w-full text-[22px] font-bold leading-snug [overflow-wrap:anywhere] sm:text-2xl">
              {rows[0]?.name || "—"}
            </b>
            <small className="metric-note block text-sm leading-6">
              {rows[0] ? <Currency value={rows[0].revenue} /> : t("Awaiting data")}
            </small>
          </div>
        </div>
      </div>

      <div className="panel data-panel min-w-0 p-4 sm:p-6">
        <SectionTitle title="Product performance" sub="Revenue and units sold, ranked by revenue" />
        <div className="table-scroll analytics-performance-table w-full min-w-0 overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[680px] table-fixed border-collapse">
            <thead>
              <tr>
                <th>{t("PRODUCT")}</th>
                <th>{t("CATEGORY")}</th>
                <th className="text-center">{t("UNITS SOLD")}</th>
                <th>{t("REVENUE")}</th>
                <th>{t("CONTRIBUTION")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td>
                    <div className="table-product">
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <b>{r.name}</b>
                    </div>
                  </td>
                  <td>{r.category || "—"}</td>
                  <td className="text-center align-middle tabular-nums">{r.units}</td>
                  <td className="amount-cell">
                    <Currency value={r.revenue} />
                  </td>
                  <td>
                    <div className="contribution">
                      <i
                        style={{
                          width: `${Math.max(3, (Number(r.revenue) / topRevenue) * 100)}%`,
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {busy && <p className="muted-note">{t("Loading analytics...")}</p>}
          {!busy && !error && !rows.length && (
            <EmptyState
              title={t("No performance data yet")}
              description={t("Import orders to generate your first product and category insights.")}
            />
          )}
        </div>
      </div>

      <div className="category-cards mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cats.map((c, i) => (
          <div className="panel category-stat min-w-0 p-5 sm:p-6" key={c.id}>
            <span>{String(i + 1).padStart(2, "0")} / CATEGORY</span>
            <h3>{c.name}</h3>
            <b>
              <Currency value={c.revenue} />
            </b>
            <small>{c.units} units sold</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Orders() {
  const { storeId, t, isDemo } = useApp();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    orderDate: today(),
    status: "completed",
    items: [{ productId: "", quantity: 1, unitPrice: "" }],
  });
  const loadOrders = async () => {
    if (!storeId) {
      setRows([]);
      return;
    }
    try {
      const response = await api.get(`/orders?storeId=${storeId}`);
      setRows(response.data || []);
    } catch (err) {
      setError(err.message || "Could not load orders.");
    }
  };
  useEffect(() => {
    loadOrders();
  }, [storeId]);
  const openCreate = async () => {
    setError("");
    try {
      const response = await api.get(`/orders/form-data?storeId=${storeId}`);
      setCustomers(response.data.customers || []);
      setProducts(response.data.products || []);
      setForm({
        customerName: "",
        customerEmail: "",
        orderDate: today(),
        status: "completed",
        items: [{ productId: "", quantity: 1, unitPrice: "" }],
      });
      setOpen(true);
    } catch (err) {
      setError(err.message || "Could not load order form.");
    }
  };
  const setItem = (index, patch) =>
    setForm((current) => ({
      ...current,
      items: current.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  const addItem = () =>
    setForm((current) => ({
      ...current,
      items: [...current.items, { productId: "", quantity: 1, unitPrice: "" }],
    }));
  const total = form.items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  );
  const createOrder = async (event) => {
    event.preventDefault();
    if (isDemo) return;
    setError("");
    setBusy(true);
    try {
      await api.post("/orders", {
        storeId: Number(storeId),
        ...form,
        items: form.items.map((i) => ({
          ...i,
          productId: Number(i.productId),
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
        })),
      });
      setOpen(false);
      await loadOrders();
    } catch (err) {
      setError(err.message || "Could not create order.");
    } finally {
      setBusy(false);
    }
  };
  const filtered = rows.filter((r) =>
    `${r.order_number} ${r.customer} ${r.status}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        eyebrow="STORE ACTIVITY"
        title="Every order, in one place."
        description="A clear view of the transactions powering your business."
        action={
          <button className="primary-btn" type="button" onClick={openCreate}>
            <Plus size={17} />
            {t("Create order")}
          </button>
        }
      />
      {error && !open && (
        <div className="product-feedback error" role="alert">
          {error}
        </div>
      )}
      <div className="panel data-panel">
        <div className="table-toolbar">
          <SectionTitle title="All orders" sub={`${rows.length} ${t("orders in this store")}`} />
          <div className="table-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("Search orders or customers")}
            />
          </div>
        </div>
        <div className="table-scroll orders-table-scroll">
          <table>
            <thead>
              <tr>
                <th>{t("ORDER")}</th>
                <th>{t("CUSTOMER")}</th>
                <th>{t("ORDER DATE")}</th>
                <th>{t("STATUS")}</th>
                <th>{t("ORDER TOTAL")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="order-id">#{o.order_number}</td>
                  <td>{o.customer}</td>
                  <td>
                    {new Date(o.order_date).toLocaleDateString(
                      document.documentElement.lang === "ar" ? "ar-IQ" : "en-US",
                    )}
                  </td>
                  <td>
                    <select
                      className="order-status-select"
                      value={o.status}
                      disabled={isDemo}
                      onChange={async (e) => {
                        if (isDemo) return;
                        try {
                          await api.patch(`/orders/${o.id}/status`, { status: e.target.value });
                          await loadOrders();
                        } catch (err) {
                          setError(err.message);
                        }
                      }}
                    >
                      <option value="processing">{t("Processing")}</option>
                      <option value="shipped">{t("Shipped")}</option>
                      <option value="completed">{t("Completed")}</option>
                      <option value="cancelled">{t("Cancelled")}</option>
                      <option value="refunded">{t("Refunded")}</option>
                      <option value="returned">{t("Returned")}</option>
                    </select>
                  </td>
                  <td className="amount-cell">
                    <Currency value={o.total_amount} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <EmptyState
              title={t("No matching orders")}
              description={t("Create an order manually or import a sales file.")}
              action={
                !search ? (
                  <button className="secondary-btn" type="button" onClick={openCreate}>
                    <Plus size={16} />
                    {t("Create your first order")}
                  </button>
                ) : null
              }
            />
          )}
        </div>
      </div>
      {open && (
        <div
          className="product-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) setOpen(false);
          }}
        >
          <section
            className="product-modal order-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-order-title"
          >
            <div className="product-modal-head">
              <div>
                <span className="eyebrow">{t("STORE ACTIVITY")}</span>
                <h2 id="create-order-title">{t("Create order")}</h2>
                <p>{t("Add a customer and one or more products.")}</p>
              </div>
              <button
                className="icon-btn"
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("Close")}
              >
                <X size={19} />
              </button>
            </div>
            <form onSubmit={createOrder}>
              {isDemo && (
                <div className="readonly-notice">
                  <LockKeyhole size={16} />
                  <span>
                    Read-only demo: order details are available for viewing only. Creating orders is
                    disabled.
                  </span>
                </div>
              )}
              <label>
                {t("Customer name")}
                <input
                  disabled={isDemo}
                  required
                  minLength={2}
                  maxLength={160}
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder={t("Customer name")}
                  list="order-customers"
                />
                <datalist id="order-customers">
                  {customers.map((c) => (
                    <option key={c.id} value={c.name} />
                  ))}
                </datalist>
              </label>
              <label>
                {t("Customer email (optional)")}
                <input
                  disabled={isDemo}
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  placeholder="customer@example.com"
                />
              </label>
              <div className="product-form-grid">
                <label>
                  {t("Order date")}
                  <input
                    disabled={isDemo}
                    className="date-control"
                    type="date"
                    required
                    value={form.orderDate}
                    onChange={(e) => setForm({ ...form, orderDate: e.target.value })}
                  />
                </label>
                <label>
                  {t("Status")}
                  <select
                    disabled={isDemo}
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="completed">{t("Completed")}</option>
                    <option value="processing">{t("Processing")}</option>
                    <option value="shipped">{t("Shipped")}</option>
                  </select>
                </label>
              </div>
              <div className="order-items-head">
                <b>{t("Order items")}</b>
                {!isDemo && (
                  <button className="inline-link" type="button" onClick={addItem}>
                    {t("Add another product")}
                  </button>
                )}
              </div>
              {form.items.map((item, index) => (
                <div className="order-item-row" key={index}>
                  <label>
                    {t("Products")}
                    <select
                      disabled={isDemo}
                      required
                      value={item.productId}
                      onChange={(e) => {
                        const product = products.find((p) => String(p.id) === e.target.value);
                        setItem(index, {
                          productId: e.target.value,
                          unitPrice: item.unitPrice || String(product?.price ?? 0),
                        });
                      }}
                    >
                      <option value="">{t("Select product")}</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Qty")}
                    <input
                      disabled={isDemo}
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={item.quantity}
                      onChange={(e) => setItem(index, { quantity: e.target.value })}
                    />
                  </label>
                  <label>
                    {t("Unit price")}
                    <input
                      disabled={isDemo}
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={item.unitPrice}
                      onChange={(e) => setItem(index, { unitPrice: e.target.value })}
                    />
                  </label>
                  {!isDemo && form.items.length > 1 && (
                    <button
                      className="icon-btn remove-order-item"
                      type="button"
                      onClick={() =>
                        setForm({ ...form, items: form.items.filter((_, i) => i !== index) })
                      }
                      aria-label={t("Remove item")}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
              {!products.length && (
                <div className="product-feedback error">
                  {t("Add a product before creating an order.")}
                </div>
              )}
              <div className="order-total-row">
                <span>{t("Order total")}</span>
                <strong>
                  <Currency value={total} />
                </strong>
              </div>
              {error && (
                <div className="product-feedback error" role="alert">
                  {error}
                </div>
              )}
              <div className="product-modal-actions">
                <button
                  className="secondary-btn"
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={busy}
                >
                  {t("Cancel")}
                </button>
                {isDemo ? (
                  <span className="readonly-action-label">
                    <LockKeyhole size={15} />
                    Read only
                  </span>
                ) : (
                  <button className="primary-btn" type="submit" disabled={busy || !products.length}>
                    {busy ? t("Creating…") : t("Create order")}
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

export function Products() {
  const { storeId, t, isDemo } = useApp();
  const [rows, setRows] = useState([]),
    [search, setSearch] = useState("");
  const [open, setOpen] = useState(false),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const [editing, setEditing] = useState(null),
    [form, setForm] = useState({ name: "", sku: "", category: "", price: 0, stock: 0 });
  const [deleteTarget, setDeleteTarget] = useState(null),
    [deleting, setDeleting] = useState(false);
  const loadProducts = async () => {
    if (!storeId) {
      setRows([]);
      return;
    }
    try {
      const response = await api.get(`/products?storeId=${storeId}`);
      setRows(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.message || t("Could not load products."));
    }
  };
  useEffect(() => {
    loadProducts();
  }, [storeId]);
  const filtered = rows.filter((p) =>
    `${p.name} ${p.category || ""} ${p.sku || ""}`.toLowerCase().includes(search.toLowerCase()),
  );
  const closeModal = () => {
    if (saving) return;
    setOpen(false);
    setEditing(null);
    setError("");
    setForm({ name: "", sku: "", category: "", price: 0, stock: 0 });
  };
  const startCreate = () => {
    setEditing(null);
    setForm({ name: "", sku: "", category: "", price: 0, stock: 0 });
    setError("");
    setOpen(true);
  };
  const startEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || "",
      sku: p.sku || "",
      category: p.category || "",
      price: p.price ?? 0,
      stock: p.stock ?? 0,
    });
    setError("");
    setOpen(true);
  };
  const saveProduct = async (event) => {
    event.preventDefault();
    if (isDemo) return;
    setSaving(true);
    setError("");
    try {
      if (editing) await api.put(`/products/${editing.id}`, form);
      else await api.post("/products", { storeId: Number(storeId), ...form });
      await loadProducts();
      setOpen(false);
      setEditing(null);
      setForm({ name: "", sku: "", category: "", price: 0, stock: 0 });
    } catch (err) {
      setError(err.message || t("Could not save product."));
    } finally {
      setSaving(false);
    }
  };
  const deleteProduct = (product) => setDeleteTarget(product);
  const confirmDelete = async () => {
    if (isDemo || !deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      setError(err.message || t("Could not delete product."));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };
  return (
    <>
      <PageHeading
        eyebrow="PRODUCT CATALOG"
        title="The things you sell."
        description="Your store’s product catalog, organized by category."
        action={
          <button className="primary-btn" type="button" onClick={startCreate}>
            <Plus size={17} />
            {t("Add product")}
          </button>
        }
      />
      {error && !open && (
        <div className="product-feedback error" role="alert">
          {error}
        </div>
      )}
      <div className="panel data-panel">
        <div className="table-toolbar">
          <SectionTitle title="Products" sub={`${rows.length} ${t("products in your catalog")}`} />
          <div className="table-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("Find a product")}
            />
          </div>
        </div>
        <div className="table-scroll products-table-scroll">
          <table>
            <thead>
              <tr>
                <th>{t("PRODUCT")}</th>
                <th>{t("CATEGORY")}</th>
                <th>{t("SKU")}</th>
                <th>{t("PRODUCT ID")}</th>
                <th>{t("PRICE")}</th>
                <th>{t("STOCK")}</th>
                <th>{t("ACTIONS")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="table-product">
                      {p.image_url ? (
                        <img
                          className="product-row-image"
                          src={assetUrl(p.image_url)}
                          alt={p.name}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextSibling?.classList.add("image-failed");
                          }}
                        />
                      ) : (
                        <div className="product-thumb">{p.name?.[0]?.toUpperCase() || "P"}</div>
                      )}
                      <b>{p.name}</b>
                    </div>
                  </td>
                  <td>{p.category || "—"}</td>
                  <td>{p.sku || "—"}</td>
                  <td>PRD-{String(p.id).padStart(5, "0")}</td>
                  <td className="amount-cell">
                    <Currency value={p.price} />
                  </td>
                  <td>{Number(p.stock ?? 0).toLocaleString()}</td>
                  <td>
                    <div className="product-row-actions">
                      <button
                        className="icon-btn"
                        type="button"
                        onClick={() => startEdit(p)}
                        title={t("Edit product")}
                        aria-label={t("Edit product")}
                      >
                        <Pencil size={16} />
                      </button>
                      {!isDemo && (
                        <button
                          className="icon-btn danger"
                          type="button"
                          onClick={() => deleteProduct(p)}
                          title={t("Delete product")}
                          aria-label={t("Delete product")}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <EmptyState
              title={t(search ? "No products found" : "Your catalog is waiting")}
              description={t(
                search
                  ? "Try another search."
                  : "Add your first product or import valid product data.",
              )}
              action={
                !search ? (
                  <button className="secondary-btn" type="button" onClick={startCreate}>
                    <Plus size={16} />
                    {t("Add your first product")}
                  </button>
                ) : null
              }
            />
          )}
        </div>
      </div>
      {open && (
        <div
          className="product-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <section
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="product-modal-head">
              <div>
                <span className="eyebrow">{t("PRODUCT CATALOG")}</span>
                <h2 id="product-modal-title">{editing ? t("Edit product") : t("Add product")}</h2>
                <p>
                  {editing
                    ? t("Update this item in your store catalog.")
                    : t("Add an item to your store catalog.")}
                </p>
              </div>
              <button
                className="icon-btn"
                type="button"
                onClick={closeModal}
                aria-label={t("Close")}
              >
                <X size={19} />
              </button>
            </div>
            <form onSubmit={saveProduct}>
              {isDemo && (
                <div className="readonly-notice">
                  <LockKeyhole size={16} />
                  <span>
                    Read-only demo: product details are available for viewing only. Saving changes
                    is disabled.
                  </span>
                </div>
              )}
              <label>
                {t("Product name")}
                <input
                  disabled={isDemo}
                  autoFocus
                  required
                  minLength={2}
                  maxLength={180}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t("e.g. Wireless headphones")}
                />
              </label>
              <div className="product-form-grid">
                <label>
                  {t("SKU")}
                  <input
                    disabled={isDemo}
                    maxLength={80}
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder={t("Optional SKU")}
                  />
                </label>
                <label>
                  {t("Category")}
                  <input
                    disabled={isDemo}
                    maxLength={100}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder={t("e.g. Electronics")}
                  />
                </label>
              </div>
              <div className="product-form-grid">
                <label>
                  {t("Price")}
                  <input
                    disabled={isDemo}
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </label>
                <label>
                  {t("Stock quantity")}
                  <input
                    disabled={isDemo}
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </label>
              </div>
              {error && (
                <div className="product-feedback error" role="alert">
                  {error}
                </div>
              )}
              <div className="product-modal-actions">
                <button
                  className="secondary-btn"
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  {t("Cancel")}
                </button>
                {isDemo ? (
                  <span className="readonly-action-label">
                    <LockKeyhole size={15} />
                    Read only
                  </span>
                ) : (
                  <button className="primary-btn" type="submit" disabled={saving}>
                    {saving ? t("Saving…") : t("Save product")}
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      )}
      {deleteTarget && (
        <div
          className="product-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) setDeleteTarget(null);
          }}
        >
          <section
            className="product-modal confirm-delete-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            aria-describedby="delete-product-description"
          >
            <div className="delete-confirm-icon">
              <Trash2 size={23} />
            </div>
            <h2 id="delete-product-title">{t("Are you sure you want to delete this product?")}</h2>
            <p id="delete-product-description">{t("This action cannot be undone.")}</p>
            <div className="delete-product-name">{deleteTarget.name}</div>
            <div className="product-modal-actions">
              <button
                className="secondary-btn"
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                {t("Cancel")}
              </button>
              <button
                className="primary-btn danger-confirm-btn"
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? t("Deleting…") : t("Delete product")}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export function Reports() {
  const { storeId, t } = useApp();
  const [from, setFrom] = useState(month()),
    [to, setTo] = useState(today());
  const [exportError, setExportError] = useState("");
  const exportReport = async (format) => {
    try {
      setExportError("");
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/reports/export${format === "xlsx" ? ".xlsx" : ""}?storeId=${storeId}&from=${from}&to=${to}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("cp_token")}` } },
      );
      if (!response.ok) throw new Error("Could not export report");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `commercepulse-sales-report.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setExportError(e.message);
    }
  };
  return (
    <>
      <PageHeading
        eyebrow="BUSINESS REPORTING"
        title="Make the numbers useful."
        description="Export a clean sales summary for your next business review."
      />
      <div className="report-hero">
        <div className="report-icon">
          <FileBarChart2 size={25} />
        </div>
        <div>
          <div className="eyebrow light">{t("SALES PERFORMANCE REPORT")}</div>
          <h2>{t("Your store. Your numbers. Your next move.")}</h2>
          <p>
            {t(
              "Generate a date-scoped CSV report from the actual order records in your selected store.",
            )}
          </p>
        </div>
      </div>
      <div className="panel report-config">
        <SectionTitle
          title={t("Configure your report")}
          sub={t("Choose the period you want to analyze.")}
        />
        <div className="report-fields">
          <label>
            {t("Start date")}
            <input
              className="date-control"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            {t("End date")}
            <input
              className="date-control"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
        </div>
        <div className="report-download">
          <div>
            <b>{t("Sales trend export")}</b>
            <span>{t("Daily revenue and distinct order count · CSV")}</span>
          </div>
          <div className="report-export-actions">
            <button className="secondary-btn" type="button" onClick={() => exportReport("csv")}>
              <Download size={16} />
              {t("Download CSV")}
            </button>
            <button className="primary-btn" type="button" onClick={() => exportReport("xlsx")}>
              <Download size={16} />
              {t("Download Excel")}
            </button>
          </div>
        </div>
        {exportError && (
          <div className="alert-error" role="alert">
            {exportError}
          </div>
        )}
        <p className="muted-note">
          {t("Download your report as CSV or Excel for further analysis.")}
        </p>
      </div>
    </>
  );
}
export function Settings() {
  const { user, setUser, stores, storeId, setStores, selectStore, t } = useApp();
  const [name, setName] = useState(user?.name || ""),
    [email, setEmail] = useState(user?.email || ""),
    [currentPassword, setCurrent] = useState(""),
    [newPassword, setNew] = useState(""),
    [storeName, setStoreName] = useState(""),
    [message, setMessage] = useState("");
  const save = async () => {
    try {
      const r = await api.put("/auth/profile", { name, email });
      setUser({ ...user, ...r.data });
      setMessage("Profile updated successfully.");
    } catch (e) {
      setMessage(e.message);
    }
  };
  const password = async () => {
    try {
      await api.put("/auth/password", { currentPassword, newPassword });
      setCurrent("");
      setNew("");
      setMessage("Password updated successfully.");
    } catch (e) {
      setMessage(e.message);
    }
  };
  const create = async () => {
    try {
      const r = await api.post("/stores", { name: storeName });
      setStores([...stores, r.data]);
      selectStore(r.data.id);
      setStoreName("");
      setMessage("Store created and selected.");
    } catch (e) {
      setMessage(e.message);
    }
  };
  return (
    <>
      <PageHeading
        eyebrow="PREFERENCES & ACCOUNT"
        title="Your workspace, your way."
        description="Manage your account, security and store details."
      />
      {message && (
        <div className="success-banner">
          <span>{message}</span>
        </div>
      )}
      <div className="settings-grid">
        <section className="panel settings-card">
          <div className="settings-icon">
            <Store />
          </div>
          <h3>{t("Profile information")}</h3>
          <p>{t("Keep your account details up to date.")}</p>
          <label>
            {t("Full name")}
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            {t("Email address")}
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button className="primary-btn" onClick={save}>
            <Save size={15} />
            {t("Save changes")}
          </button>
        </section>
        <section className="panel settings-card">
          <div className="settings-icon">
            <LockKeyhole />
          </div>
          <h3>{t("Security")}</h3>
          <p>{t("Change your password to keep your workspace secure.")}</p>
          <label>
            {t("Current password")}
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </label>
          <label>
            {t("New password")}
            <input
              type="password"
              minLength="8"
              value={newPassword}
              onChange={(e) => setNew(e.target.value)}
            />
          </label>
          <button
            className="secondary-btn"
            onClick={password}
            disabled={!currentPassword || newPassword.length < 8}
          >
            {t("Update password")}
          </button>
        </section>
        <section className="panel settings-card">
          <div className="settings-icon">
            <ShoppingBag />
          </div>
          <h3>{t("Store management")}</h3>
          <p>You currently have {stores.length} store(s) connected.</p>
          <div className="store-list">
            {stores.map((s) => (
              <div key={s.id}>
                <b>{s.name}</b>
                <small>
                  {s.currency} · Store #{s.id}
                </small>
              </div>
            ))}
          </div>
          <label>
            {t("Create another store")}
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Your next store"
            />
          </label>
          <button className="secondary-btn" disabled={storeName.trim().length < 2} onClick={create}>
            {t("Create store")}
          </button>
        </section>
      </div>
    </>
  );
}
