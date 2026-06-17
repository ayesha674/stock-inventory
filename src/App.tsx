import React, { useState, useEffect } from 'react';
import { Product, LedgerTransaction, Supplier, Customer } from './types';
import Dashboard from './components/Dashboard';
import InventoryList from './components/InventoryList';
import TransactionsLedger from './components/TransactionsLedger';
import InvoiceGenerator from './components/InvoiceGenerator';
import EntitiesList from './components/EntitiesList';
import FlutterArchitectHub from './components/FlutterArchitectHub';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  Package, 
  ArrowLeftRight, 
  FileText, 
  Users, 
  BookOpen, 
  Smartphone,
  Download
} from 'lucide-react';

const DEFAULT_PRODUCTS: Product[] = [
  { id: 'PROD-1', name: 'Premium Espresso Roast Beans', sku: 'COF-ROAST-001', category: 'Coffee Beans', buyPrice: 12.50, sellPrice: 22.00, stockLevel: 75, unit: 'kg' },
  { id: 'PROD-2', name: 'Compostable Cups 12oz', sku: 'PAC-CUPS-301', category: 'Packaging', buyPrice: 0.10, sellPrice: 0.25, stockLevel: 850, unit: 'pcs' },
  { id: 'PROD-3', name: 'Whole Milk Dairy cartons', sku: 'DIA-MILK-102', category: 'Dairy', buyPrice: 2.20, sellPrice: 3.50, stockLevel: 32, unit: 'liters' },
  { id: 'PROD-4', name: 'Organic Clover Honey Jars', sku: 'SWE-HONEY-201', category: 'Sweeteners', buyPrice: 5.50, sellPrice: 9.00, stockLevel: 18, unit: 'jars' },
  { id: 'PROD-5', name: 'Cold Brew Bottled Tea (Ready)', sku: 'COF-COLD-005', category: 'Bottled', buyPrice: 1.50, sellPrice: 4.20, stockLevel: 45, unit: 'bottles' }
];

const DEFAULT_SUPPLIERS: Supplier[] = [
  { id: 'SUPP-1', name: 'Marcus Bean', company: 'Apex Coffee bean Imports', phone: '+1 555-0101', email: 'orders@apexcoffee.com' },
  { id: 'SUPP-2', name: 'Clara Milk', company: 'Dairy Valley Fields', phone: '+1 555-0202', email: 'sales@dairyvalley.com' },
  { id: 'SUPP-3', name: 'Joe Pack', company: 'EcoBags & Cups Co.', phone: '+1 555-0303', email: 'billing@ecopack.com' }
];

const DEFAULT_CUSTOMERS: Customer[] = [
  { id: 'CUST-1', name: 'Sarah Connor', phone: '+1 555-0404', email: 'sconnor@cyberdyne.com' },
  { id: 'CUST-2', name: 'Peter Parker', phone: '+1 555-0505', email: 'dailybugle@parker.com' },
  { id: 'CUST-3', name: 'Tony Stark', phone: '+1 555-0606', email: 'tony@starkindustries.com' }
];

