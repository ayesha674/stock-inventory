import React, { useState } from 'react';
import { Product } from '../types';
import { Plus, Search, Edit3, Trash2, Package, Coins, ArrowUpDown, RefreshCw, X, Check } from 'lucide-react';

interface InventoryListProps {
  products: Product[];
  onAddProduct: (prod: Omit<Product, 'stockLevel'>, initialStock: number) => { success: boolean; message: string };
  onUpdateProduct: (prod: Product) => void;
  onDeleteProduct: (id: string) => { success: boolean; message: string };
}

export default function InventoryList({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct
}: InventoryListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'LOW' | 'OUT' | 'OK'>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // New product form state
  const [newName, setNewName] = useState('');
  const [newSKU, setNewSKU] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newBuyPrice, setNewBuyPrice] = useState(0);
  const [newSellPrice, setNewSellPrice] = useState(0);
  const [newUnit, setNewUnit] = useState('pcs');
  const [initialStock, setInitialStock] = useState(0);
  const [formFeedback, setFormFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Edit inline state
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editSKU, setEditSKU] = useState('');
  const [editBuyPrice, setEditBuyPrice] = useState(0);
  const [editSellPrice, setEditSellPrice] = useState(0);
  const [editUnit, setEditUnit] = useState('');

  // Extract unique categories
  const categories = ['ALL', ...Array.from(new Set(products.map(p => p.category)))];

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
    
    let matchesStock = true;
    if (stockFilter === 'LOW') {
      matchesStock = p.stockLevel < 15 && p.stockLevel > 0;
    } else if (stockFilter === 'OUT') {
      matchesStock = p.stockLevel === 0;
    } else if (stockFilter === 'OK') {
      matchesStock = p.stockLevel >= 15;
    }

    return matchesSearch && matchesCategory && matchesStock;
  });

  const handleAddNewProductClick = () => {
    // Generate simple SKU if empty
    setNewName('');
    setNewSKU('SKU-' + Math.floor(1000 + Math.random() * 9000));
    setNewCategory('Beverages');
    setNewBuyPrice(5.0);
    setNewSellPrice(8.5);
    setNewUnit('pcs');
    setInitialStock(50);
    setFormFeedback(null);
    setShowAddModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newSKU || !newCategory || newBuyPrice < 0 || newSellPrice < 0 || initialStock < 0) {
      setFormFeedback({ success: false, message: 'Please enter valid inputs.' });
      return;
    }

    const res = onAddProduct({
      id: 'PROD-' + Date.now(),
      name: newName,
      sku: newSKU,
      category: newCategory,
      buyPrice: Number(newBuyPrice),
      sellPrice: Number(newSellPrice),
      unit: newUnit
    }, Number(initialStock));

    setFormFeedback(res);

    if (res.success) {
      setTimeout(() => {
        setShowAddModal(false);
        setFormFeedback(null);
      }, 1500);
    }
  };

  const startEditing = (p: Product) => {
    setEditingProductId(p.id);
    setEditName(p.name);
    setEditCategory(p.category);
    setEditSKU(p.sku);
    setEditBuyPrice(p.buyPrice);
    setEditSellPrice(p.sellPrice);
    setEditUnit(p.unit);
  };

  const saveProductEdit = (id: string, currentStockLevel: number) => {
    onUpdateProduct({
      id,
      name: editName,
      category: editCategory,
      sku: editSKU,
      buyPrice: Number(editBuyPrice),
      sellPrice: Number(editSellPrice),
      unit: editUnit,
      stockLevel: currentStockLevel
    });
    setEditingProductId(null);
  };

  return (
    <div className="space-y-6" id="inventory-list-container">
      {/* Title & Add Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-sans font-bold tracking-tight text-gray-100 font-sans">Product Catalog & Stock</h2>
          <p className="text-sm text-gray-500 mt-1">Configure and manage small-business material assets, SKU levels, and margins.</p>
        </div>
        <button
          onClick={handleAddNewProductClick}
          id="btn-add-product-dialog"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-97"
        >
          <Plus className="w-4 h-4" /> Add Product SKU
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="bg-[#16161D] p-4 rounded-xl border border-gray-800 shadow-lg space-y-3.5" id="inventory-filter-bar">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="search-products-input"
              type="text"
              placeholder="Search products by Name, SKU, or Category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs placeholder:text-gray-500 rounded-lg pl-9 pr-8 py-2 border border-gray-700 focus:outline-[#5F5FAF] focus:outline-offset-0 bg-[#1F1F27] text-gray-100 focus:bg-[#252530]"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-medium text-gray-500 whitespace-nowrap">Category:</span>
              <select
                id="category-select-dropdown"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs bg-[#1F1F27] border border-gray-700 text-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'ALL' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Stock Level Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-medium text-gray-500 whitespace-nowrap">Stock:</span>
              <select
                id="stock-level-dropdown"
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as any)}
                className="text-xs bg-[#1F1F27] border border-gray-700 text-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="ALL">All Stock Levels</option>
                <option value="LOW">Low Stock (&lt; 15)</option>
                <option value="OUT">Out of Stock (= 0)</option>
                <option value="OK">Sufficient Stock (&gt;= 15)</option>
              </select>
            </div>

            {/* Reset Filters button */}
            {(searchTerm !== '' || categoryFilter !== 'ALL' || stockFilter !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('ALL');
                  setStockFilter('ALL');
                }}
                className="px-3 py-1.5 bg-[#252530] hover:bg-gray-800 text-indigo-400 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all border border-indigo-500/20 hover:border-indigo-500/40 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Quick select pills */}
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-850 pt-2.5">
          <span className="text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider">Quick Category Select:</span>
          <div className="flex gap-1.5 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                id={`cat-filter-${cat}`}
                onClick={() => setCategoryFilter(cat)}
                className={`text-[10px] px-2.5 py-1 rounded-full transition-all border ${
                  categoryFilter === cat
                    ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-400 font-semibold'
                    : 'bg-[#1F1F27] border-gray-800 text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}
              >
                {cat === 'ALL' ? 'All Products' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-[#16161D] rounded-xl border border-gray-800 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="products-table">
            <thead>
              <tr className="bg-[#1F1F27]/60 border-b border-gray-800">
                <th className="py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">Product Details</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">SKU ID</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">Stock Level</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">Buy Price</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">Sell Price</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono text-center">Gross Margin</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-gray-500 font-medium">
                    No matching products discovered inside this inventory segment.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(p => {
                  const isEditing = editingProductId === p.id;
                  const marginPercent = p.sellPrice > 0 
                    ? (((p.sellPrice - p.buyPrice) / p.sellPrice) * 100).toFixed(0) 
                    : '0';

                  const lowStock = p.stockLevel < 15;

                  return (
                    <tr key={p.id} id={`product-row-${p.id}`} className="hover:bg-[#1E1E26]/50 transition-all font-sans text-xs">
                      {/* Name & Category */}
                      <td className="py-4 px-4 min-w-[180px]">
                        {isEditing ? (
                          <div className="space-y-1.5">
                            <input
                              id={`edit-p-name-${p.id}`}
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded px-2 py-1 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                            <input
                              id={`edit-p-cat-${p.id}`}
                              type="text"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-400 rounded px-2 py-0.5 font-mono focus:outline-none"
                            />
                          </div>
                        ) : (
                          <div>
                            <p className="font-bold text-gray-200 text-sm">{p.name}</p>
                            <span className="inline-block mt-1 px-2 py-0.5 bg-[#1F1F27] text-gray-400 border border-gray-800 font-mono text-[9px] rounded-full uppercase tracking-wider">
                              {p.category}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* SKU */}
                      <td className="py-4 px-4 font-mono font-medium text-gray-400">
                        {isEditing ? (
                          <input
                            id={`edit-p-sku-${p.id}`}
                            type="text"
                            value={editSKU}
                            onChange={(e) => setEditSKU(e.target.value)}
                            className="w-full border border-gray-700 bg-[#1F1F27] text-gray-100 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        ) : (
                          p.sku
                        )}
                      </td>

                      {/* Stock Level */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-1">
                          <span className={`font-mono text-sm font-bold ${lowStock ? 'text-amber-450' : 'text-gray-200'}`}>
                            {p.stockLevel} {isEditing ? (
                              <input
                                id={`edit-p-unit-${p.id}`}
                                type="text"
                                value={editUnit}
                                onChange={(e) => setEditUnit(e.target.value)}
                                className="w-10 text-[10px] border border-gray-700 bg-[#1F1F27] text-gray-100 rounded px-1.5"
                              />
                            ) : p.unit}
                          </span>
                          <div className="w-24 bg-gray-800 h-1.5 rounded-full overflow-hidden">
                            <div 
                              style={{ width: `${Math.min((p.stockLevel / 100) * 100, 100)}%` }} 
                              className={`h-full ${lowStock ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            ></div>
                          </div>
                        </div>
                      </td>

                      {/* Buy Price */}
                      <td className="py-4 px-4 font-mono font-medium text-gray-300">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <span>$</span>
                            <input
                              id={`edit-p-buy-${p.id}`}
                              type="number"
                              step="0.01"
                              value={editBuyPrice}
                              onChange={(e) => setEditBuyPrice(parseFloat(e.target.value) || 0)}
                              className="w-16 border border-gray-700 bg-[#1F1F27] text-gray-100 rounded px-1.5 py-0.5 text-xs text-right focus:outline-none"
                            />
                          </div>
                        ) : (
                          `$${p.buyPrice.toFixed(2)}`
                        )}
                      </td>

                      {/* Sell Price */}
                      <td className="py-4 px-4 font-mono font-medium text-gray-300">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <span>$</span>
                            <input
                              id={`edit-p-sell-${p.id}`}
                              type="number"
                              step="0.01"
                              value={editSellPrice}
                              onChange={(e) => setEditSellPrice(parseFloat(e.target.value) || 0)}
                              className="w-16 border border-gray-700 bg-[#1F1F27] text-gray-100 rounded px-1.5 py-0.5 text-xs text-right focus:outline-none"
                            />
                          </div>
                        ) : (
                          `$${p.sellPrice.toFixed(2)}`
                        )}
                      </td>

                      {/* Margin Analysis */}
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-mono font-bold rounded-full ${
                          Number(marginPercent) > 40 
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
                        }`}>
                          {marginPercent}%
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-2 text-right">
                            <button
                              onClick={() => saveProductEdit(p.id, p.stockLevel)}
                              id={`save-p-edit-${p.id}`}
                              className="p-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium text-[10px] cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingProductId(null)}
                              className="p-1 px-2 border border-gray-700 hover:bg-gray-800 rounded text-gray-400 font-medium text-[10px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => startEditing(p)}
                              id={`btn-edit-product-${p.id}`}
                              className="p-1.5 text-gray-400 hover:text-indigo-400 hover:bg-[#1F1F27] rounded transition-all cursor-pointer"
                              title="Edit product info"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteProduct(p.id)}
                              id={`btn-delete-product-${p.id}`}
                              className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-[#1F1F27] rounded transition-all cursor-pointer"
                              title="Delete product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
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

      {/* Add Product Modal Drawer */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="add-product-modal">
          <div className="bg-[#16161D] rounded-xl shadow-xl border border-gray-800 max-w-md w-full overflow-hidden text-gray-100">
            <div className="bg-[#1F1F27] border-b border-gray-850 px-5 py-4 flex items-center justify-between">
              <h3 className="text-base font-sans font-bold text-white">Add New Inventory Item</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-gray-450 hover:text-white hover:bg-gray-800 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formFeedback && (
              <div className={`m-4 p-3 rounded-md text-xs font-medium border ${
                formFeedback.success ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-300' : 'bg-red-500/15 border-red-500/20 text-red-300'
              }`}>
                {formFeedback.message}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4 text-left">
              <div>
                <label className="block text-xs font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Product Name
                </label>
                <input
                  id="modal-add-name"
                  type="text"
                  required
                  placeholder="e.g. Gourmet Honey Toast"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    SKU Code
                  </label>
                  <input
                    id="modal-add-sku"
                    type="text"
                    required
                    value={newSKU}
                    onChange={(e) => setNewSKU(e.target.value)}
                    className="w-full text-xs font-mono border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Category Group
                  </label>
                  <input
                    id="modal-add-cat"
                    type="text"
                    required
                    placeholder="e.g. Coffee, Packages"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Buy Price ($)
                  </label>
                  <input
                    id="modal-add-buy"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={newBuyPrice}
                    onChange={(e) => setNewBuyPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Sell Price ($)
                  </label>
                  <input
                    id="modal-add-sell"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={newSellPrice}
                    onChange={(e) => setNewSellPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Unit Size
                  </label>
                  <input
                    id="modal-add-unit"
                    type="text"
                    required
                    placeholder="e.g. kg, pcs"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Starting Stock Level (Opening Inventory)
                </label>
                <input
                  id="modal-add-stock"
                  type="number"
                  min="0"
                  required
                  value={initialStock}
                  onChange={(e) => setInitialStock(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div className="pt-3 border-t border-gray-850 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-700 hover:bg-gray-800 text-gray-300 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="modal-submit-add-product"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer active:scale-97 transition-all"
                >
                  Create & Initialize
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
