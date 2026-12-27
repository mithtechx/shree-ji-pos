"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { BookOpen, CheckCircle2, IndianRupee, Search } from "lucide-react";

interface CreditBill {
  id: string;
  customer_name: string;
  customer_mobile: string | null;
  grand_total: number;
  amount_paid: number;
  balance_due: number;
  payment_status: string;
  created_at: string;
}

export default function CreditsPage() {
  const [bills, setBills] = useState<CreditBill[]>([]);
  const [search, setSearch] = useState("");
  const [payAmounts, setPayAmounts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const fetchCredits = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("bills")
      .select("id, customer_name, customer_mobile, grand_total, amount_paid, balance_due, payment_status, created_at")
      .gt("balance_due", 0)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setBills(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCredits();
  }, []);

  const handleCollectPayment = async (bill: CreditBill, full = false) => {
    const entered = full ? Number(bill.balance_due) : Number(payAmounts[bill.id] || 0);
    if (!entered || entered <= 0) {
      alert("Enter a valid payment amount.");
      return;
    }

    const collectAmount = Math.min(Number(bill.balance_due), entered);
    const newPaid = Number(bill.amount_paid || 0) + collectAmount;
    const newBalance = Math.max(0, Number(bill.grand_total) - newPaid);
    const newStatus = newBalance === 0 ? "Paid" : "Partial";

    const { error } = await supabase
      .from("bills")
      .update({
        amount_paid: newPaid,
        balance_due: newBalance,
        payment_status: newStatus,
      })
      .eq("id", bill.id);

    if (error) {
      alert(`Error updating payment: ${error.message}`);
      return;
    }

    setPayAmounts((prev) => ({ ...prev, [bill.id]: "" }));
    fetchCredits();
  };

  const filtered = bills.filter((b) => {
    const q = search.toLowerCase();
    return (
      (b.customer_name || "").toLowerCase().includes(q) ||
      (b.customer_mobile || "").toLowerCase().includes(q)
    );
  });

  const totalDue = filtered.reduce((sum, b) => sum + Number(b.balance_due || 0), 0);

  return (
    <div className="p-6 bg-slate-900 min-h-screen text-white space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-black flex items-center gap-2">
          <BookOpen className="text-amber-400 w-7 h-7" /> Credits & Partial Payments
        </h1>
        <div className="bg-slate-800 border border-amber-600/50 px-4 py-2 rounded-xl text-right">
          <span className="text-xs text-amber-400 font-bold block uppercase">Total Pending Credit</span>
          <span className="text-xl font-black text-amber-400">₹{totalDue.toFixed(2)}</span>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search customer name or mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900 text-slate-400 text-xs font-bold uppercase border-b border-slate-700">
            <tr>
              <th className="p-4">Customer</th>
              <th className="p-4">Date</th>
              <th className="p-4 text-right">Bill Total</th>
              <th className="p-4 text-right">Paid</th>
              <th className="p-4 text-right">Balance Due</th>
              <th className="p-4">Status</th>
              <th className="p-4">Collect Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/60">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">Loading credits...</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">No pending credit bills.</td>
              </tr>
            ) : (
              filtered.map((bill) => (
                <tr key={bill.id} className="hover:bg-slate-700/30 transition">
                  <td className="p-4">
                    <p className="font-bold text-white">{bill.customer_name}</p>
                    <p className="text-xs text-slate-400">{bill.customer_mobile || "No mobile"}</p>
                  </td>
                  <td className="p-4 text-slate-400">
                    {new Date(bill.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="p-4 text-right font-semibold">₹{Number(bill.grand_total).toFixed(2)}</td>
                  <td className="p-4 text-right text-emerald-400 font-semibold">
                    ₹{Number(bill.amount_paid || 0).toFixed(2)}
                  </td>
                  <td className="p-4 text-right text-amber-400 font-black">
                    ₹{Number(bill.balance_due).toFixed(2)}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-md text-xs font-bold border bg-amber-900/40 text-amber-300 border-amber-700/50">
                      {bill.payment_status || "Unpaid"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max={bill.balance_due}
                        placeholder="₹ Amount"
                        value={payAmounts[bill.id] || ""}
                        onChange={(e) =>
                          setPayAmounts((prev) => ({ ...prev, [bill.id]: e.target.value }))
                        }
                        className="w-24 px-2.5 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-xs text-white"
                      />
                      <button
                        onClick={() => handleCollectPayment(bill, false)}
                        className="px-2.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <IndianRupee className="w-3 h-3" /> Receive
                      </button>
                      <button
                        onClick={() => handleCollectPayment(bill, true)}
                        className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Full
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