const DEFAULT_TRANSACTIONS: LedgerTransaction[] = [
  // June
  { id: 'TX-1', type: 'OUT', productId: 'PROD-1', quantity: 15, pricePerUnit: 22.00, entityId: 'CUST-1', timestamp: '2026-06-12T10:30:00.000Z', notes: 'Corporate recurring office supply checkout' },
  { id: 'TX-2', type: 'OUT', productId: 'PROD-3', quantity: 20, pricePerUnit: 3.50, entityId: 'CUST-2', timestamp: '2026-06-14T11:45:00.000Z', notes: 'Weekend bulk event sale' },
  { id: 'TX-3', type: 'IN', productId: 'PROD-3', quantity: 40, pricePerUnit: 2.20, entityId: 'SUPP-2', timestamp: '2026-06-15T09:00:00.000Z', notes: 'Routine dairy procurement delivery' },
  // May
  { id: 'TX-4', type: 'OUT', productId: 'PROD-1', quantity: 45, pricePerUnit: 22.00, entityId: 'CUST-3', timestamp: '2026-05-18T14:20:00.000Z', notes: 'Bulk cafeteria stock setup' },
  { id: 'TX-5', type: 'IN', productId: 'PROD-1', quantity: 80, pricePerUnit: 12.50, entityId: 'SUPP-1', timestamp: '2026-05-02T08:30:00.000Z', notes: 'Bulk green bean shipment' },
  { id: 'TX-6', type: 'OUT', productId: 'PROD-2', quantity: 500, pricePerUnit: 0.25, entityId: 'CUST-3', timestamp: '2026-05-20T10:00:00.000Z', notes: 'Branded catering cups' },
  { id: 'TX-7', type: 'IN', productId: 'PROD-2', quantity: 1000, pricePerUnit: 0.10, entityId: 'SUPP-3', timestamp: '2026-05-01T15:00:00.000Z', notes: 'May packaging replenishment' },
  // April
  { id: 'TX-8', type: 'OUT', productId: 'PROD-4', quantity: 25, pricePerUnit: 9.00, entityId: 'CUST-2', timestamp: '2026-04-10T12:00:00.000Z', notes: 'Spring sweeteners bundle checkout' },
  { id: 'TX-9', type: 'IN', productId: 'PROD-4', quantity: 30, pricePerUnit: 5.50, entityId: 'SUPP-2', timestamp: '2026-04-02T11:00:00.000Z', notes: 'Local hive honey delivery' },
  // March
  { id: 'TX-10', type: 'OUT', productId: 'PROD-5', quantity: 60, pricePerUnit: 4.20, entityId: 'CUST-1', timestamp: '2026-03-25T16:30:00.000Z', notes: 'Counter cash-out clearing' },
  { id: 'TX-11', type: 'IN', productId: 'PROD-5', quantity: 100, pricePerUnit: 1.50, entityId: 'SUPP-1', timestamp: '2026-03-05T09:30:00.000Z', notes: 'First bottled restock supply' }
];

