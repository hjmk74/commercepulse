import { useEffect, useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  CalendarDays,
  Download,
  ShoppingBag,
  Wallet,
  Package,
  Users,
  Sparkles,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import api from "../services/api";
import {
  PageHeading,
  MetricCard,
  SectionTitle,
  Currency,
  EmptyState,
} from "../components/Ui";
const colors = [
  "#c6e96a",
  "#31594b",
  "#f18458",
  "#83c9bd",
  "#e7bd78",
  "#8297d8",
];
const presets = [
  ["Last 7 days", 7],
  ["Last 30 days", 30],
  ["Last 90 days", 90],
];
const dateStr = (d) => d.toISOString().slice(0, 10);
export default function Dashboard() {
  const { storeId, stores, user, t, language } = useApp();
  const [range, setRange] = useState(30),
    [data, setData] = useState(null),
    [trends, setTrends] = useState([]),
    [products, setProducts] = useState([]),
    [cats, setCats] = useState([]),
    [orders, setOrders] = useState([]),
    [busy, setBusy] = useState(true),
    [error, setError] = useState("");
  const dates = useMemo(() => {
    const to = new Date(),
      from = new Date();
    from.setDate(to.getDate() - range + 1);
    return { from: dateStr(from), to: dateStr(to) };
  }, [range]);
  useEffect(() => {
    if (!storeId) return;
    setBusy(true);
    const q = `storeId=${storeId}&from=${dates.from}&to=${dates.to}`;
    Promise.allSettled([
      api.get(`/analytics/overview?${q}`),
      api.get(`/analytics/sales-trends?${q}`),
      api.get(`/analytics/products?${q}`),
      api.get(`/analytics/categories?${q}`),
      api.get(`/analytics/recent-orders?storeId=${storeId}`),
    ])
      .then((results) => {
        const [
          overviewResult,
          trendsResult,
          productsResult,
          categoriesResult,
          ordersResult,
        ] = results;
        setData(
          overviewResult.status === "fulfilled"
            ? overviewResult.value.data
            : null,
        );
        setTrends(
          trendsResult.status === "fulfilled" ? trendsResult.value.data : [],
        );
        setProducts(
          productsResult.status === "fulfilled"
            ? productsResult.value.data
            : [],
        );
        setCats(
          categoriesResult.status === "fulfilled"
            ? categoriesResult.value.data
            : [],
        );
        setOrders(
          ordersResult.status === "fulfilled" ? ordersResult.value.data : [],
        );
        const failed = results.find((result) => result.status === "rejected");
        setError(failed ? failed.reason.message : "");
      })
      .finally(() => setBusy(false));
  }, [storeId, dates]);
  const store = stores.find((s) => String(s.id) === String(storeId));
  const downloadReport = async () => {
    try {
      const token = localStorage.getItem("cp_token");
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/reports/export?storeId=${storeId}&from=${dates.from}&to=${dates.to}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!response.ok) throw new Error("Could not export report");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "commercepulse-sales-report.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message);
    }
  };
  const money = (v) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: store?.currency || "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number(v || 0));
  return (
    <>
      <PageHeading
        eyebrow="MONDAY, YOUR BUSINESS AT A GLANCE"
        title={`${t("Good morning")}, ${user?.name?.split(" ")[0] || t("there")}.`}
        description="Here’s what’s happening across your store today."
        action={
          <div className="heading-actions">
            <div className="select-wrap">
              <CalendarDays size={16} />
              <select
                value={range}
                onChange={(e) => setRange(Number(e.target.value))}
                aria-label={t("Date range")}
              >
                {presets.map(([n, v]) => (
                  <option value={v} key={v}>
                    {n}
                  </option>
                ))}
              </select>
              <ChevronDown className="select-chevron" size={15} aria-hidden="true" />
            </div>
            <button className="secondary-btn" onClick={downloadReport}>
              <Download size={15} />
              {t("Export")}
            </button>
          </div>
        }
      />
      {error && (
        <div className="alert-error">
          {error} — {t("API and MySQL are running")}
        </div>
      )}
      {busy ? (
        <div className="loading-grid">
          {[1, 2, 3, 4].map((x) => (
            <div className="skeleton" key={x} />
          ))}
        </div>
      ) : (
        <>
          <div className="metrics-grid">
            <MetricCard
              label="Total revenue"
              value={money(data?.revenue)}
              change={data?.growth}
              icon={Wallet}
              accent="metric-lime"
            />
            <MetricCard
              label="Total orders"
              value={Number(data?.orders || 0).toLocaleString()}
              change={data?.growth}
              icon={ShoppingBag}
            />
            <MetricCard
              label="Average order value"
              value={money(data?.aov)}
              change={data?.growth}
              icon={Sparkles}
            />
            <MetricCard
              label="Products sold"
              value={Number(data?.units || 0).toLocaleString()}
              change={data?.growth}
              icon={Package}
            />
          </div>
          <div className="dashboard-grid">
            <section className="panel revenue-panel">
              <SectionTitle
                title="Revenue overview"
                sub="Your store’s daily revenue performance"
                action={
                  <span className="chart-legend">
                    <i />
                    {t("Revenue")}
                  </span>
                }
              />
              <div className="chart-summary">
                <strong>{money(data?.revenue)}</strong>
                <span>
                  <ArrowRight className="directional-arrow" size={14} />{" "}
                  {Number(data?.growth || 0).toFixed(1)}%{" "}
                  <small>{t("vs previous period")}</small>
                </span>
              </div>
              {trends.length ? (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={trends}
                      margin={{ top: 15, right: 8, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="revenueFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#bfe65c"
                            stopOpacity={0.38}
                          />
                          <stop
                            offset="100%"
                            stopColor="#bfe65c"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 5"
                        vertical={false}
                        stroke="var(--line)"
                      />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(v) =>
                          new Date(v).toLocaleDateString(
                            language === "ar" ? "ar-IQ" : "en-US",
                            {
                              month: "short",
                              day: "numeric",
                            },
                          )
                        }
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: "var(--muted)" }}
                        minTickGap={28}
                      />
                      <YAxis
                        tickFormatter={(v) => `$${v}`}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: "var(--muted)" }}
                        width={48}
                      />
                      <Tooltip
                        formatter={(v) => [money(v), t("Revenue")]}
                        labelFormatter={(v) =>
                          new Date(v).toLocaleDateString(
                            language === "ar" ? "ar-IQ" : "en-US",
                          )
                        }
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#7b9e35"
                        strokeWidth={2.5}
                        fill="url(#revenueFill)"
                        animationDuration={900}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  title="No sales in this period"
                  description="Import a sales CSV to see your revenue trend."
                />
              )}
            </section>
            <section className="panel category-panel">
              <SectionTitle
                title="Sales by category"
                sub="Revenue contribution"
              />
              <div className="donut-wrap">
                {cats.length ? (
                  <>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={cats}
                          dataKey="revenue"
                          nameKey="name"
                          innerRadius="64%"
                          outerRadius="88%"
                          paddingAngle={3}
                          stroke="none"
                        >
                          {cats.map((c, i) => (
                            <Cell key={c.id} fill={colors[i % colors.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => money(v)} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="donut-center">
                      <b>{cats.length}</b>
                      <span>{t("Categories")}</span>
                    </div>
                  </>
                ) : (
                  <EmptyState
                    title="No category data"
                    description="Your category breakdown will appear here."
                  />
                )}
              </div>
              <div className="category-legend">
                {cats.slice(0, 5).map((c, i) => (
                  <div key={c.id}>
                    <i style={{ background: colors[i % colors.length] }} />
                    <span>{c.name}</span>
                    <b>{money(c.revenue)}</b>
                  </div>
                ))}
              </div>
            </section>
            <section className="panel products-panel">
              <SectionTitle
                title="Top products"
                sub="Best performers by revenue"
                action={
                  <a className="text-link" href="/products">
                    {t("View all")}
                    <ArrowRight className="directional-arrow" size={14} />
                  </a>
                }
              />
              <div className="product-ranking">
                {products.slice(0, 5).map((p, i) => (
                  <div className="ranking-row" key={p.id}>
                    <span className="rank-num">0{i + 1}</span>
                    <div
                      className="product-thumb"
                      style={{ background: colors[i % colors.length] }}
                    >
                      {p.name.slice(0, 1)}
                    </div>
                    <div className="ranking-name">
                      <b>{p.name}</b>
                      <small>
                        {p.category || "Uncategorized"} · {p.units} sold
                      </small>
                    </div>
                    <div className="ranking-revenue">
                      <b>{money(p.revenue)}</b>
                      <small>{t("Revenue")}</small>
                    </div>
                  </div>
                ))}
              </div>
              {!products.length && (
                <EmptyState
                  title="No products yet"
                  description="Product performance appears after importing orders."
                />
              )}
            </section>
            <section className="panel orders-panel">
              <SectionTitle
                title="Recent orders"
                sub="The latest activity in your store"
                action={
                  <a className="text-link" href="/orders">
                    {t("All orders")}
                    <ArrowRight className="directional-arrow" size={14} />
                  </a>
                }
              />
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>{t("ORDER")}</th>
                      <th>{t("CUSTOMER")}</th>
                      <th>{t("DATE")}</th>
                      <th>{t("STATUS")}</th>
                      <th>{t("AMOUNT")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id}>
                        <td className="order-id">#{o.order_number}</td>
                        <td>{o.customer}</td>
                        <td>
                          {new Date(o.order_date).toLocaleDateString(
                            language === "ar" ? "ar-IQ" : "en-US",
                            {
                              month: "short",
                              day: "numeric",
                            },
                          )}
                        </td>
                        <td>
                          <span className={`status-pill ${o.status}`}>
                            {t(o.status)}
                          </span>
                        </td>
                        <td className="amount-cell">{money(o.total_amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!orders.length && (
                  <EmptyState
                    title="No orders yet"
                    description="Your recent orders will show up here."
                  />
                )}
              </div>
            </section>
          </div>
          <div className="insight-strip">
            <div className="insight-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <b>{t("Your data tells a story.")}</b>
              <span>
                {t(
                  "Explore sales analytics to uncover product trends and category opportunities.",
                )}
              </span>
            </div>
            <a href="/analytics">
              {t("Explore insights")}
              <ArrowRight className="directional-arrow" size={15} />
            </a>
          </div>
        </>
      )}
    </>
  );
}
