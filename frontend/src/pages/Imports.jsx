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
  LockKeyhole,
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
  ["status", "Optional", "completed, processing, shipped, cancelled, refunded or returned"],
];
export default function Imports() {
  const { storeId, t, isDemo } = useApp();
  const input = useRef(null);
  const [type, setType] = useState("products"),
    [file, setFile] = useState(null),
    [preview, setPreview] = useState(null),
    [history, setHistory] = useState([]),
    [busy, setBusy] = useState(false),
    [drag, setDrag] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(null);
  const load = () =>
    storeId &&
    api
      .get(`/imports?storeId=${storeId}`)
      .then((r) => setHistory(r.data))
      .catch(() => {});
  useEffect(() => {
    load();
  }, [storeId]);
  const choose = (f) => {
    if (f) {
      setFile(f);
      setPreview(null);
      setDone(null);
      setError("");
    }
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
      const r = await api.post("/imports/preview", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPreview(r.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await api.post("/imports/confirm", { token: preview.token });
      setDone(r.data);
      setPreview(null);
      setFile(null);
      load();
    } catch (e) {
      setError(e.message);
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
          sample.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","),
      ],
      { type: "text/csv;charset=utf-8;" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `commercepulse-${guideText}-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <PageHeading
        eyebrow="DATA MANAGEMENT"
        title="Bring your data to life."
        description="Import products or sales, validate every row, and turn your data into actionable insights."
      />
      {isDemo && (
        <div className="readonly-notice import-readonly-notice">
          <LockKeyhole size={17} />
          <span>
            This demo account is read-only. You can review the import guide and previous import
            history, but uploading, analyzing, or importing files is disabled.
          </span>
        </div>
      )}
      <div className="import-type-switch">
        <button
          type="button"
          className={type === "products" ? "active" : ""}
          onClick={() => {
            setType("products");
            setFile(null);
            setPreview(null);
            setDone(null);
            setError("");
          }}
        >
          <Package size={18} />
          <span>
            <b>{t("Import Products")}</b>
            <small>{t("Upload your product catalog")}</small>
          </span>
        </button>
        <button
          type="button"
          className={type === "orders" ? "active" : ""}
          onClick={() => {
            setType("orders");
            setFile(null);
            setPreview(null);
            setDone(null);
            setError("");
          }}
        >
          <ShoppingCart size={18} />
          <span>
            <b>{t("Import Orders / Sales")}</b>
            <small>{t("Upload order and sales line items")}</small>
          </span>
        </button>
      </div>
      <div className="import-layout">
        <section className="panel import-main">
          <SectionTitle
            title={type === "products" ? t("Upload product catalog") : t("Upload sales data")}
            sub={
              type === "products"
                ? t("Import products into your store catalog.")
                : t("Import orders with one row per product line.")
            }
          />
          {!isDemo && (
            <div
              className={`drop-zone ${drag ? "dragging" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                choose(e.dataTransfer.files[0]);
              }}
            >
              <input
                ref={input}
                type="file"
                accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                hidden
                onChange={(e) => choose(e.target.files[0])}
              />
              <div className="upload-symbol">
                <UploadCloud size={25} />
              </div>
              <h3>{t("Drop your file here")}</h3>
              <p>
                {t("or")}{" "}
                <button
                  className="inline-link"
                  type="button"
                  onClick={() => input.current?.click()}
                >
                  {t("browse files")}
                </button>{" "}
                {t("from your device")}
              </p>
              <small>{t("CSV / Excel (.xlsx) · Maximum 8 MB")}</small>
              {file && (
                <div className="selected-file">
                  <FileSpreadsheet size={18} />
                  <div>
                    <b>{file.name}</b>
                    <small>{(file.size / 1024).toFixed(1)} KB</small>
                  </div>
                  <button type="button" onClick={() => setFile(null)}>
                    {t("Remove")}
                  </button>
                </div>
              )}
            </div>
          )}
          {!isDemo && (
            <>
              {error && <div className="alert-error">{error}</div>}
              {done && (
                <div className="success-banner">
                  <CheckCircle2 />
                  <div>
                    <b>{t("Import completed successfully")}</b>
                    <span>
                      {done.insertedRows} {t("rows imported")} · {done.skippedRows}{" "}
                      {t("skipped as duplicates")}
                    </span>
                  </div>
                </div>
              )}
              {!preview ? (
                <div className="import-actions">
                  <div>
                    <b>{t("Before you upload")}</b>
                    <span>
                      {t(
                        "Check the required columns below, then analyze your file before importing.",
                      )}
                    </span>
                    <div className="import-template-links">
                      <button className="inline-link" type="button" onClick={downloadTemplate}>
                        <Download size={14} />
                        {t("Download sample CSV template")}
                      </button>
                      <a
                        className="inline-link"
                        href={`/templates/commercepulse-${guideText}-template.xlsx`}
                        download
                      >
                        <Download size={14} />
                        {t("Download Excel template")}
                      </a>
                    </div>
                  </div>
                  <button className="primary-btn" disabled={!file || busy} onClick={upload}>
                    {busy ? t("Analyzing file…") : t("Analyze file")}{" "}
                    <ArrowRight className="directional-arrow" size={16} />
                  </button>
                </div>
              ) : (
                <div className="preview-area">
                  <div className="preview-head">
                    <div>
                      <div className="eyebrow">{t("IMPORT PREVIEW")}</div>
                      <h3>{preview.filename}</h3>
                    </div>
                    <button className="secondary-btn" onClick={() => setPreview(null)}>
                      {t("Start over")}
                    </button>
                  </div>
                  <div className="preview-stats">
                    <div>
                      <b>{preview.totalRows}</b>
                      <span>{t("Total rows")}</span>
                    </div>
                    <div className="good">
                      <b>{preview.validRows}</b>
                      <span>{t("Valid rows")}</span>
                    </div>
                    <div className="bad">
                      <b>{preview.invalidRows}</b>
                      <span>{t("Invalid rows")}</span>
                    </div>
                    <div>
                      <b>{preview.duplicateRows}</b>
                      <span>{t("Duplicates")}</span>
                    </div>
                  </div>
                  <div className="mapping-tags">
                    <b>{t("Detected columns")}</b>
                    {Object.entries(preview.mapping).map(([k, v]) => (
                      <span key={k}>
                        {k}: <strong>{v}</strong>
                      </span>
                    ))}
                  </div>
                  {preview.errors.length > 0 && (
                    <div className="validation-box">
                      <b>
                        <AlertTriangle size={15} />
                        {t("Review validation issues")}
                      </b>
                      {preview.errors.slice(0, 5).map((e) => (
                        <p key={e.row}>
                          {t("Row")} {e.row}: {e.errors.join(" · ")}
                        </p>
                      ))}
                    </div>
                  )}
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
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
                          ).map((h) => (
                            <th key={h}>{t(h)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {preview.preview.map((r, i) => (
                          <tr key={i}>
                            {type === "products" ? (
                              <>
                                <td>{r.name}</td>
                                <td>{r.sku || "—"}</td>
                                <td>{r.category}</td>
                                <td>{r.price}</td>
                                <td>{r.stock}</td>
                              </>
                            ) : (
                              <>
                                <td>{r.orderId}</td>
                                <td>{r.orderDate}</td>
                                <td>{r.customerName}</td>
                                <td>{r.productName}</td>
                                <td>{r.category}</td>
                                <td>{r.quantity}</td>
                                <td>{r.unitPrice}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="confirm-row">
                    <span>
                      {preview.validRows}{" "}
                      {t("valid records ready. Invalid records will not be imported.")}
                    </span>
                    <button
                      className="primary-btn"
                      disabled={!preview.validRows || busy}
                      onClick={confirm}
                    >
                      {busy ? t("Importing…") : t("Confirm import")} <CheckCircle2 size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
        <aside className="import-aside">
          <div className="panel format-card">
            <div className="format-icon">
              <FileCheck2 size={20} />
            </div>
            <h3>{t("Import guide")}</h3>
            <p>
              {type === "products"
                ? t("Use one row per product. The first worksheet in an Excel workbook is read.")
                : t(
                    "Use one row per product line. Repeat the same order_id when an order contains multiple products.",
                  )}
            </p>
            <div className="import-guide-table">
              <table>
                <thead>
                  <tr>
                    <th>{t("Column")}</th>
                    <th>{t("Required")}</th>
                    <th>{t("Expected value")}</th>
                  </tr>
                </thead>
                <tbody>
                  {columns.map(([name, required, desc]) => (
                    <tr key={name}>
                      <td>
                        <code>{name}</code>
                      </td>
                      <td>{t(required)}</td>
                      <td>{t(desc)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul>
              <li>
                <CheckCircle2 />
                {t("Column detection")}
              </li>
              <li>
                <CheckCircle2 />
                {t("Data validation")}
              </li>
              <li>
                <CheckCircle2 />
                {t("Duplicate protection")}
              </li>
              <li>
                <CheckCircle2 />
                {t("Transaction-safe import")}
              </li>
            </ul>
          </div>
          <div className="panel history-card">
            <SectionTitle title={t("Import history")} sub={t("Recent file activity")} />
            <div className="history-list">
              {history.slice(0, 5).map((h) => (
                <div className="history-item" key={h.id}>
                  <div className="history-file">
                    <FileSpreadsheet size={17} />
                  </div>
                  <div>
                    <b>{h.filename}</b>
                    <small>
                      {new Date(h.created_at).toLocaleDateString(
                        document.documentElement.lang === "ar" ? "ar-IQ" : "en-US",
                      )}{" "}
                      · {h.imported_rows || 0} {t("imported")}
                    </small>
                  </div>
                  <span className={`status-pill ${h.status}`}>{t(h.status)}</span>
                </div>
              ))}
              {!history.length && (
                <EmptyState
                  title={t("No imports yet")}
                  description={t("Your completed imports will be listed here.")}
                />
              )}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