type AppTab = 'DASHBOARD' | 'INVENTORY' | 'LEDGER' | 'INVOICING' | 'REALTIONS' | 'FLUTTER_HUB';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('DASHBOARD');

  // Load from local storage or fallback to defaults
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('is_products');
    return saved ? JSON.parse(saved) : DEFAULT_PRODUCTS;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('is_suppliers');
    return saved ? JSON.parse(saved) : DEFAULT_SUPPLIERS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('is_customers');
    return saved ? JSON.parse(saved) : DEFAULT_CUSTOMERS;
  });

  const [transactions, setTransactions] = useState<LedgerTransaction[]>(() => {
    const saved = localStorage.getItem('is_transactions');
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  // Save changes to local storage atomically
  useEffect(() => {
    localStorage.setItem('is_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('is_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('is_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('is_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // ==========================
  // CORE STOCK TRANSACTION MATH
  // Formula: Stock = Opening + Purchases - Sales
  // Validation: Prevent stock level from falling below zero
  // ==========================
  const handleAddTransaction = (
    type: 'IN' | 'OUT',
    productId: string,
    quantity: number,
    pricePerUnit: number,
    entityId: string,
    notes?: string
  ): { success: boolean; message: string } => {
    // 1. Locate product
    const targetProduct = products.find(p => p.id === productId);
    if (!targetProduct) {
      return { success: false, message: 'CRITICAL: Targeted product SKU not found.' };
    }

    // 2. Perform math and integrity check bounds
    const change = type === 'IN' ? quantity : -quantity;
    const computedNextStock = targetProduct.stockLevel + change;

    if (computedNextStock < 0) {
      return {
        success: false,
        message: `OUT OF BOUNDS: Cannot checkout item. Stock for "${targetProduct.name}" would drop to ${computedNextStock}. Available buffer is only ${targetProduct.stockLevel} ${targetProduct.unit}.`
      };
    }

    // 3. Complete transaction: Update product stock level
    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === productId ? { ...p, stockLevel: computedNextStock } : p
      )
    );

    // 4. Record ledger transaction
    const newTx: LedgerTransaction = {
      id: 'TX-' + Date.now() + '-' + Math.floor(Math.random() * 100),
      type,
      productId,
      quantity,
      pricePerUnit,
      entityId,
      timestamp: new Date().toISOString(),
      notes: notes || (type === 'IN' ? 'Procurement Restock' : 'Checkout Sale')
    };

    setTransactions(prevTxs => [newTx, ...prevTxs]);

    const entityName = type === 'IN'
      ? (suppliers.find(s => s.id === entityId)?.company || 'Supplier')
      : (customers.find(c => c.id === entityId)?.name || 'Customer');

    return {
      success: true,
      message: `Transaction verified! Recorded ${type === 'IN' ? 'Restock of' : 'Checkout of'} ${quantity} units with ${entityName}.`
    };
  };

  // ==========================
  // EXCEL / CSV REPORT EXPORTER
  // ==========================
  const exportStockReportToCSV = () => {
    const headers = ['Product ID', 'SKU ID', 'Product Name', 'Category Group', 'Opening Price ($)', 'Retail Price ($)', 'Stock Level', 'Unit Measure', 'Asset Value ($)'];
    const rows = products.map(p => [
      p.id,
      p.sku,
      p.name,
      p.category,
      p.buyPrice.toFixed(2),
      p.sellPrice.toFixed(2),
      p.stockLevel,
      p.unit,
      (p.stockLevel * p.buyPrice).toFixed(2)
    ]);

    // Build standard CSV
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = `SmallBusiness_StockReport_${new Date().toISOString().split('T')[0]}.csv`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddProduct = (newProd: Omit<Product, 'stockLevel'>, initialStock: number): { success: boolean; message: string } => {
    const skuExists = products.some(p => p.sku.toLowerCase() === newProd.sku.toLowerCase());
    if (skuExists) {
      return { success: false, message: `SKU Conflict: Code "${newProd.sku}" is already assigned to another item.` };
    }

    const prodRecord: Product = {
      ...newProd,
      stockLevel: initialStock
    };

    setProducts(prev => [...prev, prodRecord]);

    // Insert an initial restock transaction if starting level > 0 so ledger matches
    if (initialStock > 0) {
      const dummySupplierId = suppliers[0]?.id || 'SUPP-1';
      const initialTx: LedgerTransaction = {
        id: 'TX-INIT-' + Date.now(),
        type: 'IN',
        productId: prodRecord.id,
        quantity: initialStock,
        pricePerUnit: prodRecord.buyPrice,
        entityId: dummySupplierId,
        timestamp: new Date().toISOString(),
        notes: 'Initial Stock Valuation balance setup'
      };
      setTransactions(prev => [initialTx, ...prev]);
    }

    return { success: true, message: `Successfully registered product "${prodRecord.name}" into inventory!` };
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const handleDeleteProduct = (id: string): { success: boolean; message: string } => {
    // Check if the product has associated ledger entries
    const hasHistory = transactions.some(t => t.productId === id);
    if (hasHistory) {
      return {
        success: false,
        message: 'Database Restrain: Cannot delete. Product has active transaction ledger history'
      };
    }

    setProducts(prev => prev.filter(p => p.id !== id));
    return { success: true, message: 'Product removed from registration catalog.' };
  };

  const handleAddSupplier = (sup: Supplier) => {
    setSuppliers(prev => [...prev, sup]);
  };

  const handleAddCustomer = (cust: Customer) => {
    setCustomers(prev => [...prev, cust]);
  };

  return (
    <div className="min-h-screen bg-[#0F0F12] text-gray-100 flex flex-col justify-between font-sans" id="full-app-root">
      
      {/* Top Banner Navigation Header */}
      <header className="bg-[#16161D] border-b border-gray-800 sticky top-0 z-40 shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg text-white">
              <Package className="w-5 h-5 shrink-0" />
            </div>
            <div>
              <h1 className="text-sm font-sans font-extrabold tracking-tight text-gray-100 uppercase">
                INVENTO <span className="text-indigo-400">ARCH</span>
              </h1>
              <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">High-Performance Stock Core</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportStockReportToCSV}
              id="export-stock-csv-btn"
              className="px-3.5 py-1.5 border border-gray-850 bg-[#1F1F27] hover:bg-gray-800 text-gray-300 hover:text-white rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-97"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setActiveTab('FLUTTER_HUB')}
              className={`px-4 py-1.5 rounded-full text-xs font-sans font-bold flex items-center gap-1.5 transition-all border shrink-0 cursor-pointer ${
                activeTab === 'FLUTTER_HUB'
                  ? 'bg-indigo-600 border-indigo-700 text-white shadow-xs'
                  : 'bg-[#1F1F27] border-gray-800 hover:bg-gray-800 text-indigo-400'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Flutter Architect Hub</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-grow w-full pb-28 print:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === 'DASHBOARD' && (
              <Dashboard
                products={products}
                suppliers={suppliers}
                customers={customers}
                transactions={transactions}
                onAddTransaction={handleAddTransaction}
              />
            )}

            {activeTab === 'INVENTORY' && (
              <InventoryList
                products={products}
                onAddProduct={handleAddProduct}
                onUpdateProduct={handleUpdateProduct}
                onDeleteProduct={handleDeleteProduct}
              />
            )}

            {activeTab === 'LEDGER' && (
              <TransactionsLedger
                transactions={transactions}
                products={products}
                suppliers={suppliers}
                customers={customers}
                onAddTransaction={handleAddTransaction}
              />
            )}

            {activeTab === 'INVOICING' && (
              <InvoiceGenerator
                customers={customers}
                products={products}
              />
            )}

            {activeTab === 'REALTIONS' && (
              <EntitiesList
                suppliers={suppliers}
                customers={customers}
                onAddSupplier={handleAddSupplier}
                onAddCustomer={handleAddCustomer}
              />
            )}

            {activeTab === 'FLUTTER_HUB' && (
              <FlutterArchitectHub />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Sticky Tab Navigation Deck (Instructed Constraint) */}
      <nav className="fixed bottom-0 inset-x-0 bg-[#16161D] border-t border-gray-850 py-2.5 shadow-2xl z-40 print:hidden shrink-0 animate-slide-up" id="bottom-navigation-deck">
        <div className="max-w-md mx-auto px-4 flex items-center justify-around">
          
          {/* Dashboard */}
          <button
            onClick={() => setActiveTab('DASHBOARD')}
            id="nav-tab-dashboard"
            className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all ${
              activeTab === 'DASHBOARD' ? 'text-indigo-400 scale-105' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <BarChart3 className="w-5 h-5 animate-pulse-subtle" />
            <span className="text-[10px] font-sans font-semibold mt-1">Dashboard</span>
          </button>

          {/* Catalog */}
          <button
            onClick={() => setActiveTab('INVENTORY')}
            id="nav-tab-inventory"
            className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all ${
              activeTab === 'INVENTORY' ? 'text-indigo-400 scale-105' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Package className="w-5 h-5" />
            <span className="text-[10px] font-sans font-semibold mt-1">Stock</span>
          </button>

          {/* Ledger */}
          <button
            onClick={() => setActiveTab('LEDGER')}
            id="nav-tab-ledger"
            className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all ${
              activeTab === 'LEDGER' ? 'text-indigo-400 scale-105' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <ArrowLeftRight className="w-5 h-5" />
            <span className="text-[10px] font-sans font-semibold mt-1">Ledger</span>
          </button>

          {/* Invoicing */}
          <button
            onClick={() => setActiveTab('INVOICING')}
            id="nav-tab-invoicing"
            className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all ${
              activeTab === 'INVOICING' ? 'text-indigo-400 scale-105' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[10px] font-sans font-semibold mt-1">Invoice</span>
          </button>

          {/* Relations */}
          <button
            onClick={() => setActiveTab('REALTIONS')}
            id="nav-tab-relations"
            className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all ${
              activeTab === 'REALTIONS' ? 'text-indigo-400 scale-105' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-sans font-semibold mt-1">Contacts</span>
          </button>

        </div>
      </nav>
    </div>
  );
}
