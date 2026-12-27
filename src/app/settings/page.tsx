"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  AppSettings,
  AppThemeKey,
  DEFAULT_APP_SETTINGS,
  StaffMember,
  fetchAllStaff,
  fetchAppSettings,
} from "../lib/settings";
import ThermalReceipt from "../components/ThermalReceipt";
import {
  Palette,
  Printer,
  Users,
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  Power,
  Settings,
  Lock,
} from "lucide-react";

const APP_THEMES: { key: AppThemeKey; label: string; swatch: string }[] = [
  { key: "midnight-violet", label: "Midnight Violet (Default)", swatch: "bg-violet-600" },
  { key: "slate-emerald", label: "Slate Emerald", swatch: "bg-emerald-600" },
  { key: "ocean-blue", label: "Ocean Blue", swatch: "bg-blue-600" },
  { key: "light-clean", label: "Light Clean", swatch: "bg-slate-200 border border-slate-400" },
];

const RECEIPT_THEMES = [
  { key: "classic-thermal", label: "Classic Thermal", desc: "Standard dashed mono receipt" },
  { key: "bold-modern", label: "Bold Modern", desc: "Dark header banner & crisp borders" },
  { key: "compact-minimal", label: "Compact Minimal", desc: "Tighter spacing to save paper roll" },
  { key: "boutique-cursive", label: "Boutique Cursive", desc: "Stylish handwritten script font" },
  { key: "elegant-serif", label: "Elegant Serif", desc: "Classic showroom typography" },
  { key: "boxed-invoice", label: "Boxed Invoice", desc: "Full grid borders for clear reading" },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffRole, setNewStaffRole] = useState("Salesman");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    fetchAppSettings().then(setSettings);
    loadStaff();
  }, []);

  const loadStaff = async () => {
    try {
      const list = await fetchAllStaff();
      setStaff(list);
    } catch (err: any) {
      console.error("Failed to load staff:", err.message);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("app_settings")
        .upsert({
          ...settings,
          receipt_attribution: "Software by MithTechX",
          id: 1,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      localStorage.setItem("shree_ji_theme", settings.app_theme);
      window.dispatchEvent(new CustomEvent("shreeji-theme-change", { detail: settings.app_theme }));

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err: any) {
      alert("Error saving settings: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newStaffName.trim();
    if (!clean) return;

    try {
      const { error } = await supabase
        .from("staff")
        .insert([{ name: clean, role: newStaffRole.trim() || "Salesman", is_active: true }]);

      if (error) throw error;

      setNewStaffName("");
      setNewStaffRole("Salesman");
      loadStaff();
    } catch (err: any) {
      alert("Error adding staff: " + err.message);
    }
  };

  const handleToggleStaff = async (member: StaffMember) => {
    try {
      const { error } = await supabase
        .from("staff")
        .update({ is_active: !member.is_active })
        .eq("id", member.id);

      if (error) throw error;
      loadStaff();
    } catch (err: any) {
      alert("Error updating staff: " + err.message);
    }
  };

  const handleDeleteStaff = async (member: StaffMember) => {
    if (!window.confirm(`Remove "${member.name}" from staff list? (Old bills will keep the name.)`)) {
      return;
    }
    try {
      const { error } = await supabase.from("staff").delete().eq("id", member.id);
      if (error) throw error;
      loadStaff();
    } catch (err: any) {
      alert("Error deleting staff: " + err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Settings className="w-6 h-6 text-violet-600" /> Store Settings
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage app theme, thermal receipt design/content, and centralized staff list
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-400 text-white font-bold text-sm rounded-xl shadow flex items-center gap-2 transition"
        >
          {savedNotice ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving..." : savedNotice ? "Saved!" : "Save Theme & Receipt"}
        </button>
      </div>

      {/* 1. APP THEME */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
          <Palette className="w-4 h-4 text-violet-600" /> App Theme
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {APP_THEMES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setSettings((prev) => ({ ...prev, app_theme: t.key }));
                window.dispatchEvent(new CustomEvent("shreeji-theme-change", { detail: t.key }));
              }}
              className={`p-3 rounded-xl border text-left flex items-center gap-3 transition ${
                settings.app_theme === t.key
                  ? "border-violet-600 bg-violet-50 ring-2 ring-violet-200"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className={`w-6 h-6 rounded-full shrink-0 ${t.swatch}`} />
              <span className="text-xs font-bold text-slate-800">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. RECEIPT THEME & CONTENT + LIVE PREVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Printer className="w-4 h-4 text-violet-600" /> Thermal Receipt Theme & Content
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {RECEIPT_THEMES.map((rt) => (
              <button
                key={rt.key}
                type="button"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    receipt_theme: rt.key as AppSettings["receipt_theme"],
                  }))
                }
                className={`p-3 rounded-xl border text-left transition ${
                  settings.receipt_theme === rt.key
                    ? "border-violet-600 bg-violet-50 ring-2 ring-violet-200"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <p className="text-xs font-bold text-slate-900">{rt.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{rt.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Top Blessing Line
              </label>
              <input
                type="text"
                value={settings.receipt_blessing}
                onChange={(e) => setSettings((prev) => ({ ...prev, receipt_blessing: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-slate-50 text-sm text-black"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Store Name
              </label>
              <input
                type="text"
                value={settings.receipt_store_name}
                onChange={(e) => setSettings((prev) => ({ ...prev, receipt_store_name: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-slate-50 text-sm text-black"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Subtitle / Address
              </label>
              <input
                type="text"
                value={settings.receipt_subtitle}
                onChange={(e) => setSettings((prev) => ({ ...prev, receipt_subtitle: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-slate-50 text-sm text-black"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                UPI ID (for QR)
              </label>
              <input
                type="text"
                value={settings.receipt_upi_id}
                onChange={(e) => setSettings((prev) => ({ ...prev, receipt_upi_id: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-slate-50 text-sm text-black"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Footer Message
              </label>
              <input
                type="text"
                value={settings.receipt_footer}
                onChange={(e) => setSettings((prev) => ({ ...prev, receipt_footer: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-slate-50 text-sm text-black"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                Attribution Line <Lock className="w-3 h-3 text-slate-400" />
              </label>
              <input
                type="text"
                value="Software by MithTechX"
                disabled
                readOnly
                className="w-full px-3 py-2 border rounded-lg bg-slate-100 text-sm text-slate-500 font-semibold cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3 text-center">
            Live 80mm Preview
          </p>
          <ThermalReceipt
            invoiceNumber={2026}
            date={new Date().toLocaleDateString("en-IN")}
            customerName="Sample Customer"
            salesmanName="Rahul"
            paymentMode="Online"
            items={[
              { product_name: "Cotton Shirt", quantity: 1, price: 799 },
              { product_name: "Denim Jeans", quantity: 1, price: 1299 },
            ]}
            subtotal={2098}
            discountValue={98}
            grandTotal={2000}
            settingsOverride={settings}
          />
        </div>
      </div>

      {/* 3. CENTRALIZED STAFF MANAGEMENT */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-600" /> Centralized Staff Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Staff added or toggled here automatically update in <strong>Billing</strong>,{" "}
            <strong>Bill History</strong>, and <strong>Commission</strong>.
          </p>
        </div>

        <form onSubmit={handleAddStaff} className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="New staff name..."
            value={newStaffName}
            onChange={(e) => setNewStaffName(e.target.value)}
            className="flex-1 min-w-[180px] px-3 py-2 border rounded-xl bg-slate-50 text-sm font-medium text-black"
          />
          <input
            type="text"
            placeholder="Role (e.g. Salesman)"
            value={newStaffRole}
            onChange={(e) => setNewStaffRole(e.target.value)}
            className="w-44 px-3 py-2 border rounded-xl bg-slate-50 text-sm font-medium text-black"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Staff
          </button>
        </form>

        <div className="divide-y border rounded-xl overflow-hidden">
          {staff.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-400">
              No staff found yet. Make sure you ran the Supabase SQL migration above.
            </p>
          ) : (
            staff.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between p-3.5 bg-white hover:bg-slate-50"
              >
                <div>
                  <p
                    className={`text-sm font-bold ${
                      m.is_active ? "text-slate-900" : "text-slate-400 line-through"
                    }`}
                  >
                    {m.name}
                  </p>
                  <p className="text-[11px] text-slate-500">{m.role}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleStaff(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border transition ${
                      m.is_active
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                        : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {m.is_active ? "Active" : "Inactive"}
                  </button>
                  <button
                    onClick={() => handleDeleteStaff(m)}
                    className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg border border-red-200 transition"
                    title="Delete staff"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
