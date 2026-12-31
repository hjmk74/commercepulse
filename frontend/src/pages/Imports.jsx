import { useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FileCheck2,
  Package,
  ShoppingCart,
  Download,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import api from "../services/api";
import { PageHeading, SectionTitle, EmptyState } from "../components/Ui";

const productColumns = [
  ["name", "Required", "Product name"],
  ["sku", "Optional", "Unique product code"],
  ["category", "Required", "Product category"],
  ["price", "Required", "Non-negative decimal price"],
  ["stock", "Required", "Whole number, zero or more"],
];

const orderColumns = [
  ["order_id", "Required", "Same ID for all items in one order"],
  ["order_date", "Required", "Date such as 2026-12-30"],
  ["customer_name", "Required", "Customer full name"],
  ["customer_email", "Optional", "Customer email"],
  ["product_name", "Required", "Product name"],
  ["category", "Required", "Product category"],
  ["quantity", "Required", "Positive whole number"],
  ["unit_price", "Required", "Non-negative decimal price"],
  [
    "status",
    "Optional",
    "completed, processing, shipped, cancelled, refunded or returned",
  ],
];

export default function Imports() {
  const { storeId, t } = useApp();
  const input = useRef(null);
  const [type, setType] = useState("products");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const load = () => {
    if (!storeId) return;
    api
      .get(`/imports?storeId=${storeId}`)
      .then((response) => setHistory(response.data))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, [storeId]);

  const choose = (selectedFile) => {
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(null);
      setDone(null);
      setError("");
    }
  };

  const resetForType = (nextType) => {
    setType(nextType);
    setFile(null);
    setPreview(null);
    setDone(null);
    setError("");
    if (input.current) input.current.value = "";
  };

  const upload = async () => {
    if (!file) return;

    setBusy(true);
    setError("");
    const body = new FormData();
    body.append("file", file);
    body.append("storeId", storeId);
    body.append("importType", type);

    try {
      const response = await api.post("/imports/preview", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPreview(response.data);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    if (!preview?.token) return;

    setBusy(true);
    setError("");
    try {
      const response = await api.post("/imports/confirm", {
        token: preview.token,
      });
      setDone(response.data);
      setPreview(null);
      setFile(null);
      if (input.current) input.current.value = "";
      load();
    } catch (confirmError) {
      setError(confirmError.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = type === "products" ? productColumns : orderColumns;
  const guideText = type === "products" ? "products" : "orders";

  const downloadTemplate = () => {
    const headers =
      type === "products"
        ? ["name", "sku", "category", "price", "stock"]
        : [
            "order_id",
            "order_date",
            "customer_name",
            "customer_email",
            "product_name",
            "category",
            "quantity",
            "unit_price",
            "status",
          ];

    const sample =
      type === "products"
        ? ["Wireless Mouse", "CP-MOU-001", "Electronics", "24.99", "35"]
        : [
            "CP-ORD-001",
            "2026-12-30",
            "Sara Ahmed",
            "sara@example.com",
            "Wireless Mouse",
            "Electronics",
            "2",
            "24.99",
            "completed",
          ];

    const blob = new Blob(
      [
        "\uFEFF" +
          headers.join(",") +
          "\n" +
          sample
            .map((value) => `"${String(value).replace(/"/g, '""')}"`)
            .join(","),
      ],
      { type: "text/csv;charset=utf-8;" },
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `commercepulse-${guideText}-template.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeading
        eyebrow="DATA MANAGEMENT"
        title="Bring your data to life."
        description="Import products or sales, validate every row, and turn your data into actionable insights."
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          aria-pressed={type === "products"}
          onClick={() => resetForType("products")}
          className={`flex min-w-0 items-center gap-3 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
            type === "products"
              ? "border-[var(--accent)] bg-[var(--accent)]/10 shadow-sm"
              : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"
          }`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--accent-strong)]">
            <Package size={19} />
          </span>
          <span className="min-w-0">
            <b className="block text-sm font-bold text-[var(--text)]">
              {t("Import Products")}
            </b>
            <small className="mt-1 block text-xs text-[var(--muted)]">
              {t("Upload your product catalog")}
            </small>
          </span>
        </button>

        <button
          type="button"
          aria-pressed={type === "orders"}
          onClick={() => resetForType("orders")}
          className={`flex min-w-0 items-center gap-3 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
            type === "orders"
              ? "border-[var(--accent)] bg-[var(--accent)]/10 shadow-sm"
              : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"
          }`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--accent-strong)]">
            <ShoppingCart size={19} />
          </span>
          <span className="min-w-0">
            <b className="block text-sm font-bold text-[var(--text)]">
              {t("Import Orders / Sales")}
            </b>
            <small className="mt-1 block text-xs text-[var(--muted)]">
              {t("Upload order and sales line items")}
            </small>
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 2xl:grid-cols-12">
        <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm sm:p-5 2xl:col-span-8">
          <SectionTitle
            title={
              type === "products"
                ? t("Upload product catalog")
                : t("Upload sales data")
            }
            sub={
              type === "products"
                ? t("Import products into your store catalog.")
                : t("Import orders with one row per product line.")
            }
          />

          <div
            className={`mt-5 rounded-2xl border-2 border-dashed p-5 text-center transition sm:p-8 ${
              drag
                ? "border-[var(--accent)] bg-[var(--accent)]/10"
                : "border-[var(--line)] bg-[var(--surface-muted)]/50"
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDrag(false);
              choose(event.dataTransfer.files[0]);
            }}
          >
            <input
              ref={input}
              type="file"
              accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={(event) => choose(event.target.files[0])}
            />

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--accent-strong)] shadow-sm">
              <UploadCloud size={25} />
            </div>
            <h3 className="mt-4 text-base font-bold text-[var(--text)]">
              {t("Drop your file here")}
            </h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t("or")}{" "}
              <button
                className="font-semibold text-[var(--accent-strong)] underline-offset-4 hover:underline"
                type="button"
                onClick={() => input.current?.click()}
              >
                {t("browse files")}
              </button>{" "}
              {t("from your device")}
            </p>
            <small className="mt-2 block text-xs text-[var(--muted)]">
              {t("CSV / Excel (.xlsx) · Maximum 8 MB")}
            </small>

            {file && (
              <div className="mx-auto mt-5 flex max-w-xl items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-left">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] text-[var(--accent-strong)]">
                  <FileSpreadsheet size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-sm text-[var(--text)]">
                    {file.name}
                  </b>
                  <small className="text-xs text-[var(--muted)]">
                    {(file.size / 1024).toFixed(1)} KB
                  </small>
                </div>
                <button
                  type="button"
                  aria-label={t("Remove")}
                  onClick={() => {
                    setFile(null);
                    if (input.current) input.current.value = "";
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-500"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {done && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
              <div className="min-w-0">
                <b className="block text-sm">
                  {t("Import completed successfully")}
                </b>
                <span className="mt-1 block text-sm">
                  {done.insertedRows} {t("rows imported")} · {done.skippedRows}{" "}
                  {t("skipped as duplicates")}
                </span>
              </div>
            </div>
          )}

          {!preview ? (
            <div className="mt-5 flex flex-col gap-4 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <b className="block text-sm font-bold text-[var(--text)]">
                  {t("Before you upload")}
                </b>
                <span className="mt-1 block max-w-xl text-xs leading-5 text-[var(--muted)]">
                  {t(
                    "Check the required columns below, then analyze your file before importing.",
                  )}
                </span>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                  <button
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-strong)] hover:underline"
                    type="button"
                    onClick={downloadTemplate}
                  >
                    <Download size={14} />
                    {t("Download sample CSV template")}
                  </button>
                  <a
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-strong)] hover:underline"
                    href={`/templates/commercepulse-${guideText}-template.xlsx`}
                    download
                  >
                    <Download size={14} />
                    {t("Download Excel template")}
                  </a>
                </div>
              </div>
              <button
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-sm font-bold text-[#24321c] shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
                disabled={!file || busy}
                onClick={upload}
                type="button"
              >
                {busy ? t("Analyzing file…") : t("Analyze file")}
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="mt-5 border-t border-[var(--line)] pt-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold tracking-[0.15em] text-[var(--accent-strong)]">
                    {t("IMPORT PREVIEW")}
                  </div>
                  <h3 className="mt-1 break-all text-base font-bold text-[var(--text)]">
                    {preview.filename}
                  </h3>
                </div>
                <button
                  className="inline-flex h-9 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)]"
                  onClick={() => setPreview(null)}
                  type="button"
                >
                  {t("Start over")}
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  [t("Total rows"), preview.totalRows, "normal"],
                  [t("Valid rows"), preview.validRows, "good"],
                  [t("Invalid rows"), preview.invalidRows, "bad"],
                  [t("Duplicates"), preview.duplicateRows, "normal"],
                ].map(([label, value, tone]) => (
                  <div
                    key={label}
                    className={`rounded-xl border p-3 ${
                      tone === "good"
                        ? "border-emerald-500/20 bg-emerald-500/10"
                        : tone === "bad"
                          ? "border-red-500/20 bg-red-500/10"
                          : "border-[var(--line)] bg-[var(--surface-muted)]"
                    }`}
                  >
                    <b className="block text-xl font-bold text-[var(--text)]">
                      {value}
                    </b>
                    <span className="mt-1 block text-xs text-[var(--muted)]">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <b className="text-xs font-bold text-[var(--text)]">
                  {t("Detected columns")}
                </b>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Object.entries(preview.mapping).map(([key, value]) => (
                    <span
                      className="rounded-lg border border-[var(--line)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs text-[var(--muted)]"
                      key={key}
                    >
                      {key}:{" "}
                      <strong className="text-[var(--text)]">{value}</strong>
                    </span>
                  ))}
                </div>
              </div>

              {preview.errors.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-amber-700 dark:text-amber-300">
                  <b className="flex items-center gap-2 text-sm">
                    <AlertTriangle size={15} />
                    {t("Review validation issues")}
                  </b>
                  <div className="mt-2 space-y-1">
                    {preview.errors.slice(0, 5).map((item) => (
                      <p className="text-xs leading-5" key={item.row}>
                        {t("Row")} {item.row}: {item.errors.join(" · ")}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--line)]">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead className="bg-[var(--surface-muted)]">
                    <tr className="text-[10px] font-bold tracking-wider text-[var(--muted)]">
                      {(type === "products"
                        ? ["Product", "SKU", "Category", "Price", "Stock"]
                        : [
                            "Order ID",
                            "Date",
                            "Customer",
                            "Product",
                            "Category",
                            "Qty",
                            "Unit price",
                          ]
                      ).map((heading) => (
                        <th className="px-3 py-3" key={heading}>
                          {t(heading)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {preview.preview.map((row, index) => (
                      <tr className="text-[var(--text)]" key={index}>
                        {type === "products" ? (
                          <>
                            <td className="px-3 py-3">{row.name}</td>
                            <td className="px-3 py-3">{row.sku || "—"}</td>
                            <td className="px-3 py-3">{row.category}</td>
                            <td className="px-3 py-3">{row.price}</td>
                            <td className="px-3 py-3">{row.stock}</td>
                          </>
                        ) : (
                          <>
                            <td className="px-3 py-3">{row.orderId}</td>
                            <td className="px-3 py-3">{row.orderDate}</td>
                            <td className="px-3 py-3">{row.customerName}</td>
                            <td className="px-3 py-3">{row.productName}</td>
                            <td className="px-3 py-3">{row.category}</td>
                            <td className="px-3 py-3">{row.quantity}</td>
                            <td className="px-3 py-3">{row.unitPrice}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-[var(--line)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs leading-5 text-[var(--muted)]">
                  {preview.validRows}{" "}
                  {t(
                    "valid records ready. Invalid records will not be imported.",
                  )}
                </span>
                <button
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-sm font-bold text-[#24321c] shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!preview.validRows || busy}
                  onClick={confirm}
                  type="button"
                >
                  {busy ? t("Importing…") : t("Confirm import")}
                  <CheckCircle2 size={16} />
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="min-w-0 space-y-5 2xl:col-span-4">
          <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm sm:p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--accent-strong)]">
              <FileCheck2 size={20} />
            </div>
            <h3 className="mt-3 text-base font-bold text-[var(--text)]">
              {t("Import guide")}
            </h3>
            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              {type === "products"
                ? t(
                    "Use one row per product. The first worksheet in an Excel workbook is read.",
                  )
                : t(
                    "Use one row per product line. Repeat the same order_id when an order contains multiple products.",
                  )}
            </p>

            <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--line)]">
              <table className="w-full min-w-[340px] border-collapse text-left text-xs">
                <thead className="bg-[var(--surface-muted)] text-[var(--muted)]">
                  <tr>
                    <th className="px-2.5 py-2.5 font-bold">{t("Column")}</th>
                    <th className="px-2.5 py-2.5 font-bold">{t("Required")}</th>
                    <th className="px-2.5 py-2.5 font-bold">
                      {t("Expected value")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {columns.map(([name, required, description]) => (
                    <tr className="align-top text-[var(--text)]" key={name}>
                      <td className="px-2.5 py-2.5">
                        <code className="rounded bg-[var(--surface-muted)] px-1.5 py-1 text-[11px]">
                          {name}
                        </code>
                      </td>
                      <td className="px-2.5 py-2.5 text-[var(--muted)]">
                        {t(required)}
                      </td>
                      <td className="px-2.5 py-2.5 leading-5 text-[var(--muted)]">
                        {t(description)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 2xl:grid-cols-1">
              {[
                "Column detection",
                "Data validation",
                "Duplicate protection",
                "Transaction-safe import",
              ].map((item) => (
                <li
                  className="flex items-center gap-2 text-xs font-medium text-[var(--muted)]"
                  key={item}
                >
                  <CheckCircle2
                    size={15}
                    className="shrink-0 text-emerald-500"
                  />
                  {t(item)}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm sm:p-5">
            <SectionTitle
              title={t("Import history")}
              sub={t("Recent file activity")}
            />
            <div className="mt-4 space-y-1">
              {history.slice(0, 5).map((item) => (
                <div
                  className="flex min-w-0 items-center gap-3 rounded-xl px-2 py-3"
                  key={item.id}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] text-[var(--accent-strong)]">
                    <FileSpreadsheet size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="block truncate text-xs font-semibold text-[var(--text)]">
                      {item.filename}
                    </b>
                    <small className="mt-1 block text-[11px] text-[var(--muted)]">
                      {new Date(item.created_at).toLocaleDateString(
                        document.documentElement.lang === "ar"
                          ? "ar-IQ"
                          : "en-US",
                      )}{" "}
                      · {item.imported_rows || 0} {t("imported")}
                    </small>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-[10px] font-semibold text-[var(--muted)]">
                    {t(item.status)}
                  </span>
                </div>
              ))}
              {!history.length && (
                <EmptyState
                  title={t("No imports yet")}
                  description={t("Your completed imports will be listed here.")}
                />
              )}
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
