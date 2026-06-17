import React, { useState } from 'react';
import { Customer, Product } from '../types';
import { Plus, Trash2, Printer, FileText, ShoppingBag, Landmark, Download, FileCode, Check } from 'lucide-react';

interface InvoiceGeneratorProps {
  customers: Customer[];
  products: Product[];
}

interface InvoiceItem {
  productId: string;
  quantity: number;
  sellPrice: number;
}

export default function InvoiceGenerator({ customers, products }: InvoiceGeneratorProps) {
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [taxPercent, setTaxPercent] = useState(8); // Default 8% standard sales tax
  const [invoiceId, setInvoiceId] = useState('INV-' + Math.floor(100000 + Math.random() * 900000));
  const [createdDate, setCreatedDate] = useState(new Date().toISOString().split('T')[0]);

  // Current selected item to add to template
  const [currProductId, setCurrProductId] = useState('');
  const [currQuantity, setCurrQuantity] = useState(1);

  const activeCustomer = customers.find(c => c.id === selectedCustomerId);

  // Add item to invoice cart
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currProductId) return;

    const prod = products.find(p => p.id === currProductId);
    if (!prod) return;

    // Check if item already exists
    const existsIndex = invoiceItems.findIndex(item => item.productId === currProductId);
    if (existsIndex > -1) {
      const updated = [...invoiceItems];
      updated[existsIndex].quantity += Number(currQuantity);
      setInvoiceItems(updated);
    } else {
      setInvoiceItems([
        ...invoiceItems,
        { productId: currProductId, quantity: Number(currQuantity), sellPrice: prod.sellPrice }
      ]);
    }

    // Reset selectors
    setCurrProductId('');
    setCurrQuantity(1);
  };

  const handleRemoveItem = (index: number) => {
    const updated = [...invoiceItems];
    updated.splice(index, 1);
    setInvoiceItems(updated);
  };

  const handlePriceChange = (index: number, val: number) => {
    const updated = [...invoiceItems];
    updated[index].sellPrice = Number(val);
    setInvoiceItems(updated);
  };

  const handleQtyChange = (index: number, val: number) => {
    const updated = [...invoiceItems];
    updated[index].quantity = Math.max(1, Number(val));
    setInvoiceItems(updated);
  };

  // Computations
  const subtotal = invoiceItems.reduce((acc, item) => acc + item.quantity * item.sellPrice, 0);
  const discountAmount = subtotal * (discountPercent / 100);
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * (taxPercent / 100);
  const finalTotal = taxableAmount + taxAmount;

  const triggerBrowserPrint = () => {
    window.print();
  };

  const handleReset = () => {
    setInvoiceItems([]);
    setDiscountPercent(0);
    setInvoiceId('INV-' + Math.floor(100000 + Math.random() * 900000));
    setCreatedDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-6" id="invoice-builder-container">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-sans font-bold tracking-tight text-gray-100">Commercial Invoice Designer</h2>
          <p className="text-sm text-gray-500 mt-1">Stitch together dynamic billing receipts and produce corporate PDF printable sheets.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="px-3.5 py-2 border border-gray-800 hover:bg-gray-800 bg-[#1F1F27] text-gray-400 hover:text-white rounded-lg text-xs font-semibold cursor-pointer active:scale-97 transition-all"
          >
            Clear Draft
          </button>
          <button
            onClick={triggerBrowserPrint}
            id="print-invoice-btn"
            disabled={invoiceItems.length === 0 || !selectedCustomerId}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md active:scale-97 cursor-pointer transition-all"
          >
            <Printer className="w-4 h-4" /> Download PDF / Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
        {/* Creator panel (Left) */}
        <div className="lg:col-span-5 bg-[#16161D] p-5 rounded-xl border border-gray-800 shadow-lg space-y-4 text-left print:hidden">
          <h3 className="text-sm font-bold text-white border-b border-gray-800 pb-2 flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-indigo-450" /> Invoice Constructor
          </h3>

          <div>
            <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider mb-1">
              Select Customer Account
            </label>
            <select
              id="inv-customer-select"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 focus:bg-[#23232E] focus:ring-1 focus:ring-indigo-500 rounded-lg p-2.5 focus:outline-none font-sans"
            >
              <option value="" className="bg-[#1F1F27] text-gray-300">-- Click to bind Customer --</option>
              {customers.map(c => (
                <option key={c.id} value={c.id} className="bg-[#1F1F27] text-gray-100">{c.name} ({c.email})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider mb-1">
                Invoice Serial ID
              </label>
              <input
                id="inv-serial-id"
                type="text"
                value={invoiceId}
                onChange={(e) => setInvoiceId(e.target.value)}
                className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider mb-1">
                Created Date
              </label>
              <input
                id="inv-created-date"
                type="date"
                value={createdDate}
                onChange={(e) => setCreatedDate(e.target.value)}
                className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Add item search */}
          <form onSubmit={handleAddItem} className="space-y-2 pb-4 border-b border-gray-800">
            <h4 className="text-xs font-mono font-semibold text-gray-400 uppercase">Item Selector</h4>
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-8">
                <select
                  id="inv-product-select"
                  value={currProductId}
                  onChange={(e) => setCurrProductId(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 focus:bg-[#23232E] focus:outline-none rounded-lg p-2.5"
                >
                  <option value="" className="bg-[#1F1F27] text-gray-300">-- Choose Stock SKU --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id} className="bg-[#1F1F27] text-gray-100">
                      {p.name} (${p.sellPrice})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-4">
                <input
                  id="inv-product-qty"
                  type="number"
                  min="1"
                  placeholder="Qty"
                  value={currQuantity}
                  onChange={(e) => setCurrQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
            <button
              type="submit"
              id="inv-item-add-btn"
              className="w-full py-2 bg-[#1F1F27] hover:bg-gray-800 text-gray-200 hover:text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" /> Insert Item into Invoice
            </button>
          </form>

          {/* Multipliers */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider mb-1">
                Discount multiplier (%)
              </label>
              <input
                id="inv-discount-multiplier"
                type="number"
                min="0"
                max="100"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider mb-1">
                Sales Tax rate (%)
              </label>
              <input
                id="inv-tax-rate"
                type="number"
                min="0"
                max="100"
                value={taxPercent}
                onChange={(e) => setTaxPercent(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Corporate Invoice Document Sheet (Right & Printable) */}
        <div className="lg:col-span-7 bg-[#16161D] rounded-xl border border-gray-800 shadow-lg overflow-hidden print:border-0 print:shadow-none p-6 sm:p-8 space-y-6 text-left shrink-0">
          {/* Print specific CSS */}
          <style dangerouslySetInnerHTML={{__html: `
            @media print {
              body * {
                visibility: hidden;
              }
              #invoice-builder-container, #invoice-builder-container * {
                visibility: visible;
              }
              #invoice-builder-container {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
              }
              .print\\:hidden {
                display: none !important;
              }
            }
          `}} />

          {/* Paper Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-gray-800 pb-5">
            <div>
              <h1 className="text-xl font-bold font-sans tracking-tight text-white uppercase">INVENTORY BOARD CORP</h1>
              <p className="text-xs text-gray-400 mt-1">112 Main Street, Suite 400<br />San Francisco, CA 94103<br />billing@inventoryboard.com</p>
            </div>
            <div className="text-right sm:text-right">
              <span className="bg-indigo-500/10 text-indigo-400 text-xs font-mono font-bold px-3 py-1 border border-indigo-500/30 rounded-full uppercase tracking-wider">
                Invoice Receipt
              </span>
              <p className="text-xs text-gray-400 mt-2 font-mono">Invoice Ref: <strong className="text-gray-300 font-bold">{invoiceId}</strong></p>
              <p className="text-xs text-gray-400 font-mono">Date: {createdDate}</p>
            </div>
          </div>

          {/* Partner and client details */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-800 bg-[#1F1F27]/40 p-4 rounded-lg">
            <div>
              <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider font-semibold">Billed Account</p>
              {activeCustomer ? (
                <div className="mt-1.5">
                  <p className="text-sm font-bold text-gray-200">{activeCustomer.name}</p>
                  <p className="text-xs text-gray-400 mt-1">Phone: {activeCustomer.phone}</p>
                  <p className="text-xs text-gray-400">Email: {activeCustomer.email}</p>
                </div>
              ) : (
                <p className="text-xs text-red-400 italic mt-1.5 font-sans">No client account bound yet.</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider font-semibold">Payment Terms</p>
              <p className="text-xs text-gray-300 font-medium mt-1.5 font-sans">Due on Receipt (Net 0)</p>
              <p className="text-xs text-gray-400 mt-1 font-sans">Method: Electronic Wire / Cash</p>
            </div>
          </div>

          {/* Cart Table */}
          <div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-500 font-mono text-[10px] uppercase font-bold text-left">
                  <th className="py-2">Item Description</th>
                  <th className="py-2 text-center">Quantity</th>
                  <th className="py-2 text-right">Price per unit</th>
                  <th className="py-2 text-right">Total ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {invoiceItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500 italic font-sans animate-pulse">
                      Your commercial invoice has no item lines drafted yet.
                    </td>
                  </tr>
                ) : (
                  invoiceItems.map((item, index) => {
                    const prod = products.find(p => p.id === item.productId);
                    return (
                      <tr key={`${item.productId}-${index}`} className="font-sans">
                        <td className="py-3 pr-2">
                          <p className="font-bold text-gray-200">{prod?.name || 'Loading SKU...'}</p>
                          <p className="text-[11px] text-gray-500 font-mono">SKU: {prod?.sku || 'N/A'}</p>
                        </td>
                        <td className="py-3 text-center print:hidden">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleQtyChange(index, parseInt(e.target.value) || 1)}
                            className="w-12 text-center border border-gray-700 bg-[#1F1F27] text-gray-150 rounded py-0.5 focus:outline-none"
                          />
                        </td>
                        <td className="py-3 text-center hidden print:table-cell font-mono text-gray-200">
                          {item.quantity}
                        </td>
                        <td className="py-3 text-right print:hidden">
                          <div className="flex items-center justify-end gap-0.5 text-right text-gray-200">
                            <span>$</span>
                            <input
                              type="number"
                              step="0.01"
                              value={item.sellPrice}
                              onChange={(e) => handlePriceChange(index, parseFloat(e.target.value) || 0)}
                              className="w-16 text-right border border-gray-700 bg-[#1F1F27] text-gray-150 rounded py-0.5 focus:outline-none"
                            />
                          </div>
                        </td>
                        <td className="py-3 text-right hidden print:table-cell font-mono text-gray-200">
                          ${item.sellPrice.toFixed(2)}
                        </td>
                        <td className="py-3 text-right font-semibold font-mono text-gray-200">
                          ${(item.quantity * item.sellPrice).toFixed(2)}
                        </td>
                        <td className="py-3 pl-3 text-right print:hidden">
                          <button
                            onClick={() => handleRemoveItem(index)}
                            className="p-1 text-gray-500 hover:text-red-400 rounded cursor-pointer transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Computations list */}
          <div className="border-t border-gray-800 pt-4 flex justify-end font-sans">
            <div className="w-2/3 space-y-2 text-right text-xs">
              <div className="flex justify-between text-gray-450">
                <span>Subtotal Invoice Amount:</span>
                <span className="font-mono font-bold text-gray-200">${subtotal.toFixed(2)}</span>
              </div>
              {discountPercent > 0 && (
                <div className="flex justify-between text-indigo-400 font-semibold">
                  <span>Special Discount ({discountPercent}%):</span>
                  <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-450">
                <span>Standard Sales Tax ({taxPercent}%):</span>
                <span className="font-mono text-gray-200">${taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-200 border-t border-gray-800 pt-2">
                <span>Total Amount Due:</span>
                <span className="font-mono text-lg text-indigo-400">${finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Paper Footer */}
          <div className="border-t border-gray-800 pt-5 text-center text-[10px] text-gray-500 font-sans">
            <p>Thank you for your commercial partnership! Please forward all deposits to corporate routing numbers.</p>
            <p className="mt-1 font-mono">Inventory Board Corp | Auto-Generated System Invoice Receipt</p>
          </div>
        </div>
      </div>
    </div>
  );
}
