"use client";

import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { AppSettings, DEFAULT_APP_SETTINGS, fetchAppSettings } from "../lib/settings";

interface ReceiptItem {
  product_name: string;
  quantity: number;
  price: number;
}

interface ThermalReceiptProps {
  invoiceNumber: string | number;
  date: string;
  customerName?: string;
  customerMobile?: string;
  salesmanName?: string;
  paymentMode?: string;
  items: ReceiptItem[];
  subtotal: number;
  discountValue: number;
  grandTotal: number;
  settingsOverride?: AppSettings;
}

export default function ThermalReceipt({
  invoiceNumber,
  date,
  customerName = "Cash Customer",
  customerMobile = "",
  salesmanName = "",
  paymentMode = "Cash",
  items,
  subtotal,
  discountValue,
  grandTotal,
  settingsOverride,
}: ThermalReceiptProps) {
  const [settings, setSettings] = useState<AppSettings>(settingsOverride || DEFAULT_APP_SETTINGS);

  useEffect(() => {
    if (settingsOverride) {
      setSettings(settingsOverride);
      return;
    }
    fetchAppSettings().then(setSettings);
  }, [settingsOverride]);

  const upiString = `upi://pay?pa=${encodeURIComponent(
    settings.receipt_upi_id
  )}&pn=${encodeURIComponent(
    settings.receipt_upi_name
  )}&am=${grandTotal.toFixed(2)}&cu=INR`;

  const isBoldModern = settings.receipt_theme === "bold-modern";
  const isCompact = settings.receipt_theme === "compact-minimal";

  return (
    <div
      className={`bg-white text-black mx-auto ${
        isCompact ? "p-2 text-xs max-w-[76mm]" : "p-4 text-sm max-w-[80mm]"
      } ${
        isBoldModern
          ? "font-sans border-2 border-black"
          : "font-mono border border-dashed border-gray-400"
      }`}
    >
      <div
        className={`text-center mb-3 ${
          isBoldModern ? "bg-black text-white p-2 -mx-2 -mt-2 mb-3" : ""
        }`}
      >
        {settings.receipt_blessing && (
          <p className="text-[11px] font-bold">{settings.receipt_blessing}</p>
        )}

        <h1 className={`${isCompact ? "text-lg" : "text-xl"} font-bold tracking-wide uppercase my-1`}>
          {settings.receipt_store_name}
        </h1>

        {settings.receipt_subtitle && (
          <p className="text-xs">{settings.receipt_subtitle}</p>
        )}

        {!isBoldModern && (
          <p className="text-xs">----------------------------------------</p>
        )}
      </div>

      <div className="mb-3 space-y-0.5 text-xs">
        <div>
          <strong>Invoice:</strong> #{invoiceNumber}
        </div>
        <div>
          <strong>Date:</strong> {date}
        </div>
        <div>
          <strong>Customer:</strong> {customerName}
        </div>
        {customerMobile && (
          <div>
            <strong>Mobile:</strong> {customerMobile}
          </div>
        )}
        {salesmanName && (
          <div>
            <strong>Salesman:</strong> {salesmanName}
          </div>
        )}
        <div>
          <strong>Payment Mode:</strong> {paymentMode}
        </div>
      </div>

      <p className="text-xs text-center">----------------------------------------</p>

      <table className="w-full text-xs my-2 border-collapse">
        <thead>
          <tr className={isBoldModern ? "border-b-2 border-black" : "border-b border-dashed border-black"}>
            <th className="text-left py-1">Item</th>
            <th className="text-center py-1">Qty</th>
            <th className="text-right py-1">Price</th>
            <th className="text-right py-1">Total</th>
          </tr>
        </thead>

        <tbody>
          {items.map((item, index) => (
            <tr key={index} className="border-b border-dotted border-gray-200">
              <td className="py-1 max-w-[120px] truncate">{item.product_name}</td>
              <td className="text-center py-1">{item.quantity}</td>
              <td className="text-right py-1">₹{item.price.toFixed(2)}</td>
              <td className="text-right py-1">₹{(item.quantity * item.price).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="text-xs text-center">----------------------------------------</p>

      <div className="space-y-1 text-xs px-1">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>₹{subtotal.toFixed(2)}</span>
        </div>

        {discountValue > 0 && (
          <div className="flex justify-between text-red-600 font-semibold">
            <span>Discount:</span>
            <span>-₹{discountValue.toFixed(2)}</span>
          </div>
        )}

        <div
          className={`flex justify-between text-sm font-bold pt-1 mt-1 ${
            isBoldModern ? "border-t-2 border-black" : "border-t border-dashed border-black"
          }`}
        >
          <span>GRAND TOTAL:</span>
          <span>₹{grandTotal.toFixed(2)}</span>
        </div>
      </div>

      <p className="text-xs text-center my-3">----------------------------------------</p>

      <div className="flex flex-col items-center justify-center my-4">
        <p className="text-[10px] font-bold mb-1 uppercase tracking-tight">
          Scan to Pay with Any UPI App
        </p>

        <div className="p-1.5 bg-white border border-black rounded">
          <QRCodeSVG value={upiString} size={isCompact ? 110 : 130} level="M" />
        </div>

        <p className="text-xs font-bold mt-2">AMOUNT: ₹{grandTotal.toFixed(2)}</p>
      </div>

      <div className="text-center text-[11px] mt-4 space-y-0.5">
        {settings.receipt_footer && (
          <p className="font-semibold">{settings.receipt_footer}</p>
        )}
        {settings.receipt_attribution && (
          <p className="text-[9px] text-gray-500">{settings.receipt_attribution}</p>
        )}
      </div>
    </div>
  );
}
