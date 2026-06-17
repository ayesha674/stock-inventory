import React, { useState } from 'react';
import { LedgerTransaction, Product, Supplier, Customer } from '../types';
import { Plus, ArrowUpRight, ArrowDownLeft, FileText, Calendar, Filter, CircleAlert, HelpCircle } from 'lucide-react';

interface TransactionsLedgerProps {
  transactions: LedgerTransaction[];
  products: Product[];
  suppliers: Supplier[];
  customers: Customer[];
  onAddTransaction: (type: 'IN' | 'OUT', productId: string, quantity: number, pricePerUnit: number, entityId: string, notes?: string) => { success: boolean; message: string };
}

export default function TransactionsLedger({
  transactions,
  products,
  suppliers,
  customers,
  onAddTransaction
}: TransactionsLedgerProps) {
  const [filterType, setFilterType] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [productIdFilter, setProductIdFilter] = useState('ALL');
  const [showAddForm, setShowAddForm] = useState(false);

  // New transaction form state
  const [newType, setNewType] = useState<'IN' | 'OUT'>('IN');
  const [newProductId, setNewProductId] = useState('');
  const [newQuantity, setNewQuantity] = useState(10);
  const [newPrice, setNewPrice] = useState(0);
  const [newEntityId, setNewEntityId] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [ledgerFeedback, setLedgerFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // When type or product changes, auto-fill standard prices
  const handleTypeChange = (type: 'IN' | 'OUT') => {
    setNewType(type);
    setNewEntityId('');
    if (newProductId) {
      const prod = products.find(p => p.id === newProductId);
      if (prod) {
        setNewPrice(type === 'IN' ? prod.buyPrice : prod.sellPrice);
      }
    }
  };

  const handleProductChange = (prodId: string) => {
    setNewProductId(prodId);
    if (prodId) {
      const prod = products.find(p => p.id === prodId);
      if (prod) {
        setNewPrice(newType === 'IN' ? prod.buyPrice : prod.sellPrice);
      }
    }
  };

  const handleLedgerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductId || !newEntityId || newQuantity <= 0 || newPrice < 0) {
      setLedgerFeedback({ success: false, message: 'Please provide all transactional parameters correctly.' });
      return;
    }

    const res = onAddTransaction(
      newType,
      newProductId,
      Number(newQuantity),
      Number(newPrice),
      newEntityId,
      newNotes
    );

    setLedgerFeedback(res);

    if (res.success) {
      // Keep state clean
      setNewQuantity(10);
      setNewNotes('');
      setTimeout(() => {
        setShowAddForm(false);
        setLedgerFeedback(null);
      }, 2000);
    }
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(t => {
    const matchesType = filterType === 'ALL' || t.type === filterType;
    const matchesProduct = productIdFilter === 'ALL' || t.productId === productIdFilter;
    return matchesType && matchesProduct;
  });

  return (
    <div className="space-y-6" id="ledger-ledger-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-sans font-bold tracking-tight text-gray-100">Unified System Ledger</h2>
          <p className="text-sm text-gray-500 mt-1">Audit-approved transaction streams mapping stock purchases (IN) and sales (OUT).</p>
        </div>
        <button
          onClick={() => {
            setLedgerFeedback(null);
            setShowAddForm(!showAddForm);
          }}
          id="btn-toggle-ledger-add"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-97"
        >
          <Plus className="w-4 h-4" /> Log Inventory Stream
        </button>
      </div>

      {/* Logging form drawer */}
      {showAddForm && (
        <div className="bg-[#16161D] p-5 rounded-xl border border-gray-800 shadow-lg animate-fade-in" id="add-ledger-form-wrapper">
          <h3 className="text-sm font-bold text-white mb-3">Add Stock Transaction Entry</h3>
          {ledgerFeedback && (
            <div id="ledger-form-feedback" className={`mb-4 p-3 rounded-md text-xs font-medium border ${
              ledgerFeedback.success ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-300' : 'bg-red-500/15 border-red-500/20 text-red-300'
            }`}>
              {ledgerFeedback.message}
            </div>
          )}

          <form onSubmit={handleLedgerSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 text-left">
            {/* Stream type toggler */}
            <div className="md:col-span-2">
              <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Ledger Direction
              </label>
              <div className="flex rounded-lg border border-gray-700 overflow-hidden text-xs">
                <button
                  type="button"
                  onClick={() => handleTypeChange('IN')}
                  className={`flex-1 py-2 text-center font-bold transition-all cursor-pointer ${
                    newType === 'IN' ? 'bg-purple-600 text-white' : 'bg-[#1F1F27] text-gray-400 hover:bg-gray-800'
                  }`}
                >
                  IN (Restock)
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('OUT')}
                  id="btn-ledger-type-out"
                  className={`flex-1 py-2 text-center font-bold transition-all cursor-pointer ${
                    newType === 'OUT' ? 'bg-indigo-600 text-white' : 'bg-[#1F1F27] text-gray-400 hover:bg-gray-800'
                  }`}
                >
                  OUT (Sale)
                </button>
              </div>
            </div>

            {/* Product selection */}
            <div className="md:col-span-3">
              <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Target Product
              </label>
              <select
                id="ledger-form-product"
                required
                value={newProductId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full text-xs border border-gray-700 rounded-lg p-2.5 bg-[#1F1F27] text-gray-100 focus:bg-[#252530] focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="" className="bg-[#1F1F27] text-gray-300">-- Choose Stock SKU --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id} className="bg-[#1F1F27] text-gray-100">
                    {p.name} ({p.stockLevel} {p.unit} left)
                  </option>
                ))}
              </select>
            </div>

            {/* Qty */}
            <div className="md:col-span-1.5 col-span-3">
              <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Quantity
              </label>
              <input
                id="ledger-form-qty"
                type="number"
                min="1"
                required
                value={newQuantity}
                onChange={(e) => setNewQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Price Per Unit */}
            <div className="md:col-span-1.5 col-span-3">
              <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Price / Unit ($)
              </label>
              <input
                id="ledger-form-price"
                type="number"
                step="0.01"
                min="0"
                required
                value={newPrice}
                onChange={(e) => setNewPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Dynamic Entity Supplier / Customer */}
            <div className="md:col-span-2.5 col-span-6">
              <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                {newType === 'IN' ? 'Supplier Merchant' : 'Customer Account'}
              </label>
              <select
                id="ledger-form-entity"
                required
                value={newEntityId}
                onChange={(e) => setNewEntityId(e.target.value)}
                className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:bg-[#252530] focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="" className="bg-[#1F1F27] text-gray-300">-- Choose Partner --</option>
                {newType === 'IN' 
                  ? suppliers.map(s => <option key={s.id} value={s.id} className="bg-[#1F1F27] text-gray-100">{s.company} ({s.name})</option>)
                  : customers.map(c => <option key={c.id} value={c.id} className="bg-[#1F1F27] text-gray-100">{c.name}</option>)
                }
              </select>
            </div>

            {/* Notes */}
            <div className="md:col-span-4 col-span-12">
              <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Operational Notes
              </label>
              <input
                id="ledger-form-notes"
                type="text"
                placeholder="e.g. Regular bulk restock, express courier"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Submit button */}
            <div className="md:col-span-2 col-span-12 flex items-end">
              <button
                type="submit"
                id="btn-ledger-submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all hover:shadow cursor-pointer"
              >
                Commit Ledger
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-[#16161D] p-4 rounded-xl border border-gray-800 shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500 shrink-0" />
          <span className="text-xs font-mono font-semibold text-gray-500">Ledger Filters:</span>
        </div>
        <div className="flex gap-2.5 flex-wrap">
          {/* Stream Directives */}
          <div className="flex rounded-lg border border-gray-800 overflow-hidden bg-[#1F1F27] p-1">
            <button
              id="filter-type-all"
              onClick={() => setFilterType('ALL')}
              className={`text-xs px-3 py-1 rounded-md transition-all cursor-pointer ${
                filterType === 'ALL' 
                  ? 'bg-indigo-600/10 text-indigo-400 font-bold border border-indigo-500/35 shadow-md' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              All Directives
            </button>
            <button
              id="filter-type-in"
              onClick={() => setFilterType('IN')}
              className={`text-xs px-3 py-1 rounded-md transition-all cursor-pointer ${
                filterType === 'IN' 
                  ? 'bg-purple-500/15 text-purple-300 font-bold border border-purple-500/35 shadow-md' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Purchases (IN)
            </button>
            <button
              id="filter-type-out"
              onClick={() => setFilterType('OUT')}
              className={`text-xs px-3 py-1 rounded-md transition-all cursor-pointer ${
                filterType === 'OUT' 
                  ? 'bg-[#1F1F27] text-indigo-400 font-bold border border-indigo-500/35 shadow-md' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Sales (OUT)
            </button>
          </div>

          {/* Product Specific Selector */}
          <select
            id="filter-product-select"
            value={productIdFilter}
            onChange={(e) => setProductIdFilter(e.target.value)}
            className="text-xs border border-gray-700 rounded-lg px-3 py-1.5 bg-[#1F1F27] text-gray-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
          >
            <option value="ALL">All Products</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-[#16161D] rounded-xl border border-gray-800 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="ledger-table">
            <thead>
              <tr className="bg-[#1F1F27]/60 border-b border-gray-850 font-mono text-[10px] text-gray-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Log DateTime</th>
                <th className="py-3.5 px-4 font-semibold">Ledger ID</th>
                <th className="py-3.5 px-4 font-semibold">Flow</th>
                <th className="py-3.5 px-4 font-semibold">Resource Product</th>
                <th className="py-3.5 px-4 font-semibold">Qty</th>
                <th className="py-3.5 px-4 font-semibold text-right">Price / Unit</th>
                <th className="py-3.5 px-4 font-semibold text-right">Aggregate ($)</th>
                <th className="py-3.5 px-4 font-semibold text-right">Commercial Partner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 font-mono text-xs text-gray-300">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-gray-500 font-sans font-medium">
                    No ledger records generated matching this current ledger view.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(t => {
                  const product = products.find(p => p.id === t.productId);
                  const isIN = t.type === 'IN';
                  const partner = isIN 
                    ? suppliers.find(s => s.id === t.entityId) 
                    : customers.find(c => c.id === t.entityId);

                  const formattedDate = new Date(t.timestamp).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  });

                  return (
                    <tr key={t.id} id={`ledger-row-${t.id}`} className="hover:bg-[#1E1E26]/50 transition-all">
                      {/* Timestamp */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-500" />
                          {formattedDate}
                        </span>
                      </td>

                      {/* Transaction ID */}
                      <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500 whitespace-nowrap">
                        {t.id.slice(0, 12)}...
                      </td>

                      {/* Direction Flow Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isIN 
                            ? 'bg-purple-500/20 text-purple-450 border border-purple-500/30' 
                            : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                        }`}>
                          {isIN ? <ArrowDownLeft className="w-3" /> : <ArrowUpRight className="w-3" />}
                          {isIN ? 'STOCK IN' : 'STOCK OUT'}
                        </span>
                      </td>

                      {/* Product details */}
                      <td className="py-3.5 px-4 font-sans max-w-[140px] truncate">
                        <strong className="text-gray-200 font-semibold">{product?.name || 'Loading SKU...'}</strong>
                        {t.notes && <p className="text-[10px] text-gray-500 mt-0.5 italic">{t.notes}</p>}
                      </td>

                      {/* Quantity */}
                      <td className="py-3.5 px-4 font-semibold text-gray-200">
                        {t.quantity} <span className="text-[10px] text-gray-550 font-normal font-sans">{product?.unit || 'pcs'}</span>
                      </td>

                      {/* Price Per Unit */}
                      <td className="py-3.5 px-4 text-right text-gray-300">
                        ${t.pricePerUnit.toFixed(2)}
                      </td>

                      {/* Aggregate value */}
                      <td className="py-3.5 px-4 text-right font-bold text-white">
                        ${(t.quantity * t.pricePerUnit).toFixed(2)}
                      </td>

                      {/* Entity Customer / Supplier name */}
                      <td className="py-3.5 px-4 text-right font-sans text-xs">
                        {isIN ? (
                          <span className="text-purple-400 font-semibold truncate max-w-[140px] inline-block">
                            {partner ? (partner as Supplier).company : 'Supplier Merchant'}
                          </span>
                        ) : (
                          <span className="text-indigo-400 font-semibold truncate max-w-[140px] inline-block">
                            {partner ? partner.name : 'Client'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
