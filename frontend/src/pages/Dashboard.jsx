import { useEffect, useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import {
  CalendarDays,
  Download,
  ShoppingBag,
  Wallet,
  Package,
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

const dateStr = (date) => date.toISOString().slice(0, 10);

export default function Dashboard() {
  const { storeId, stores, user, t, language } = useApp();
  const [range, setRange] = useState(30);
  const [data, setData] = useState(null);
  const [trends, setTrends] = useState([]);
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [orders, setOrders] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  const dates = useMemo(() => {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - range + 1);
    return { from: dateStr(from), to: dateStr(to) };
  }, [range]);

  useEffect(() => {
    if (!storeId) {
      setBusy(false);
      return;
    }

    setBusy(true);
    const query = `storeId=${storeId}&from=${dates.from}&to=${dates.to}`;

    Promise.allSettled([
      api.get(`/analytics/overview?${query}`),
      api.get(`/analytics/sales-trends?${query}`),
      api.get(`/analytics/products?${query}`),
      api.get(`/analytics/categories?${query}`),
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

  const store = stores.find((item) => String(item.id) === String(storeId));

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
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "commercepulse-sales-report.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (downloadError) {
      setError(downloadError.message);
    }
  };

  const money = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: store?.currency || "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number(value || 0));

  return (
    <>
      <PageHeading
        eyebrow="MONDAY, YOUR BUSINESS AT A GLANCE"
        title={`${t("Good morning")}, ${user?.name?.split(" ")[0] || t("there")}.`}
        description="Here’s what’s happening across your store today."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] shadow-sm">
              <CalendarDays
                size={16}
                className="shrink-0 text-[var(--muted)]"
              />
              <select
                value={range}
                onChange={(event) => setRange(Number(event.target.value))}
                aria-label={t("Date range")}
                className="h-full cursor-pointer appearance-none bg-transparent pr-5 outline-none"
              >
                {presets.map(([name, value]) => (
                  <option value={value} key={value}>
                    {t(name)}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 text-[var(--muted)]"
                size={14}
                aria-hidden="true"
              />
            </div>
            <button
              type="button"
              onClick={downloadReport}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] shadow-sm transition hover:border-[var(--accent)] hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Download size={15} />
              {t("Export")}
            </button>
          </div>
        }
      />

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-300"
        >
          {error} — {t("API and MySQL are running")}
        </div>
      )}

      {busy ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              className="h-32 animate-pulse rounded-2xl border border-[var(--line)] bg-[var(--surface-muted)]"
              key={item}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

          <div className="mt-5 grid grid-cols-1 items-start gap-5 2xl:grid-cols-12">
            <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm sm:p-5 2xl:col-span-8">
              <SectionTitle
                title="Revenue overview"
                sub="Your store’s daily revenue performance"
                action={
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
                    <i className="h-2 w-2 rounded-full bg-[#bfe65c]" />
                    {t("Revenue")}
                  </span>
                }
              />

              <div className="mb-3 mt-5 flex flex-wrap items-end justify-between gap-3">
                <strong className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
                  {money(data?.revenue)}
                </strong>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--positive)]">
                  <ArrowRight size={14} />
                  {Number(data?.growth || 0).toFixed(1)}%
                  <small className="font-normal text-[var(--muted)]">
                    {t("vs previous period")}
                  </small>
                </span>
              </div>

              {trends.length ? (
                <div className="h-[260px] w-full min-w-0 sm:h-[300px]">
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
                        tickFormatter={(value) =>
                          new Date(value).toLocaleDateString(
                            language === "ar" ? "ar-IQ" : "en-US",
                            { month: "short", day: "numeric" },
                          )
                        }
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: "var(--muted)" }}
                        minTickGap={28}
                      />
                      <YAxis
                        tickFormatter={(value) => `$${value}`}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: "var(--muted)" }}
                        width={48}
                      />
                      <Tooltip
                        formatter={(value) => [money(value), t("Revenue")]}
                        labelFormatter={(value) =>
                          new Date(value).toLocaleDateString(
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

            <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm sm:p-5 2xl:col-span-4">
              <SectionTitle
                title="Sales by category"
                sub="Revenue contribution"
              />
              <div className="relative mx-auto mt-3 h-[220px] w-full max-w-[300px]">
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
                          {cats.map((category, index) => (
                            <Cell
                              key={category.id}
                              fill={colors[index % colors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => money(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <b className="text-2xl font-bold text-[var(--text)]">
                        {cats.length}
                      </b>
                      <span className="text-xs text-[var(--muted)]">
                        {t("Categories")}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <EmptyState
                      title="No category data"
                      description="Your category breakdown will appear here."
                    />
                  </div>
                )}
              </div>
              <div className="mt-3 space-y-3">
                {cats.slice(0, 5).map((category, index) => (
                  <div
                    className="flex min-w-0 items-center gap-2 text-sm"
                    key={category.id}
                  >
                    <i
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: colors[index % colors.length] }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[var(--muted)]">
                      {category.name}
                    </span>
                    <b className="shrink-0 font-semibold text-[var(--text)]">
                      {money(category.revenue)}
                    </b>
                  </div>
                ))}
              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm sm:p-5 2xl:col-span-5">
              <SectionTitle
                title="Top products"
                sub="Best performers by revenue"
                action={
                  <a
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-strong)] transition hover:opacity-75"
                    href="/products"
                  >
                    {t("View all")}
                    <ArrowRight size={14} />
                  </a>
                }
              />
              <div className="mt-4 space-y-1">
                {products.slice(0, 5).map((product, index) => (
                  <div
                    className="flex min-w-0 items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-[var(--surface-muted)]"
                    key={product.id}
                  >
                    <span className="w-5 shrink-0 text-xs font-bold text-[var(--muted)]">
                      0{index + 1}
                    </span>
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-[#233126]"
                      style={{ background: colors[index % colors.length] }}
                    >
                      {product.name.slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <b className="block truncate text-sm font-semibold text-[var(--text)]">
                        {product.name}
                      </b>
                      <small className="mt-0.5 block truncate text-xs text-[var(--muted)]">
                        {product.category || "Uncategorized"} · {product.units}{" "}
                        {t("sold")}
                      </small>
                    </div>
                    <div className="shrink-0 text-right">
                      <b className="block text-sm font-semibold text-[var(--text)]">
                        {money(product.revenue)}
                      </b>
                      <small className="text-xs text-[var(--muted)]">
                        {t("Revenue")}
                      </small>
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

            <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm sm:p-5 2xl:col-span-7">
              <SectionTitle
                title="Recent orders"
                sub="The latest activity in your store"
                action={
                  <a
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-strong)] transition hover:opacity-75"
                    href="/orders"
                  >
                    {t("All orders")}
                    <ArrowRight size={14} />
                  </a>
                }
              />
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[10px] font-bold tracking-[0.12em] text-[var(--muted)]">
                      <th className="px-2 py-3">{t("ORDER")}</th>
                      <th className="px-2 py-3">{t("CUSTOMER")}</th>
                      <th className="px-2 py-3">{t("DATE")}</th>
                      <th className="px-2 py-3">{t("STATUS")}</th>
                      <th className="px-2 py-3 text-right">{t("AMOUNT")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {orders.slice(0, 5).map((order) => (
                      <tr
                        className="text-[var(--text)] transition hover:bg-[var(--surface-muted)]"
                        key={order.id}
                      >
                        <td className="whitespace-nowrap px-2 py-3 font-semibold">
                          #{order.order_number}
                        </td>
                        <td className="max-w-[150px] truncate px-2 py-3">
                          {order.customer}
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-[var(--muted)]">
                          {new Date(order.order_date).toLocaleDateString(
                            language === "ar" ? "ar-IQ" : "en-US",
                            { month: "short", day: "numeric" },
                          )}
                        </td>
                        <td className="px-2 py-3">
                          <span className="inline-flex whitespace-nowrap rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]">
                            {t(order.status)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-right font-semibold">
                          {money(order.total_amount)}
                        </td>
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

          <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-muted)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c6e96a]/30 text-[#496326]">
                <Sparkles size={18} />
              </div>
              <div className="min-w-0">
                <b className="block text-sm font-bold text-[var(--text)]">
                  {t("Your data tells a story.")}
                </b>
                <span className="mt-1 block text-sm leading-6 text-[var(--muted)]">
                  {t(
                    "Explore sales analytics to uncover product trends and category opportunities.",
                  )}
                </span>
              </div>
            </div>
            <a
              href="/analytics"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[var(--accent-strong)] transition hover:opacity-75"
            >
              {t("Explore insights")}
              <ArrowRight size={15} />
            </a>
          </div>
        </>
      )}
    </>
  );
}
