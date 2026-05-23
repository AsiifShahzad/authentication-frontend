import React from "react";
import { HeartOutlined, MedicineBoxOutlined } from "@ant-design/icons";

const roleOptions = [
  {
    value: "patient",
    title: "Patient",
    icon: HeartOutlined,
    accent: "from-sky-50 via-blue-50 to-indigo-100",
    border: "border-sky-200",
    ring: "ring-sky-200/80",
    iconBg: "bg-sky-500",
  },
  {
    value: "doctor",
    title: "Doctor",
    icon: MedicineBoxOutlined,
    accent: "from-emerald-50 via-teal-50 to-cyan-100",
    border: "border-emerald-200",
    ring: "ring-emerald-200/80",
    iconBg: "bg-emerald-500",
  },
];

export default function RoleSelector({ value, onChange, label, description, error }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm backdrop-blur-sm">
      {(label || description) && (
        <div className="mb-3">
          {label && (
            <p className="m-0 text-sm font-semibold text-slate-900">{label}</p>
          )}
          {description && (
            <p className="m-0 mt-1 text-xs text-slate-500">{description}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {roleOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(option.value)}
              className={[
                "group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                `bg-gradient-to-br ${option.accent}`,
                isSelected
                  ? `${option.border} shadow-lg ${option.ring} ring-2`
                  : "border-slate-200 hover:border-slate-300 hover:shadow-md",
              ].join(" ")}
            >
                <div className="flex items-center gap-3">
                  <div
                    className={[
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-md",
                      option.iconBg,
                    ].join(" ")}
                  >
                    <Icon className="text-lg" />
                  </div>

                  <span className="font-semibold text-slate-900">{option.title}</span>
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <p className="mt-2 text-xs font-medium text-red-500">{error}</p>
      )}
    </div>
  );
}