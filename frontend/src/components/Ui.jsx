import { useApp } from "../context/AppContext";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function PageHeading({ eyebrow, title, description, action }) {
  const { t } = useApp();

  return (
    <div className="mb-[27px] flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end sm:gap-5">
      <div className="min-w-0 max-w-full">
        <div className="mb-[9px] text-[11px] font-bold tracking-[1.4px] text-[#88917f]">
          {t(eyebrow)}
        </div>
        <h1 className="m-0 font-['Manrope',sans-serif] text-[clamp(28px,3vw,38px)] font-bold leading-[1.2] tracking-[-1.4px] text-[var(--ink)]">
          {t(title)}
        </h1>
        <p className="mt-2 text-[15px] leading-[1.6] text-[var(--muted)]">
          {t(description)}
        </p>
      </div>
      {action && (
        <div className="flex w-full max-w-full flex-wrap items-center gap-[9px] sm:w-auto">
          {action}
        </div>
      )}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  change,
  caption,
  icon: Icon,
  accent,
}) {
  const { t } = useApp();
  const up = Number(change) >= 0;
  const isLime = accent === "metric-lime";

  return (
    <motion.div
      className={`min-h-[126px] rounded-[11px] border p-[17px_18px] shadow-[0_4px_16px_rgba(0,0,0,0.012)] ${
        isLime
          ? "border-[#e0edc1] bg-[#eaf5ce] text-[#26382e]"
          : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
      }`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div
        className={`flex items-center justify-between text-[13px] font-medium ${isLime ? "text-[#65754a]" : "text-[var(--muted)]"}`}
      >
        <span>{t(label)}</span>
        <div
          className={`grid h-[29px] w-[29px] place-items-center rounded-lg ${
            isLime
              ? "bg-[#d9eaa9] text-[#3f5a2f]"
              : "bg-[var(--soft)] text-[var(--green)]"
          }`}
        >
          {Icon && <Icon size={17} />}
        </div>
      </div>
      <div
        className={`my-[13px] mb-[9px] font-['Manrope',sans-serif] text-[29px] font-bold leading-tight tracking-[-1px] ${isLime ? "text-[#26382e]" : "text-[var(--ink)]"}`}
      >
        {value}
      </div>
      <div
        className={`flex items-center gap-1.5 text-xs ${isLime ? "text-[#65754a]" : "text-[var(--muted)]"}`}
      >
        <span
          className={`inline-flex items-center font-bold ${up ? "text-[#659b47]" : "text-[#d36d52]"}`}
        >
          {up ? (
            <ArrowRight className="directional-arrow" size={14} />
          ) : (
            <ArrowLeft className="directional-arrow" size={14} />
          )}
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
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="m-0 font-['Manrope',sans-serif] text-[17px] font-bold tracking-[-0.3px] text-[var(--ink)]">
          {t(title)}
        </h3>
        {sub && (
          <p className="mt-[5px] text-[13px] leading-[1.5] text-[var(--muted)]">
            {t(sub)}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  const { t } = useApp();

  return (
    <div className="px-3 py-6 text-center text-[var(--muted)]">
      <div className="text-[23px] text-[#a4c75d]">✳</div>
      <h3 className="my-[7px] mb-1 text-xs font-semibold text-[var(--ink)]">
        {t(title)}
      </h3>
      <p className="m-0 text-[10px]">{t(description)}</p>
      {action && <div className="mt-4">{action}</div>}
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
