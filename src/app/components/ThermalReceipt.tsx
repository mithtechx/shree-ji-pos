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
  amountPaid?: number;
  balanceDue?: number;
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
  amountPaid,
  balanceDue,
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

  const isCash = paymentMode?.toLowerCase() === "cash";
  const isCredit = paymentMode?.toLowerCase() === "credit";
  const effectiveBalance = typeof balanceDue === "number" ? balanceDue : isCredit ? grandTotal : 0;
  const effectivePaid = typeof amountPaid === "number" ? amountPaid : isCredit ? 0 : grandTotal;
  const qrAmount = isCredit && effectiveBalance > 0 ? effectiveBalance : grandTotal;

  const upiString = `upi://pay?pa=${encodeURIComponent(
    settings.receipt_upi_id
  )}&pn=${encodeURIComponent(
    settings.receipt_upi_name
  )}&am=${qrAmount.toFixed(2)}&cu=INR`;

  const theme = settings.receipt_theme || "classic-thermal";
  const isBoldModern = theme === "bold-modern";
  const isCompact = theme === "compact-minimal";
  const isCursive = theme === "boutique-cursive";
  const isSerif = theme === "elegant-serif";
  const isBoxed = theme === "boxed-invoice";

  const containerClass = isCompact
    ? "p-2 text-xs max-w-[76mm] font-mono border border-dashed border-gray-400"
    : isBoldModern
    ? "p-4 text-sm max-w-[80mm] font-sans border-2 border-black"
    : isCursive
    ? "p-4 text-sm max-w-[80mm] font-cursive-receipt border border-double border-4 border-gray-800"
    : isSerif
    ? "p-4 text-sm max-w-[80mm] font-serif border border-gray-800"
    : isBoxed
    ? "p-3 text-xs max-w-[80mm] font-sans border-2 border-black"
    : "p-4 text-sm max-w-[80mm] font-mono border border-dashed border-gray-400";

  return (
    <div className={`bg-white text-black mx-auto ${containerClass}`}>
      <div
        className={`text-center mb-3 ${
          isBoldModern
            ? "bg-black text-white p-2 -mx-2 -mt-2 mb-3"
            : isBoxed
            ? "border-b-2 border-black pb-2"
            : ""
        }`}
      >
        {settings.receipt_blessing && (
          <p className={`${isCursive ? "text-base" : "text-[11px]"} font-bold`}>
            {settings.receipt_blessing}
          </p>
        )}

        <h1
          className={`${
            isCompact ? "text-lg" : isCursive ? "text-2xl" : "text-xl"
          } font-bold tracking-wide uppercase my-1`}
        >
          {settings.receipt_store_name}
        </h1>

        {settings.receipt_subtitle && (
          <p className={isCursive ? "text-sm" : "text-xs"}>{settings.receipt_subtitle}</p>
        )}

        {!isBoldModern && !isBoxed && (
          <p className="text-xs">----------------------------------------</p>
        )}
      </div>

      <div className={`mb-3 space-y-0.5 ${isCursive ? "text-sm" : "text-xs"}`}>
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

      {!isBoxed && <p className="text-xs text-center">----------------------------------------</p>}

      <table
        className={`w-full my-2 border-collapse ${isCursive ? "text-sm" : "text-xs"} ${
          isBoxed ? "border border-black" : ""
        }`}
      >
        <thead>
          <tr
            className={
              isBoldModern || isBoxed
                ? "border-b-2 border-black bg-gray-100"
                : "border-b border-dashed border-black"
            }
          >
            <th className={`text-left py-1 ${isBoxed ? "px-1 border-r border-black" : ""}`}>Item</th>
            <th className={`text-center py-1 ${isBoxed ? "px-1 border-r border-black" : ""}`}>Qty</th>
            <th className={`text-right py-1 ${isBoxed ? "px-1 border-r border-black" : ""}`}>Price</th>
            <th className={`text-right py-1 ${isBoxed ? "px-1" : ""}`}>Total</th>
          </tr>
        </thead>

        <tbody>
          {items.map((item, index) => (
            <tr
              key={index}
              className={
                isBoxed
                  ? "border-b border-black"
                  : "border-b border-dotted border-gray-200"
              }
            >
              <td className={`py-1 max-w-[120px] truncate ${isBoxed ? "px-1 border-r border-black" : ""}`}>
                {item.product_name}
              </td>
              <td className={`text-center py-1 ${isBoxed ? "px-1 border-r border-black" : ""}`}>
                {item.quantity}
              </td>
              <td className={`text-right py-1 ${isBoxed ? "px-1 border-r border-black" : ""}`}>
                ₹{item.price.toFixed(2)}
              </td>
              <td className={`text-right py-1 ${isBoxed ? "px-1" : ""}`}>
                ₹{(item.quantity * item.price).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!isBoxed && <p className="text-xs text-center">----------------------------------------</p>}

      <div className={`space-y-1 px-1 ${isCursive ? "text-sm" : "text-xs"}`}>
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
            isBoldModern || isBoxed
              ? "border-t-2 border-black"
              : "border-t border-dashed border-black"
          }`}
        >
          <span>GRAND TOTAL:</span>
          <span>₹{grandTotal.toFixed(2)}</span>
        </div>

        {(isCredit || effectiveBalance > 0) && (
          <div className="pt-1 mt-1 border-t border-dotted border-gray-400 space-y-0.5">
            <div className="flex justify-between font-semibold">
              <span>Paid Now:</span>
              <span>₹{effectivePaid.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Balance Due:</span>
              <span>₹{effectiveBalance.toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Hide QR when Cash mode is selected */}
      {!isCash && (
        <>
          <p className="text-xs text-center my-3">----------------------------------------</p>
          <div className="flex flex-col items-center justify-center my-3">
            <p className="text-[10px] font-bold mb-1 uppercase tracking-tight font-sans">
              {isCredit ? "Scan to Pay Balance Due" : "Scan to Pay with Any UPI App"}
            </p>

            <div className="p-1.5 bg-white border border-black rounded">
              <QRCodeSVG value={upiString} size={isCompact ? 110 : 130} level="M" />
            </div>

            <p className="text-xs font-bold mt-2 font-sans">
              AMOUNT: ₹{qrAmount.toFixed(2)}
            </p>
          </div>
        </>
      )}

      <div className="text-center mt-4 space-y-1">
        {settings.receipt_footer && (
          <p className={`${isCursive ? "text-base" : "text-[11px]"} font-semibold`}>
            {settings.receipt_footer}
          </p>
        )}
        {/* Fixed, non-editable MithTechX branding (larger) */}
        <p className="text-xs font-extrabold tracking-wide text-black pt-1 font-sans">
          Software by MithTechX
        </p>
      </div>
    </div>
  );
}
