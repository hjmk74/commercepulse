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
import {
  PageHeading,
  SectionTitle,
  Currency,
  EmptyState,
} from "../components/Ui";
const assetUrl = (value) => {
  if (!value) return "";
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  const base = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");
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
        setRows(
          Array.isArray(productsResponse.data) ? productsResponse.data : [],
        );
        setCats(
          Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [],
        );
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load analytics:", err);
          setError(
            "We couldn't load analytics. Please check your connection and try again.",
          );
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
    <div className="w-full min-w-0">
      <PageHeading
        eyebrow="PERFORMANCE INTELLIGENCE"
        title="Understand what moves."
        description="Explore product and category performance across your selected period."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <input
              className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
            />
            <span>{t("to")}</span>
            <input
              className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              type="date"
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
        }
      />

      {error && (
        <div
          className="my-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="metrics-grid compact-metrics my-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm flex min-h-[125px] min-w-0 flex-col justify-center gap-2.5 p-5 sm:min-h-[150px] sm:p-6">
          <div className="metric-copy flex w-full min-w-0 flex-col items-start gap-2">
            <span className="text-[var(--muted)] block text-base font-medium leading-6">
              {t("Categories tracked")}
            </span>
            <b className="text-[var(--text)] block max-w-full text-[30px] font-bold leading-tight [overflow-wrap:anywhere] sm:text-[34px]">
              {cats.length}
            </b>
            <small className="text-[var(--muted)] block text-sm leading-6">
              {t("With sales activity")}
            </small>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm flex min-h-[125px] min-w-0 flex-col justify-center gap-2.5 p-5 sm:min-h-[150px] sm:p-6">
          <div className="metric-copy flex w-full min-w-0 flex-col items-start gap-2">
            <span className="text-[var(--muted)] block text-base font-medium leading-6">
              {t("Products ranked")}
            </span>
            <b className="text-[var(--text)] block max-w-full text-[30px] font-bold leading-tight [overflow-wrap:anywhere] sm:text-[34px]">
              {rows.length}
            </b>
            <small className="text-[var(--muted)] block text-sm leading-6">
              {t("By net sales value")}
            </small>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm flex min-h-[125px] min-w-0 flex-col justify-center gap-2.5 p-5 sm:min-h-[150px] sm:p-6">
          <div className="metric-copy flex w-full min-w-0 flex-col items-start gap-2">
            <span className="text-[var(--muted)] block text-base font-medium leading-6">
              {t("Top category")}
            </span>
            <b className="text-[var(--text)] small-value block max-w-full text-[22px] font-bold leading-snug [overflow-wrap:anywhere] sm:text-2xl">
              {cats[0]?.name || "—"}
            </b>
            <small className="text-[var(--muted)] block text-sm leading-6">
              {cats[0] ? (
                <Currency value={cats[0].revenue} />
              ) : (
                t("Awaiting data")
              )}
            </small>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm flex min-h-[125px] min-w-0 flex-col justify-center gap-2.5 p-5 sm:min-h-[150px] sm:p-6">
          <div className="metric-copy flex w-full min-w-0 flex-col items-start gap-2">
            <span className="text-[var(--muted)] block text-base font-medium leading-6">
              {t("Top product")}
            </span>
            <b className="text-[var(--text)] small-value block max-w-full text-[22px] font-bold leading-snug [overflow-wrap:anywhere] sm:text-2xl">
              {rows[0]?.name || "—"}
            </b>
            <small className="text-[var(--muted)] block text-sm leading-6">
              {rows[0] ? (
                <Currency value={rows[0].revenue} />
              ) : (
                t("Awaiting data")
              )}
            </small>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm overflow-hidden min-w-0 p-4 sm:p-6">
        <SectionTitle
          title="Product performance"
          sub="Revenue and units sold, ranked by revenue"
        />
        <div className="w-full overflow-x-auto overscroll-x-contain analytics-performance-table min-w-0">
          <table className="w-full min-w-[680px] table-fixed border-collapse">
            <thead>
              <tr>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("PRODUCT")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("CATEGORY")}
                </th>
                <th className="text-center">{t("UNITS SOLD")}</th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("REVENUE")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("CONTRIBUTION")}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr
                  className="transition hover:bg-[var(--surface-muted)]/60"
                  key={r.id}
                >
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    <div className="flex min-w-0 items-center gap-3">
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <b className="font-bold text-[var(--text)]">{r.name}</b>
                    </div>
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    {r.category || "—"}
                  </td>
                  <td className="text-center align-middle tabular-nums">
                    {r.units}
                  </td>
                  <td className="whitespace-nowrap font-semibold tabular-nums text-[var(--text)]">
                    <Currency value={r.revenue} />
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    <div className="h-2 min-w-16 overflow-hidden rounded-full bg-[var(--surface-muted)]">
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
          {busy && (
            <p className="mt-3 text-sm text-[var(--muted)]">
              {t("Loading analytics...")}
            </p>
          )}
          {!busy && !error && !rows.length && (
            <EmptyState
              title={t("No performance data yet")}
              description={t(
                "Import orders to generate your first product and category insights.",
              )}
            />
          )}
        </div>
      </div>

      <div className="category-cards mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cats.map((c, i) => (
          <div
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm flex flex-col gap-2 min-w-0 p-5 sm:p-6"
            key={c.id}
          >
            <span>{String(i + 1).padStart(2, "0")} / CATEGORY</span>
            <h3 className="text-lg font-bold text-[var(--text)]">{c.name}</h3>
            <b className="font-bold text-[var(--text)]">
              <Currency value={c.revenue} />
            </b>
            <small className="text-xs text-[var(--muted)]">
              {c.units} units sold
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Orders() {
  const { storeId, t } = useApp();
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
      items: current.items.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  const addItem = () =>
    setForm((current) => ({
      ...current,
      items: [...current.items, { productId: "", quantity: 1, unitPrice: "" }],
    }));
  const total = form.items.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  );
  const createOrder = async (event) => {
    event.preventDefault();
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
    `${r.order_number} ${r.customer} ${r.status}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        eyebrow="STORE ACTIVITY"
        title="Every order, in one place."
        description="A clear view of the transactions powering your business."
        action={
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={openCreate}
          >
            <Plus size={17} />
            {t("Create order")}
          </button>
        }
      />
      {error && !open && (
        <div
          className="my-3 rounded-xl border px-4 py-3 text-sm border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          role="alert"
        >
          {error}
        </div>
      )}
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <SectionTitle
            title="All orders"
            sub={`${rows.length} ${t("orders in this store")}`}
          />
          <div className="flex min-h-10 min-w-0 items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-[var(--muted)]">
            <Search size={15} />
            <input
              className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("Search orders or customers")}
            />
          </div>
        </div>
        <div className="w-full overflow-x-auto overscroll-x-contain orders-table-scroll">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("ORDER")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("CUSTOMER")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("ORDER DATE")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("STATUS")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("ORDER TOTAL")}
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr
                  className="transition hover:bg-[var(--surface-muted)]/60"
                  key={o.id}
                >
                  <td className="font-semibold text-[var(--accent)]">
                    #{o.order_number}
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    {o.customer}
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    {new Date(o.order_date).toLocaleDateString(
                      document.documentElement.lang === "ar"
                        ? "ar-IQ"
                        : "en-US",
                    )}
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    <select
                      className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)] min-h-9 max-w-full rounded-lg px-2"
                      value={o.status}
                      onChange={async (e) => {
                        try {
                          await api.patch(`/orders/${o.id}/status`, {
                            status: e.target.value,
                          });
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
                  <td className="whitespace-nowrap font-semibold tabular-nums text-[var(--text)]">
                    <Currency value={o.total_amount} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <EmptyState
              title={t("No matching orders")}
              description={t(
                "Create an order manually or import a sales file.",
              )}
              action={
                !search ? (
                  <button
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
                    type="button"
                    onClick={openCreate}
                  >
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
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) setOpen(false);
          }}
        >
          <section
            className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:p-7 order-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-order-title"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                  {t("STORE ACTIVITY")}
                </span>
                <h2
                  className="text-xl font-bold text-[var(--text)]"
                  id="create-order-title"
                >
                  {t("Create order")}
                </h2>
                <p className="text-sm leading-6 text-[var(--muted)]">
                  {t("Add a customer and one or more products.")}
                </p>
              </div>
              <button
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)] transition hover:bg-[var(--surface-muted)]"
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("Close")}
              >
                <X size={19} />
              </button>
            </div>
            <form onSubmit={createOrder}>
              <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                {t("Customer name")}
                <input
                  className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  required
                  minLength={2}
                  maxLength={160}
                  value={form.customerName}
                  onChange={(e) =>
                    setForm({ ...form, customerName: e.target.value })
                  }
                  placeholder={t("Customer name")}
                  list="order-customers"
                />
                <datalist id="order-customers">
                  {customers.map((c) => (
                    <option key={c.id} value={c.name} />
                  ))}
                </datalist>
              </label>
              <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                {t("Customer email (optional)")}
                <input
                  className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) =>
                    setForm({ ...form, customerEmail: e.target.value })
                  }
                  placeholder="customer@example.com"
                />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                  {t("Order date")}
                  <input
                    className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    type="date"
                    required
                    value={form.orderDate}
                    onChange={(e) =>
                      setForm({ ...form, orderDate: e.target.value })
                    }
                  />
                </label>
                <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                  {t("Status")}
                  <select
                    className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option value="completed">{t("Completed")}</option>
                    <option value="processing">{t("Processing")}</option>
                    <option value="shipped">{t("Shipped")}</option>
                  </select>
                </label>
              </div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <b className="font-bold text-[var(--text)]">
                  {t("Order items")}
                </b>
                <button
                  className="text-sm font-semibold text-[var(--accent)] hover:underline"
                  type="button"
                  onClick={addItem}
                >
                  {t("Add another product")}
                </button>
              </div>
              {form.items.map((item, index) => (
                <div
                  className="grid grid-cols-1 items-end gap-3 rounded-xl border border-[var(--line)] p-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
                  key={index}
                >
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                    {t("Products")}
                    <select
                      className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                      required
                      value={item.productId}
                      onChange={(e) => {
                        const product = products.find(
                          (p) => String(p.id) === e.target.value,
                        );
                        setItem(index, {
                          productId: e.target.value,
                          unitPrice:
                            item.unitPrice || String(product?.price ?? 0),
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
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                    {t("Qty")}
                    <input
                      className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={item.quantity}
                      onChange={(e) =>
                        setItem(index, { quantity: e.target.value })
                      }
                    />
                  </label>
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                    {t("Unit price")}
                    <input
                      className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={item.unitPrice}
                      onChange={(e) =>
                        setItem(index, { unitPrice: e.target.value })
                      }
                    />
                  </label>
                  {form.items.length > 1 && (
                    <button
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)] transition hover:bg-[var(--surface-muted)] self-end"
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          items: form.items.filter((_, i) => i !== index),
                        })
                      }
                      aria-label={t("Remove item")}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
              {!products.length && (
                <div className="my-3 rounded-xl border px-4 py-3 text-sm border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                  {t("Add a product before creating an order.")}
                </div>
              )}
              <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4 text-base">
                <span>{t("Order total")}</span>
                <strong>
                  <Currency value={total} />
                </strong>
              </div>
              {error && (
                <div
                  className="my-3 rounded-xl border px-4 py-3 text-sm border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                  role="alert"
                >
                  {error}
                </div>
              )}
              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[var(--line)] pt-5">
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={busy}
                >
                  {t("Cancel")}
                </button>
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  type="submit"
                  disabled={busy || !products.length}
                >
                  {busy ? t("Creating…") : t("Create order")}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

export function Products() {
  const { storeId, t } = useApp();
  const [rows, setRows] = useState([]),
    [search, setSearch] = useState("");
  const [open, setOpen] = useState(false),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const [editing, setEditing] = useState(null),
    [form, setForm] = useState({
      name: "",
      sku: "",
      category: "",
      price: 0,
      stock: 0,
    });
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
    `${p.name} ${p.category || ""} ${p.sku || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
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
    if (!deleteTarget) return;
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
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={startCreate}
          >
            <Plus size={17} />
            {t("Add product")}
          </button>
        }
      />
      {error && !open && (
        <div
          className="my-3 rounded-xl border px-4 py-3 text-sm border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          role="alert"
        >
          {error}
        </div>
      )}
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <SectionTitle
            title="Products"
            sub={`${rows.length} ${t("products in your catalog")}`}
          />
          <div className="flex min-h-10 min-w-0 items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-[var(--muted)]">
            <Search size={15} />
            <input
              className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("Find a product")}
            />
          </div>
        </div>
        <div className="w-full overflow-x-auto overscroll-x-contain products-table-scroll">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("PRODUCT")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("CATEGORY")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("SKU")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("PRODUCT ID")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("PRICE")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("STOCK")}
                </th>
                <th className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--muted)]">
                  {t("ACTIONS")}
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr
                  className="transition hover:bg-[var(--surface-muted)]/60"
                  key={p.id}
                >
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    <div className="flex min-w-0 items-center gap-3">
                      {p.image_url ? (
                        <img
                          className="h-10 w-10 rounded-lg object-cover"
                          src={assetUrl(p.image_url)}
                          alt={p.name}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextSibling?.classList.add(
                              "image-failed",
                            );
                          }}
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] font-bold text-[var(--accent)]">
                          {p.name?.[0]?.toUpperCase() || "P"}
                        </div>
                      )}
                      <b className="font-bold text-[var(--text)]">{p.name}</b>
                    </div>
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    {p.category || "—"}
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    {p.sku || "—"}
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    PRD-{String(p.id).padStart(5, "0")}
                  </td>
                  <td className="whitespace-nowrap font-semibold tabular-nums text-[var(--text)]">
                    <Currency value={p.price} />
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    {Number(p.stock ?? 0).toLocaleString()}
                  </td>
                  <td className="border-b border-[var(--line)] px-4 py-3 align-middle text-[var(--text)]">
                    <div className="flex items-center gap-2">
                      <button
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)] transition hover:bg-[var(--surface-muted)]"
                        type="button"
                        onClick={() => startEdit(p)}
                        title={t("Edit product")}
                        aria-label={t("Edit product")}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)] transition hover:bg-[var(--surface-muted)] text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        type="button"
                        onClick={() => deleteProduct(p)}
                        title={t("Delete product")}
                        aria-label={t("Delete product")}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <EmptyState
              title={t(
                search ? "No products found" : "Your catalog is waiting",
              )}
              description={t(
                search
                  ? "Try another search."
                  : "Add your first product or import valid product data.",
              )}
              action={
                !search ? (
                  <button
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
                    type="button"
                    onClick={startCreate}
                  >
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
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <section
            className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:p-7"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                  {t("PRODUCT CATALOG")}
                </span>
                <h2
                  className="text-xl font-bold text-[var(--text)]"
                  id="product-modal-title"
                >
                  {editing ? t("Edit product") : t("Add product")}
                </h2>
                <p className="text-sm leading-6 text-[var(--muted)]">
                  {editing
                    ? t("Update this item in your store catalog.")
                    : t("Add an item to your store catalog.")}
                </p>
              </div>
              <button
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)] transition hover:bg-[var(--surface-muted)]"
                type="button"
                onClick={closeModal}
                aria-label={t("Close")}
              >
                <X size={19} />
              </button>
            </div>
            <form onSubmit={saveProduct}>
              <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                {t("Product name")}
                <input
                  className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  autoFocus
                  required
                  minLength={2}
                  maxLength={180}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t("e.g. Wireless headphones")}
                />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                  {t("SKU")}
                  <input
                    className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    maxLength={80}
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder={t("Optional SKU")}
                  />
                </label>
                <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                  {t("Category")}
                  <input
                    className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    maxLength={100}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    placeholder={t("e.g. Electronics")}
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                  {t("Price")}
                  <input
                    className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                  />
                </label>
                <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
                  {t("Stock quantity")}
                  <input
                    className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                  />
                </label>
              </div>
              {error && (
                <div
                  className="my-3 rounded-xl border px-4 py-3 text-sm border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                  role="alert"
                >
                  {error}
                </div>
              )}
              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[var(--line)] pt-5">
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  {t("Cancel")}
                </button>
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? t("Saving…") : t("Save product")}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting)
              setDeleteTarget(null);
          }}
        >
          <section
            className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:p-7 max-w-md text-center"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            aria-describedby="delete-product-description"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-300">
              <Trash2 size={23} />
            </div>
            <h2
              className="text-xl font-bold text-[var(--text)]"
              id="delete-product-title"
            >
              {t("Are you sure you want to delete this product?")}
            </h2>
            <p id="delete-product-description">
              {t("This action cannot be undone.")}
            </p>
            <div className="my-4 rounded-lg bg-[var(--surface-muted)] px-3 py-2 font-semibold">
              {deleteTarget.name}
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[var(--line)] pt-5">
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                {t("Cancel")}
              </button>
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 danger-confirm-btn"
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
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("cp_token")}`,
          },
        },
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
      <div className="my-6 flex flex-col gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white">
          <FileBarChart2 size={25} />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)] text-white/70">
            {t("SALES PERFORMANCE REPORT")}
          </div>
          <h2>{t("Your store. Your numbers. Your next move.")}</h2>
          <p className="text-sm leading-6 text-[var(--muted)]">
            {t(
              "Generate a date-scoped CSV report from the actual order records in your selected store.",
            )}
          </p>
        </div>
      </div>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm p-5 sm:p-7">
        <SectionTitle
          title={t("Configure your report")}
          sub={t("Choose the period you want to analyze.")}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
            {t("Start date")}
            <input
              className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
            {t("End date")}
            <input
              className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
        </div>
        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <b className="font-bold text-[var(--text)]">
              {t("Sales trend export")}
            </b>
            <span>{t("Daily revenue and distinct order count · CSV")}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              onClick={() => exportReport("csv")}
            >
              <Download size={16} />
              {t("Download CSV")}
            </button>
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              onClick={() => exportReport("xlsx")}
            >
              <Download size={16} />
              {t("Download Excel")}
            </button>
          </div>
        </div>
        {exportError && (
          <div
            className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            role="alert"
          >
            {exportError}
          </div>
        )}
        <p className="mt-3 text-sm text-[var(--muted)]">
          {t("Download your report as CSV or Excel for further analysis.")}
        </p>
      </div>
    </>
  );
}
export function Settings() {
  const { user, setUser, stores, storeId, setStores, selectStore, t } =
    useApp();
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
        <div className="my-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          <span>{message}</span>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm flex min-w-0 flex-col gap-3 p-5 sm:p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--accent)]">
            <Store />
          </div>
          <h3 className="text-lg font-bold text-[var(--text)]">
            {t("Profile information")}
          </h3>
          <p className="text-sm leading-6 text-[var(--muted)]">
            {t("Keep your account details up to date.")}
          </p>
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
            {t("Full name")}
            <input
              className="min-h-10 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
            {t("Email address")}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={save}
          >
            <Save size={15} />
            {t("Save changes")}
          </button>
        </section>
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm flex min-w-0 flex-col gap-3 p-5 sm:p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--accent)]">
            <LockKeyhole />
          </div>
          <h3 className="text-lg font-bold text-[var(--text)]">
            {t("Security")}
          </h3>
          <p className="text-sm leading-6 text-[var(--muted)]">
            {t("Change your password to keep your workspace secure.")}
          </p>
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
            {t("Current password")}
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
            {t("New password")}
            <input
              type="password"
              minLength="8"
              value={newPassword}
              onChange={(e) => setNew(e.target.value)}
            />
          </label>
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
            onClick={password}
            disabled={!currentPassword || newPassword.length < 8}
          >
            {t("Update password")}
          </button>
        </section>
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm flex min-w-0 flex-col gap-3 p-5 sm:p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--accent)]">
            <ShoppingBag />
          </div>
          <h3 className="text-lg font-bold text-[var(--text)]">
            {t("Store management")}
          </h3>
          <p className="text-sm leading-6 text-[var(--muted)]">
            You currently have {stores.length} store(s) connected.
          </p>
          <div className="my-2 flex flex-col gap-2">
            {stores.map((s) => (
              <div key={s.id}>
                <b className="font-bold text-[var(--text)]">{s.name}</b>
                <small className="text-xs text-[var(--muted)]">
                  {s.currency} · Store #{s.id}
                </small>
              </div>
            ))}
          </div>
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[var(--text)]">
            {t("Create another store")}
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Your next store"
            />
          </label>
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={storeName.trim().length < 2}
            onClick={create}
          >
            {t("Create store")}
          </button>
        </section>
      </div>
    </>
  );
}
