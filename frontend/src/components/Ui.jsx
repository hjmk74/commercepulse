import { useApp } from "../context/AppContext";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
export function PageHeading({ eyebrow, title, description, action }) {
  const { t } = useApp();
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{t(eyebrow)}</div>
        <h1>{t(title)}</h1>
        <p>{t(description)}</p>
      </div>
      {action}
    </div>
  );
}
export function MetricCard({ label, value, change, caption, icon: Icon, accent }) {
  const { t } = useApp();
  const up = Number(change) >= 0;
  return (
    <motion.div
      className={`metric-card ${accent || ""}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="metric-top">
        <span>{t(label)}</span>
        <div className="metric-icon">{Icon && <Icon size={17} />}</div>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">
        <span className={up ? "positive" : "negative"}>
          {up ? (
            <ArrowRight className="directional-arrow" size={14} />
          ) : (
            <ArrowLeft className="directional-arrow" size={14} />
          )}{" "}
          {Math.abs(Number(change) || 0).toFixed(1)}%
        </span>
        <span>{t(caption || "vs previous period")}</span>
      </div>
    </motion.div>
  );
}
export function SectionTitle({ title, sub, action }) {
  const { t } = useApp();
  return (
    <div className="section-title">
      <div>
        <h3>{t(title)}</h3>
        {sub && <p>{t(sub)}</p>}
      </div>
      {action}
    </div>
  );
}
export function EmptyState({ title, description, action }) {
  const { t } = useApp();
  return (
    <div className="empty-state">
      <div className="empty-symbol">✳</div>
      <h3>{t(title)}</h3>
      <p>{t(description)}</p>
      {action}
    </div>
  );
}
export function Currency({ value, currency = "USD" }) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}
