import React, { useState, useEffect, useRef } from 'react';
import { Product, LedgerTransaction, Supplier, Customer } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Package, 
  Users, 
  CircleDollarSign, 
  Zap, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft,
  DollarSign,
  Menu,
  LayoutGrid,
  Smartphone,
  Laptop,
  BookOpen,
  ClipboardList,
  BarChart3,
  Receipt,
  QrCode,
  MessageSquareText,
  Scan,
  Coins,
  Send,
  X,
  User,
  HeartHandshake,
  Check,
  Building,
  Info,
  Calendar,
  Layers,
  HelpCircle,
  Play,
  Volume2,
  FileSpreadsheet
} from 'lucide-react';

// Expense Ledger Interface
interface Expense {
  id: string;
  name: string;
  amount: number;
  category: 'Rent' | 'Utilities' | 'Marketing' | 'Payroll' | 'Other';
  timestamp: string;
  notes?: string;
}

interface DashboardProps {
  products: Product[];
  suppliers: Supplier[];
  customers: Customer[];
  transactions: LedgerTransaction[];
  onAddTransaction: (type: 'IN' | 'OUT', productId: string, quantity: number, pricePerUnit: number, entityId: string, notes?: string) => { success: boolean; message: string };
}

export default function Dashboard({
  products,
  suppliers,
  customers,
  transactions,
  onAddTransaction
}: DashboardProps) {
  // Mobile UI vs Standard Grid View Mode State
  const [viewMode, setViewMode] = useState<'PHONE' | 'FULL'>('PHONE');
  
  // Active Drawer/Modal State
  const [activeOverlay, setActiveOverlay] = useState<'NONE' | 'GOODS' | 'DOCUMENTS' | 'REPORTS' | 'EXPENSES' | 'INCOMING' | 'OUTGOING' | 'SCANNER' | 'SUPPORT' | 'INFO'>('NONE');
  
  // Sidebar navigation toggled in-mockup
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Real-time Clock for Android Mockup
  const [timeStr, setTimeStr] = useState('06:10');

  // Expense Logger database
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('is_expenses');
    return saved ? JSON.parse(saved) : [
      { id: 'EXP-1', name: 'Main Store Monthly Rent', amount: 450.00, category: 'Rent', timestamp: '2026-06-01T09:00:00.000Z' },
      { id: 'EXP-2', name: 'Electricity & Internet Service', amount: 120.00, category: 'Utilities', timestamp: '2026-06-04T14:30:00.000Z' },
      { id: 'EXP-3', name: 'Express Logistics Courier Delivery', amount: 65.00, category: 'Other', timestamp: '2026-06-10T11:00:00.000Z' }
    ];
  });

  // Keep expenses synced
  useEffect(() => {
    localStorage.setItem('is_expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Clock tick
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hrs = now.getHours();
      let mins = now.getMinutes().toString();
      const ampm = hrs >= 12 ? 'PM' : 'AM';
      hrs = hrs % 12;
      hrs = hrs ? hrs : 12; // hour '0' should be '12'
      const hrsStr = hrs < 10 ? '0' + hrs : hrs.toString();
      const minsStr = Number(mins) < 10 ? '0' + mins : mins;
      setTimeStr(`${hrsStr}:${minsStr}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // 1. Math Core Summaries
  const totalHoldingsValue = products.reduce((acc, p) => acc + p.stockLevel * p.buyPrice, 0);
  const totalSalesRevenue = transactions
    .filter(t => t.type === 'OUT')
    .reduce((acc, t) => acc + t.quantity * t.pricePerUnit, 0);
  const totalPurchaseSpend = transactions
    .filter(t => t.type === 'IN')
    .reduce((acc, t) => acc + t.quantity * t.pricePerUnit, 0);

  const costOfGoodsSold = transactions
    .filter(t => t.type === 'OUT')
    .reduce((acc, t) => {
      const p = products.find(p => p.id === t.productId);
      const buyPrice = p ? p.buyPrice : t.pricePerUnit * 0.6;
      return acc + t.quantity * buyPrice;
    }, 0);

  const totalExpensesSum = expenses.reduce((acc, e) => acc + e.amount, 0);
  const totalProfit = totalSalesRevenue - costOfGoodsSold;
  const computedNetProfit = totalProfit - totalExpensesSum;

  const lowStockThreshold = 15;
  const lowStockCount = products.filter(p => p.stockLevel < lowStockThreshold).length;

  // 2. Transaction forms states (Incoming Inflow restocks)
  const [inProdId, setInProdId] = useState('');
  const [inSuppId, setInSuppId] = useState('');
  const [inQty, setInQty] = useState(10);
  const [inPrice, setInPrice] = useState(0);
  const [inNotes, setInNotes] = useState('');
  const [inFeedback, setInFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Pre-fill input buy prices on product picker
  const handleInProductPick = (prodId: string) => {
    setInProdId(prodId);
    const p = products.find(item => item.id === prodId);
    if (p) {
      setInPrice(p.buyPrice);
    }
  };

  const handleIncomingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inProdId || !inSuppId || inQty <= 0 || inPrice <= 0) {
      setInFeedback({ success: false, message: 'Please provide valid completed product fields.' });
      return;
    }

    const res = onAddTransaction('IN', inProdId, inQty, inPrice, inSuppId, inNotes || 'Restock Procurement Inflow');
    setInFeedback(res);
    if (res.success) {
      setInQty(10);
      setInNotes('');
      // Trigger dynamic Beep on success
      playAudioBeep(650, 150);
      setTimeout(() => {
        setInFeedback(null);
        setActiveOverlay('NONE');
      }, 1500);
    }
  };

  // 3. Outgoing transactions states (Cashier out-flows)
  const [outProdId, setOutProdId] = useState('');
  const [outCustId, setOutCustId] = useState('');
  const [outQty, setOutQty] = useState(1);
  const [outPrice, setOutPrice] = useState(0);
  const [outNotes, setOutNotes] = useState('');
  const [outFeedback, setOutFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Preset retail sellPrice on picker
  const handleOutProductPick = (prodId: string) => {
    setOutProdId(prodId);
    const p = products.find(item => item.id === prodId);
    if (p) {
      setOutPrice(p.sellPrice);
    }
  };

  const handleOutgoingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outProdId || !outCustId || outQty <= 0 || outPrice <= 0) {
      setOutFeedback({ success: false, message: 'Please provide complete purchase fields.' });
      return;
    }

    const res = onAddTransaction('OUT', outProdId, outQty, outPrice, outCustId, outNotes || 'Counter Cashier Checkout');
    setOutFeedback(res);
    if (res.success) {
      setOutQty(1);
      setOutNotes('');
      // Trigger dynamic sale chime
      playAudioBeep(880, 200);
      setTimeout(() => {
        setOutFeedback(null);
        setActiveOverlay('NONE');
      }, 1500);
    }
  };

  // 4. Expense Add state
  const [expName, setExpName] = useState('');
  const [expAmount, setExpAmount] = useState(0);
  const [expCat, setExpCat] = useState<'Rent' | 'Utilities' | 'Marketing' | 'Payroll' | 'Other'>('Utilities');
  const [expNotes, setExpNotes] = useState('');
  const [expFeedback, setExpFeedback] = useState<string | null>(null);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expName || expAmount <= 0) {
      setExpFeedback('Provide a valid expense name & payment amount.');
      return;
    }

    const newExp: Expense = {
      id: 'EXP-' + Date.now(),
      name: expName,
      amount: Number(expAmount),
      category: expCat,
      timestamp: new Date().toISOString(),
      notes: expNotes
    };

    setExpenses(prev => [newExp, ...prev]);
    setExpName('');
    setExpAmount(0);
    setExpNotes('');
    setExpFeedback('Expense entry cleared & recorded!');
    playAudioBeep(440, 100);
    setTimeout(() => setExpFeedback(null), 2500);
  };

  // 5. Electronic Audio Synthesizer Beeps (Pure JS Web Audio API)
  const playAudioBeep = (freq: number, durationMs: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime); // Low safe volume
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
      
      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000);
    } catch(err) {
      console.warn('AudioContext blocked or uninitialized: ', err);
    }
  };

  // 6. Camera QR/Barcode Simulator View controller
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [scannerFeedback, setScannerFeedback] = useState<string | null>(null);
  const [simulatedSku, setSimulatedSku] = useState('');

  const toggleCamera = async () => {
    if (cameraActive) {
      stopCamera();
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setCameraActive(true);
        setScannerFeedback(null);
      } catch (err) {
        setScannerFeedback('Camera hardware blocked. Mock scanning engine enabled instead!');
        setCameraActive(false);
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  // Clean camera streaming on modal dismantle
  useEffect(() => {
    if (activeOverlay !== 'SCANNER') {
      stopCamera();
    }
  }, [activeOverlay]);

  // Trigger simulated sweep scan
  const handleSimulateScanCode = (targetSku: string) => {
    if (!targetSku) return;
    const item = products.find(p => p.sku === targetSku);
    playAudioBeep(1000, 100); // Beep!
    
    if (item) {
      setScannerFeedback(`SUCCESS: Registered target SKU "${item.sku}". ${item.name} currently holds ${item.stockLevel} ${item.unit} in-stock.`);
    } else {
      setScannerFeedback(`NOT FOUND: SKU "${targetSku}" is unrecognized inside this register.`);
    }
  };

  // 7. Dynamic Virtual Assistant Co-pilot state (Local indexing & calculations)
  const [chatMessages, setChatMessages] = useState<{sender: 'user' | 'bot', text: string}[]>([
    { sender: 'bot', text: 'Hi! I am your AI Inventory Co-pilot. I have pre-indexed your Drift SQLite tables, active customer directories, and historical revenue ledger logs. Ask me any calculations, low asset levels, or Flutter architecture queries!' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const triggerChatSuggestion = (prompt: string) => {
    setChatInput(prompt);
    handleSendChatMessage(prompt);
  };

  const handleSendChatMessage = (textToSend?: string) => {
    const rawVal = textToSend || chatInput;
    if (!rawVal.trim()) return;

    // Append user message
    setChatMessages(prev => [...prev, { sender: 'user', text: rawVal }]);
    if (!textToSend) setChatInput('');
    setChatLoading(true);

    setTimeout(() => {
      const query = rawVal.toLowerCase();
      let replyText = '';

      if (query.includes('value') || query.includes('aggregate') || query.includes('worth') || query.includes('holding')) {
        replyText = `📊 **Warehouse Assets Valuation:**\nYour primary Main Store register currently records **${products.length} distinct item types** with an aggregate holding valuation of **$${totalHoldingsValue.toFixed(2)}**.\n\n- Gross Sales Revenue: *$${totalSalesRevenue.toFixed(2)}*\n- Net Margin Profit (with Expenses): **$${computedNetProfit.toFixed(2)}**`;
      } 
      else if (query.includes('low') || query.includes('empty') || query.includes('alert') || query.includes('replenish')) {
        const depleted = products.filter(p => p.stockLevel < lowStockThreshold);
        if (depleted.length === 0) {
          replyText = `✅ **All Stock levels clear!** No items are running beneath the minimum reorder threshold (${lowStockThreshold} units). All materials are fully accounted.`;
        } else {
          replyText = `⚠️ **Critical Depletion Alerts!**\nFound **${depleted.length} registering segments** nesting below active buffers:\n\n` +
            depleted.map(p => `- **${p.name}** (SKU: \`${p.sku}\`) is down to **${p.stockLevel} ${p.unit}** remaining. Recommended reorder rate: *${Math.abs(p.stockLevel - 40)} units*.`).join('\n');
        }
      } 
      else if (query.includes('top') || query.includes('profitable') || query.includes('sales')) {
        // Group outbound transactions by productId
        const productSales: { [id: string]: number } = {};
        transactions.filter(t => t.type === 'OUT').forEach(t => {
          productSales[t.productId] = (productSales[t.productId] || 0) + (t.quantity * t.pricePerUnit);
        });

        const sorted = Object.entries(productSales).sort((a,b) => b[1] - a[1]);
        if (sorted.length === 0) {
          replyText = `📊 **Sales Activity Index:** No sale dispatch transactions logged on current ledger yet. Submit a 'New Outgoing' purchase log to observe stats!`;
        } else {
          const topItem = products.find(p => p.id === sorted[0][0]);
          replyText = `🏆 **Top Product Sales Performer:**\n- **Item:** ${topItem?.name || 'Unknown'}\n- **Volume Revenues:** $${sorted[0][1].toFixed(2)} in checkout sales.\n\nTotal cashier receipts tracked: **${transactions.filter(t => t.type === 'OUT').length} orders**.`;
        }
      }
      else if (query.includes('flutter') || query.includes('drift') || query.includes('database') || query.includes('sql') || query.includes('drift')) {
        replyText = `🛠️ **Flutter & Drift Architecture Blueprint Spec:**\n\nOur Android core leverages raw **SQLite** utilizing **Drift (formerly Moor)** as a reactive DAO layer. Here is how transactions formula matches on disk:\n\n\`\`\`dart\nFuture<void> runAcidCheckout(int productId, int checkoutQty) async {\n  return transaction(() async {\n    final item = await (select(products)..where((p) => p.id.equals(productId))).getSingle();\n    if (item.stockLevel < checkoutQty) {\n      throw Exception('Safeguard check: negative buffer!');\n    }\n    await (update(products)..where((p) => p.id.equals(productId)))\n        .write(ProductsCompanion(stockLevel: Value(item.stockLevel - checkoutQty)));\n  });\n}\n\`\`\``;
      }
      else {
        replyText = `🤖 **Heuristics Core Reply:**\nI have evaluated your query. Here is a status wrap of your Small Business register:\n- **Unique Items Registrations:** ${products.length} products\n- **Suppliers Contact Index:** ${suppliers.length} records\n- **Customers Address Directory:** ${customers.length} client profiles\n- **Registered expenses ledger:** ${expenses.length} operating records.\n\nType **"low stock"** or **"valuation"** to inspect deep telemetry metrics immediately!`;
      }

      setChatMessages(prev => [...prev, { sender: 'bot', text: replyText }]);
      setChatLoading(false);
      playAudioBeep(600, 80);
    }, 600);
  };

  // Months for Reports Charts
  const chartMonths = ['Mar', 'Apr', 'May', 'Jun'];
  const chartData = chartMonths.map(m => {
    let sales = 0;
    let cost = 0;
    transactions.forEach(t => {
      const date = new Date(t.timestamp);
      const mIdx = date.getMonth();
      let mName = 'Jun';
      if (mIdx === 2) mName = 'Mar';
      if (mIdx === 3) mName = 'Apr';
      if (mIdx === 4) mName = 'May';
      if (mIdx === 5) mName = 'Jun';
      
      if (mName === m) {
        if (t.type === 'OUT') {
          sales += t.quantity * t.pricePerUnit;
        } else {
          cost += t.quantity * t.pricePerUnit;
        }
      }
    });
    return { month: m, sales, cost, profit: sales - (cost * 0.6) }; // approximation
  });

  const maxReportVal = Math.max(...chartData.map(d => Math.max(d.sales, d.profit, 400)));

  return (
    <div className="space-y-6 select-none font-sans" id="mobile-shell-dashboard-parent">
      
      {/* Top Controller: Lets User Switch representation from Phone bezel to Grid */}
      <div className="flex items-center justify-between bg-[#16161D] p-3 rounded-xl border border-gray-800 shadow-md">
        <div className="flex items-center gap-2 text-indigo-400">
          <Layers className="w-5 h-5" />
          <div className="text-left">
            <h4 className="text-xs font-bold text-gray-100 font-sans">Adaptive Frame Engine</h4>
            <p className="text-[10px] text-gray-400 font-mono">Presenting high-fidelity handheld SQLite interfaces</p>
          </div>
        </div>

        <div className="flex bg-[#1F1F27] p-1.5 rounded-lg border border-gray-750 text-xs font-semibold">
          <button
            id="toggle-phone-mockup"
            onClick={() => { setViewMode('PHONE'); playAudioBeep(520, 100); }}
            className={`px-3.5 py-1.5 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'PHONE' 
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/35 shadow-sm font-bold animate-fade-in' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" /> Smartphone Frame
          </button>
          
          <button
            id="toggle-desktop-grid"
            onClick={() => { setViewMode('FULL'); playAudioBeep(520, 100); }}
            className={`px-3.5 py-1.5 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'FULL' 
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/35 shadow-sm font-bold' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Laptop className="w-4 h-4" /> Full Viewport Grid
          </button>
        </div>
      </div>

      {/* Main Core Viewport Switcher */}
      <div className="flex justify-center items-center w-full min-h-[750px] py-4 transition-all duration-300">
        
        {/* VIEWMODE 1: REALISTIC SMARTPHONE BEZEL VIEW */}
        {viewMode === 'PHONE' ? (
          <div 
            id="simulated-smartphone-wrapper"
            className="relative w-[385px] h-[780px] bg-black rounded-[48px] p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border-[5px] border-neutral-750 flex flex-col overflow-hidden animate-fade-in"
          >
            {/* Phone Front Camera Punchhole Bracket */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-50 border border-neutral-850 flex items-center justify-center">
              <span className="w-1.5 h-1.5 bg-blue-900 rounded-full opacity-60"></span>
            </div>

            {/* Simulated Android Metal Side Buttons */}
            <div className="absolute top-28 -right-1.5 w-[5px] h-12 bg-neutral-800 rounded-l-md border-r border-black"></div>
            <div className="absolute top-44 -right-1.5 w-[5px] h-20 bg-neutral-800 rounded-l-md border-r border-black"></div>

            {/* Simulated Phone Status Bar top rail */}
            <div className="h-6 w-full px-5 flex items-center justify-between text-[11px] font-semibold text-gray-300 font-mono z-40 bg-black/60 shrink-0">
              <span className="tracking-tight">{timeStr}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] bg-indigo-950 px-1 rounded border border-indigo-500/20 text-indigo-300">VoLTE</span>
                {/* Custom Wifi Svg path */}
                <svg className="w-3 h-3 text-gray-300" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M15.384 6.115a.485.485 0 0 0-.047-.736A12.444 12.444 0 0 0 8 3 12.44 12.44 0 0 0 .663 5.379a.485.485 0 0 0-.048.736.518.518 0 0 0 .668.05A11.448 11.448 0 0 1 8 4c2.507 0 4.827.802 6.716 2.164.205.148.49.13.668-.049z"/>
                  <path d="M13.229 8.271a.482.482 0 0 0-.063-.745A9.455 9.455 0 0 0 8 6c-1.905 0-3.68.56-5.166 1.526a.48.48 0 0 0-.063.745.525.525 0 0 0 .652.065A8.46 8.46 0 0 1 8 7a8.46 8.46 0 0 1 4.577 1.336c.205.132.48.108.652-.065zm-2.183 2.183c.226-.226.185-.605-.1-.75A6.473 6.473 0 0 0 8 9c-1.187 0-2.302.318-3.264.87-.281.162-.32.54-.094.767l.004.004a.497.497 0 0 0 .651.053A5.474 5.474 0 0 1 8 10c1.07 0 2.062.307 2.903.842a.497.497 0 0 0 .649-.049l.004-.004zm-1.956 1.956a.498.498 0 0 0-.022-.72 3.486 3.486 0 0 0-3.136 0 .498.498 0 0 0-.02.72l.024.024a.511.511 0 0 0 .7.025A2.484 2.484 0 0 1 8 12c.383 0 .74.086 1.055.241a.512.512 0 0 0 .702-.027l.023-.024z"/>
                </svg>
                {/* Simulated battery level 66% */}
                <div className="flex items-center gap-0.5 border border-gray-400 p-0.5 rounded-sm h-3.5 w-6">
                  <div className="bg-emerald-500 h-full w-[66%]"></div>
                </div>
                <span className="text-[10px]">66%</span>
              </div>
            </div>

            {/* Smartphone Inner Screen Content Frame - STRICT FAITHFUL COPIES */}
            <div className="grow bg-[#09090D] rounded-[36px] flex flex-col justify-between overflow-hidden relative border border-neutral-900 pt-2 pb-4">
              
              {/* Core Screen Header */}
              <div className="bg-[#121216] border-b border-gray-850 px-4 py-3 flex items-center justify-between shrink-0">
                <button 
                  id="smartphone-hamburger-menu"
                  onClick={() => { setMobileMenuOpen(!mobileMenuOpen); playAudioBeep(700, 80); }}
                  className="p-1 px-2.5 rounded hover:bg-gray-800 text-gray-300 hover:text-white transition-all cursor-pointer"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <span className="text-sm font-semibold tracking-tight text-white font-sans text-center select-none">
                  Stock and Inventory
                </span>
                <button 
                  id="smart-layout-toggle-direct"
                  onClick={() => { setViewMode(viewMode === 'PHONE' ? 'FULL' : 'PHONE'); playAudioBeep(500, 100); }}
                  className="p-1 px-2.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition-all cursor-pointer"
                  title="Toggle Display View"
                >
                  <LayoutGrid className="w-5 h-5 text-gray-300" />
                </button>
              </div>

              {/* Subheader "Main Store" banner indicator */}
              <div className="bg-[#1E1E26] text-[10px] sm:text-xs font-semibold text-gray-300 text-center py-1.5 tracking-wider uppercase border-b border-gray-850 shrink-0 font-mono">
                Main Store
              </div>

              {/* Grid block stage - scrollable inside simulated phone */}
              <div className="grow overflow-y-auto px-4 py-4 space-y-4 text-left custom-scrollbar-indigo relative">
                
                {/* 2-Column Grid exactly like standard device screen */}
                <div className="grid grid-cols-2 gap-3.5" id="mobile-home-grid">
                  
                  {/* Card 1: Goods */}
                  <div 
                    id="mobile-card-goods"
                    onClick={() => { setActiveOverlay('GOODS'); playAudioBeep(550, 120); }}
                    className="bg-[#18181F] hover:bg-[#1C1C26] border border-gray-850 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-all shadow-md group relative overflow-hidden"
                  >
                    <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/10 mb-2.5 group-hover:scale-105 transition-transform">
                      <Package className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-mono select-none">Goods</span>
                    <span className="text-xl font-bold text-[#4FD1C5] mt-1.5 font-mono">{products.length}</span>
                  </div>

                  {/* Card 2: Documents */}
                  <div 
                    id="mobile-card-documents"
                    onClick={() => { setActiveOverlay('DOCUMENTS'); playAudioBeep(550, 120); }}
                    className="bg-[#18181F] hover:bg-[#1C1C26] border border-gray-850 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-all shadow-md group relative overflow-hidden"
                  >
                    <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/10 mb-2.5 group-hover:scale-105 transition-transform">
                      <BookOpen className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-mono select-none">Documents</span>
                    <span className="text-xl font-bold text-[#4FD1C5] mt-1.5 font-mono">{transactions.length}</span>
                  </div>

                  {/* Card 3: Reports */}
                  <div 
                    id="mobile-card-reports"
                    onClick={() => { setActiveOverlay('REPORTS'); playAudioBeep(550, 120); }}
                    className="bg-[#18181F] hover:bg-[#1C1C26] border border-gray-850 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-all shadow-md group border cursor-default"
                  >
                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/10 mb-2.5 group-hover:scale-105 transition-transform">
                      <BarChart3 className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-mono">Reports</span>
                  </div>

                  {/* Card 4: Expenses */}
                  <div 
                    id="mobile-card-expenses"
                    onClick={() => { setActiveOverlay('EXPENSES'); playAudioBeep(550, 120); }}
                    className="bg-[#18181F] hover:bg-[#1C1C26] border border-gray-850 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-all shadow-md group"
                  >
                    <div className="p-3 bg-red-500/10 rounded-xl text-red-500 border border-red-500/10 mb-2.5 group-hover:scale-105 transition-transform">
                      <ClipboardList className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-mono">Expenses</span>
                  </div>

                  {/* Card 5: New Incoming */}
                  <div 
                    id="mobile-card-incoming"
                    onClick={() => { setActiveOverlay('INCOMING'); playAudioBeep(550, 120); }}
                    className="bg-[#18181F] hover:bg-[#1C1C26] border border-gray-850 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-all shadow-md group"
                  >
                    <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500 border border-amber-500/10 mb-2.5 group-hover:scale-105 transition-transform">
                      <ArrowDownLeft className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-mono">New Incoming</span>
                  </div>

                  {/* Card 6: New Outgoing */}
                  <div 
                    id="mobile-card-outgoing"
                    onClick={() => { setActiveOverlay('OUTGOING'); playAudioBeep(550, 120); }}
                    className="bg-[#18181F] hover:bg-[#1C1C26] border border-gray-850 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-all shadow-md group"
                  >
                    <div className="p-3 bg-rose-500/10 rounded-xl text-rose-500 border border-rose-500/10 mb-2.5 group-hover:scale-105 transition-transform">
                      <ArrowUpRight className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-mono font-bold">New Outgoing</span>
                  </div>

                  {/* Card 7: Scan Barcode */}
                  <div 
                    id="mobile-card-barcode"
                    onClick={() => { setActiveOverlay('SCANNER'); playAudioBeep(550, 120); }}
                    className="bg-[#18181F] hover:bg-[#1C1C26] border border-gray-850 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-all shadow-md group"
                  >
                    <div className="p-3 bg-sky-500/10 rounded-xl text-sky-400 border border-sky-400/10 mb-2.5 group-hover:scale-105 transition-transform">
                      <Scan className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-mono">Scan barcode</span>
                  </div>

                  {/* Card 8: Need support? */}
                  <div 
                    id="mobile-card-support"
                    onClick={() => { setActiveOverlay('SUPPORT'); playAudioBeep(550, 120); }}
                    className="bg-[#18181F] hover:bg-[#1C1C26] border border-gray-850 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-all shadow-md group"
                  >
                    <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-400/10 mb-2.5 group-hover:scale-105 transition-transform">
                      <MessageSquareText className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-mono font-medium">Need support?</span>
                  </div>

                </div>

                {/* Additional Low Stocks alarm warning on home-phone lock deck */}
                {lowStockCount > 0 && (
                  <div 
                    onClick={() => { setActiveOverlay('REPORTS'); playAudioBeep(520, 100); }}
                    className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-3.5 rounded-2xl flex items-center justify-between transition-all cursor-pointer active:scale-98"
                  >
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle className="w-5 h-5 shrink-0" />
                      <div className="text-left">
                        <p className="text-xs font-bold leading-none">Security Depletion Alert</p>
                        <p className="text-[10px] text-gray-500 mt-1 font-mono">{lowStockCount} SKUs are operating beneath buffers</p>
                      </div>
                    </div>
                    <span className="bg-amber-500/20 p-1 rounded font-bold font-mono text-[10px] px-2">LOG</span>
                  </div>
                )}

              </div>

              {/* Bottom simulated navigation button bar (4 items) */}
              <div className="bg-[#121217] border-t border-gray-850 pt-2.5 pb-1 flex items-center justify-around shrink-0 z-40">
                
                {/* 1. Suppliers directory shortcut */}
                <button 
                  onClick={() => {
                    playAudioBeep(500, 100);
                    // Route to Contacts with suppliers active
                    const tabBtn = document.getElementById('nav-tab-relations');
                    if (tabBtn) tabBtn.click();
                    setTimeout(() => {
                      const supTab = document.getElementById('tab-toggle-suppliers');
                      if (supTab) supTab.click();
                    }, 100);
                  }}
                  className="flex flex-col items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title="Supplier Companies Ledger"
                >
                  <Building className="w-5 h-5" />
                  <span className="text-[8px] text-gray-500 mt-1 uppercase font-mono font-semibold">Vendors</span>
                </button>

                {/* 2. Customer directories shortcut */}
                <button 
                  onClick={() => {
                    playAudioBeep(500, 100);
                    const tabBtn = document.getElementById('nav-tab-relations');
                    if (tabBtn) tabBtn.click();
                    setTimeout(() => {
                      const custTab = document.getElementById('tab-toggle-customers');
                      if (custTab) custTab.click();
                    }, 100);
                  }}
                  className="flex flex-col items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title="Customer Invoice Profiles"
                >
                  <Users className="w-5 h-5" />
                  <span className="text-[8px] text-gray-500 mt-1 uppercase font-mono font-semibold">Customers</span>
                </button>

                {/* 3. Settings shortcut */}
                <button 
                  onClick={() => {
                    playAudioBeep(500, 100);
                    // Open info dialog or developer hub
                    setActiveOverlay('INFO');
                  }}
                  className="flex flex-col items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title="ACID SQLite Details"
                >
                  <Info className="w-5 h-5" />
                  <span className="text-[8px] text-gray-500 mt-1 uppercase font-mono font-semibold">System Specs</span>
                </button>

                {/* 4. Support Shortcut */}
                <button 
                  onClick={() => {
                    playAudioBeep(500, 100);
                    setActiveOverlay('SUPPORT');
                  }}
                  className="flex flex-col items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title="Ask AI Assistant"
                >
                  <HelpCircle className="w-5 h-5" />
                  <span className="text-[8px] text-gray-500 mt-1 uppercase font-mono font-semibold">Ai Help</span>
                </button>

              </div>

              {/* Simulated three-button virtual Android navigation bar on the physical frame */}
              <div className="h-6 w-full flex items-center justify-around text-gray-500 border-t border-neutral-850 bg-black pt-1 shrink-0">
                <Menu className="w-4 h-4 scale-x-90 opacity-40 cursor-default" />
                <div className="w-4 h-4 border-2 border-gray-600 rounded-sm opacity-40 cursor-default"></div>
                <ArrowDownLeft className="w-4 h-4 -rotate-45 opacity-40 cursor-default" />
              </div>

              {/* OVERLAY SLIDE-UPS / FULL DRAWERS FOR INTERACTIVE MODULES */}
              
              {/* SIDEBAR NAVIGATION DRAWER */}
              {mobileMenuOpen && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-xs z-50 flex animate-fade-in text-left">
                  <div className="w-72 bg-[#121216] border-r border-gray-800 h-full p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-8 border-b border-gray-800 pb-4">
                        <div className="flex items-center gap-2">
                          <Package className="w-5 h-5 text-indigo-400" />
                          <h4 className="text-sm font-extrabold tracking-tight text-white uppercase font-sans">
                            Invento<span className="text-indigo-400">Arch</span>
                          </h4>
                        </div>
                        <button 
                          onClick={() => setMobileMenuOpen(false)}
                          className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <button 
                          onClick={() => { setMobileMenuOpen(false); setActiveOverlay('NONE'); }}
                          className="w-full text-left p-2.5 rounded-lg text-xs font-semibold font-sans bg-indigo-600/10 border border-indigo-500/25 text-indigo-300"
                        >
                          🏠 Mobile Quick Grid Desk
                        </button>
                        <button 
                          onClick={() => { setMobileMenuOpen(false); setActiveOverlay('GOODS'); }}
                          className="w-full text-left p-2.5 hover:bg-gray-800/60 rounded-lg text-xs font-semibold text-gray-300"
                        >
                          📦 Registered Materials List
                        </button>
                        <button 
                          onClick={() => { setMobileMenuOpen(false); setActiveOverlay('REPORTS'); }}
                          className="w-full text-left p-2.5 hover:bg-gray-800/60 rounded-lg text-xs font-semibold text-gray-300"
                        >
                          📊 Stats & profit Margins
                        </button>
                        <button 
                          onClick={() => { setMobileMenuOpen(false); setActiveOverlay('EXPENSES'); }}
                          className="w-full text-left p-2.5 hover:bg-gray-800/60 rounded-lg text-xs font-semibold text-gray-300"
                        >
                          💰 Spendings & Utilities
                        </button>
                        <button 
                          onClick={() => { setMobileMenuOpen(false); setActiveOverlay('SCANNER'); }}
                          className="w-full text-left p-2.5 hover:bg-gray-800/60 rounded-lg text-xs font-semibold text-gray-300"
                        >
                          🎛️ Simulated active camera scanner
                        </button>
                        <button 
                          onClick={() => { setMobileMenuOpen(false); setActiveOverlay('SUPPORT'); }}
                          className="w-full text-left p-2.5 hover:bg-gray-800/60 rounded-lg text-xs font-semibold text-gray-300 animate-pulse"
                        >
                          🤖 Smart AI co-pilot helper
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-gray-800 pt-3 text-[10px] text-gray-500 font-mono text-center">
                      SQLite ACID core v1.0.0
                    </div>
                  </div>
                  <div className="grow" onClick={() => setMobileMenuOpen(false)}></div>
                </div>
              )}

              {/* OVERLAY MODULE 1: GOODS CATALOGUE LIST */}
              {activeOverlay === 'GOODS' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col justify-between overflow-hidden animate-slide-up text-left">
                  <div className="grow overflow-y-auto space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                        <Package className="text-indigo-400 w-4 h-4" /> Stock Goods Registration ({products.length})
                      </h4>
                      <button 
                        onClick={() => setActiveOverlay('NONE')} 
                        className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {products.map(p => (
                        <div key={p.id} className="p-3 bg-[#13131A] rounded-xl border border-gray-850 font-sans">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-xs font-bold text-white">{p.name}</p>
                              <p className="text-[10px] text-gray-500 font-mono mt-0.5">SKU: {p.sku} | {p.category}</p>
                            </div>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                              p.stockLevel < 15 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              {p.stockLevel} {p.unit} remaining
                            </span>
                          </div>
                          <div className="mt-2 text-[10px] text-gray-400 font-mono flex gap-4">
                            <span>Buy price: <strong>${p.buyPrice.toFixed(2)}</strong></span>
                            <span>Sell price: <strong>${p.sellPrice.toFixed(2)}</strong></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setActiveOverlay('NONE');
                      const invTab = document.getElementById('nav-tab-inventory');
                      if (invTab) invTab.click();
                    }}
                    className="w-full mt-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-97 shrink-0"
                  >
                    <span>Edit registration list</span>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* OVERLAY MODULE 2: DOCUMENTS ACCRUED LEDGERS */}
              {activeOverlay === 'DOCUMENTS' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col justify-between overflow-hidden animate-slide-up text-left">
                  <div className="grow overflow-y-auto space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                        <BookOpen className="text-purple-400 w-4 h-4" /> Cashier receipts index ({transactions.length})
                      </h4>
                      <button 
                        onClick={() => setActiveOverlay('NONE')} 
                        className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {transactions.slice(0, 10).map(t => {
                        const prod = products.find(p => p.id === t.productId);
                        const buyer = t.type === 'IN' 
                          ? suppliers.find(s => s.id === t.entityId)?.company
                          : customers.find(c => c.id === t.entityId)?.name;

                        return (
                          <div key={t.id} className="p-2.5 bg-[#14141C] rounded-lg border border-gray-850 text-xs text-left">
                            <div className="flex items-center justify-between text-[10px] font-mono text-gray-500">
                              <span>ID: {t.id}</span>
                              <span>{new Date(t.timestamp).toLocaleDateString()}</span>
                            </div>
                            <p className="font-bold text-white mt-1 gap-1 flex items-center">
                              <span className={`inline-block w-2.5 h-2.5 rounded-full ${t.type === 'IN' ? 'bg-purple-500' : 'bg-indigo-500'}`}></span>
                              {t.type === 'IN' ? 'Restock' : 'Checkout Sale'} - {prod?.name || 'Unknown'}
                            </p>
                            <p className="text-[10px] mt-1 text-gray-400">Agent: <strong>{buyer || 'System account'}</strong></p>
                            <div className="mt-1.5 pt-1.5 border-t border-gray-850/55 flex justify-between font-mono text-[10px]">
                              <span>Qty: <strong>{t.quantity} {prod?.unit}</strong></span>
                              <span className="text-white">Amount: <strong>${(t.quantity * t.pricePerUnit).toFixed(2)}</strong></span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setActiveOverlay('NONE');
                      const tab = document.getElementById('nav-tab-ledger');
                      if (tab) tab.click();
                    }}
                    className="w-full mt-3 py-2 bg-[#1F1F27] hover:bg-gray-800 text-indigo-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-97 shrink-0 border border-gray-800"
                  >
                    <span>Examine extensive registers</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* OVERLAY MODULE 3: REPORTS ANALYSIS */}
              {activeOverlay === 'REPORTS' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col overflow-y-auto space-y-4 animate-slide-up text-left">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                      <BarChart3 className="text-emerald-400 w-4 h-4" /> Stats & profit margins telemetry
                    </h4>
                    <button 
                      onClick={() => setActiveOverlay('NONE')} 
                      className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Summary telemetry blocks */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-[#121217] p-2 rounded-xl border border-gray-850 text-center">
                      <p className="text-[9px] font-mono text-gray-500 uppercase leading-none">REVENUE</p>
                      <p className="text-xs font-bold text-[#4FD1C5] mt-1.5">${totalSalesRevenue.toFixed(2)}</p>
                    </div>
                    <div className="bg-[#121217] p-2 rounded-xl border border-gray-850 text-center">
                      <p className="text-[9px] font-mono text-teal-400 uppercase leading-none">TOT PROFIT</p>
                      <p className="text-xs font-bold text-teal-400 mt-1.5">${totalProfit.toFixed(2)}</p>
                    </div>
                    <div className="bg-[#121217] p-2 rounded-xl border border-gray-850 text-center">
                      <p className="text-[9px] font-mono text-gray-500 uppercase leading-none">NET PROFIT</p>
                      <p className="text-xs font-bold text-emerald-400 mt-1.5">${computedNetProfit.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Reports analytics chart */}
                  <div className="bg-[#121217] p-3 rounded-xl border border-gray-850">
                    <h5 className="text-[10px] font-bold text-gray-400 uppercase font-mono mb-2">Simulated margin chart</h5>
                    
                    <div className="h-32 w-full flex items-end justify-around pt-4 pb-2 z-10 font-mono text-[9px]">
                      {chartData.map(d => {
                        const hS = (d.sales / maxReportVal) * 100;
                        const hP = (Math.max(d.profit, 0) / maxReportVal) * 100;
                        return (
                          <div key={d.month} className="flex flex-col items-center w-8">
                            <div className="h-20 w-fit flex items-end gap-1 justify-center">
                              {/* Sales bar */}
                              <div style={{ height: `${Math.max(hS, 5)}%` }} className="w-2.5 bg-indigo-500 rounded-t-sm"></div>
                              {/* Profit bar */}
                              <div style={{ height: `${Math.max(hP, 5)}%` }} className="w-2.5 bg-emerald-500 rounded-t-sm"></div>
                            </div>
                            <span className="text-[8px] text-gray-500 mt-1 leading-none">{d.month}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top-selling items quick ledger preview */}
                  <div className="space-y-1.5 text-xs">
                    <h5 className="text-[10px] font-bold text-gray-400 uppercase font-mono">Telemetry alert buffer</h5>
                    {lowStockCount > 0 ? (
                      <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl text-[11px] text-amber-300">
                        ⚠️ **Procurement Required:** {lowStockCount} items are running low. Go to 'New Incoming' to restock immediately!
                      </div>
                    ) : (
                      <div className="p-3 bg-emerald-500/10 rounded-xl text-[11px] text-emerald-400 text-center font-medium">
                        🏆 All active inventory items holding safely above minimum security bars.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* OVERLAY MODULE 4: EXPENSES MANAGER */}
              {activeOverlay === 'EXPENSES' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col justify-between overflow-hidden animate-slide-up text-left">
                  <div className="grow overflow-y-auto space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                        <ClipboardList className="text-red-400 w-4 h-4" /> Spendings & Monthly utilities
                      </h4>
                      <button 
                        onClick={() => setActiveOverlay('NONE')} 
                        className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {expFeedback && (
                      <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-mono">
                        {expFeedback}
                      </div>
                    )}

                    {/* Cost ledger add form */}
                    <form onSubmit={handleAddExpense} className="space-y-3 bg-[#121217] p-3.5 rounded-xl border border-gray-850">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] font-mono text-gray-500 uppercase font-bold mb-1">Expense name</label>
                          <input 
                            type="text" 
                            required 
                            placeholder="e.g. Electric bill" 
                            value={expName}
                            onChange={(e) => setExpName(e.target.value)}
                            className="w-full text-[11px] border border-gray-800 bg-[#191922] p-2 rounded text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono text-gray-500 uppercase font-bold mb-1">Amount ($)</label>
                          <input 
                            type="number" 
                            required 
                            min="1.0"
                            step="0.01"
                            value={expAmount || ''}
                            onChange={(e) => setExpAmount(parseFloat(e.target.value) || 0)}
                            className="w-full text-[11px] border border-gray-800 bg-[#191922] p-2 rounded text-white focus:outline-none text-right font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] font-mono text-gray-500 uppercase font-bold mb-1">Category</label>
                          <select 
                            value={expCat}
                            onChange={(e) => setExpCat(e.target.value as any)}
                            className="w-full text-[11px] border border-gray-800 bg-[#191922] p-2 rounded text-white focus:outline-none"
                          >
                            <option value="Rent">Rent</option>
                            <option value="Utilities">Utilities</option>
                            <option value="Payroll">Payroll</option>
                            <option value="Marketing">Marketing</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="flex items-end">
                          <button 
                            type="submit"
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer shadow active:scale-95"
                          >
                            Add bill record
                          </button>
                        </div>
                      </div>
                    </form>

                    {/* Costs History list */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-gray-500 uppercase font-mono">Historic Operating expenses</p>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {expenses.map(e => (
                          <div key={e.id} className="p-2 bg-[#14141C] border border-gray-850 rounded flex justify-between items-center text-xs">
                            <div>
                              <p className="font-bold text-white leading-tight">{e.name}</p>
                              <span className="text-[8px] font-mono text-gray-550 inline-block px-1.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded mt-0.5">{e.category}</span>
                            </div>
                            <span className="font-mono font-bold text-white">${e.amount.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* OVERLAY MODULE 5: NEW INCOMING INFLOW TRANS */}
              {activeOverlay === 'INCOMING' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col justify-between overflow-hidden animate-slide-up text-left">
                  <div className="grow overflow-y-auto space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                        <ArrowDownLeft className="text-amber-500 w-4 h-4" /> Stock In restock inflow receipt
                      </h4>
                      <button 
                        onClick={() => setActiveOverlay('NONE')} 
                        className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {inFeedback && (
                      <div className={`p-2.5 rounded-lg text-xs font-mono border ${
                        inFeedback.success ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-300' : 'bg-red-500/15 border-red-500/20 text-red-350'
                      }`}>
                        {inFeedback.message}
                      </div>
                    )}

                    <form onSubmit={handleIncomingSubmit} className="space-y-3.5">
                      <div>
                        <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Select Material SKU</label>
                        <select 
                          required
                          value={inProdId}
                          onChange={(e) => handleInProductPick(e.target.value)}
                          className="w-full text-xs border border-gray-800 bg-[#13131A] text-gray-100 rounded p-2 focus:ring-1 focus:ring-amber-550"
                        >
                          <option value="">-- select product --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Incoming Qty</label>
                          <input 
                            type="number" 
                            min="1" 
                            required 
                            value={inQty} 
                            onChange={(e) => setInQty(Math.max(1, parseInt(e.target.value) || 0))}
                            className="w-full text-xs font-mono border border-gray-800 bg-[#13131A] text-white p-2 rounded focus:ring-1 focus:ring-amber-550"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Cost Per Unit ($)</label>
                          <input 
                            type="number" 
                            step="0.01" 
                            min="0"
                            required 
                            value={inPrice || ''} 
                            onChange={(e) => setInPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                            className="w-full text-xs font-mono border border-gray-800 bg-[#13131A] text-white p-2 rounded focus:ring-1 focus:ring-amber-550 text-right"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Associated Supplier</label>
                        <select 
                          required
                          value={inSuppId}
                          onChange={(e) => setInSuppId(e.target.value)}
                          className="w-full text-xs border border-gray-800 bg-[#13131A] text-gray-100 rounded p-2 focus:ring-1 focus:ring-amber-550"
                        >
                          <option value="">-- select vendor --</option>
                          {suppliers.map(s => (
                            <option key={s.id} value={s.id}>{s.company}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Operational details</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Regular monthly cargo bulk" 
                          value={inNotes}
                          onChange={(e) => setInNotes(e.target.value)}
                          className="w-full text-xs border border-gray-800 bg-[#13131A] text-white p-2.5 rounded focus:outline-none"
                        />
                      </div>

                      <button 
                        type="submit"
                        className="w-full mt-2 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-bold uppercase text-xs rounded-xl tracking-wider cursor-pointer shadow active:scale-97 flex justify-center items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4 text-black" />
                        <span>Verify and log Restock</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* OVERLAY MODULE 6: NEW OUTGOING CASH REGISTER OUTFLOW */}
              {activeOverlay === 'OUTGOING' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col justify-between overflow-hidden animate-slide-up text-left">
                  <div className="grow overflow-y-auto space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                        <ArrowUpRight className="text-rose-500 w-4 h-4" /> Sales dispatch cashier outflow sale
                      </h4>
                      <button 
                        onClick={() => setActiveOverlay('NONE')} 
                        className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {outFeedback && (
                      <div className={`p-2.5 rounded-lg text-xs font-mono border ${
                        outFeedback.success ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-300' : 'bg-red-500/15 border-red-500/20 text-red-350'
                      }`}>
                        {outFeedback.message}
                      </div>
                    )}

                    <form onSubmit={handleOutgoingSubmit} className="space-y-3.5">
                      <div>
                        <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Choose Asset Item</label>
                        <select 
                          required
                          value={outProdId}
                          onChange={(e) => handleOutProductPick(e.target.value)}
                          className="w-full text-xs border border-gray-800 bg-[#13131A] text-gray-100 rounded p-2 focus:ring-1 focus:ring-rose-500"
                        >
                          <option value="">-- select item --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({p.stockLevel} {p.unit} in-stock)</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Sales Quantity</label>
                          <input 
                            type="number" 
                            min="1" 
                            required 
                            value={outQty} 
                            onChange={(e) => setOutQty(Math.max(1, parseInt(e.target.value) || 0))}
                            className="w-full text-xs font-mono border border-gray-800 bg-[#13131A] text-white p-2 rounded focus:ring-1 focus:ring-rose-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Retail Price ($)</label>
                          <input 
                            type="number" 
                            step="0.01" 
                            min="0"
                            required 
                            value={outPrice || ''} 
                            onChange={(e) => setOutPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                            className="w-full text-xs font-mono border border-gray-800 bg-[#13131A] text-white p-2 rounded focus:ring-1 focus:ring-rose-500 text-right"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Select Customer Account</label>
                        <select 
                          required
                          value={outCustId}
                          onChange={(e) => setOutCustId(e.target.value)}
                          className="w-full text-xs border border-gray-800 bg-[#13131A] text-gray-100 rounded p-2"
                        >
                          <option value="">-- select customer --</option>
                          {customers.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] font-mono font-bold uppercase text-gray-500 mb-1">Sale Invoice notes</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Cashier counter receipt dispatch" 
                          value={outNotes}
                          onChange={(e) => setOutNotes(e.target.value)}
                          className="w-full text-xs border border-gray-800 bg-[#13131A] text-white p-2.5 rounded focus:outline-none"
                        />
                      </div>

                      {outProdId && (
                        <div className="bg-[#121217] p-2 rounded border border-gray-850 flex justify-between font-mono text-[10px]/none">
                          <span>Computed Order Cost:</span>
                          <span className="font-bold text-white">${(outQty * outPrice).toFixed(2)}</span>
                        </div>
                      )}

                      <button 
                        type="submit"
                        className="w-full mt-2 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold uppercase text-xs rounded-xl tracking-wider cursor-pointer shadow active:scale-97 flex justify-center items-center gap-1.5"
                      >
                        <span>Dispatch Outflow Sale</span>
                        <ArrowUpRight className="w-4 h-4 text-white" />
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* OVERLAY MODULE 7: BARCODE DISPATCHER CAMERA SIMULATOR */}
              {activeOverlay === 'SCANNER' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col justify-between overflow-hidden animate-slide-up text-left">
                  <div className="grow overflow-y-auto space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                        <Scan className="text-sky-400 w-4 h-4" /> Active optical/hardware stock scanner
                      </h4>
                      <button 
                        onClick={() => setActiveOverlay('NONE')} 
                        className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Camera Streaming / Mock VieW Box */}
                    <div className="relative w-full h-44 bg-[#111116] border border-gray-800 rounded-xl overflow-hidden shadow-lg flex items-center justify-center p-2 text-center group">
                      
                      {/* Active video stream element */}
                      <video 
                        ref={videoRef} 
                        playsInline 
                        muted 
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                      />

                      {/* Continuous laser sweeping scan indicator */}
                      <div className="absolute inset-x-0 top-0 h-0.5 bg-red-500 shadow-[0_0_10px_#EF4444] animate-bounce z-20"></div>

                      {!cameraActive && (
                        <div className="z-10 px-4">
                          <QrCode className="w-12 h-12 text-gray-600 mx-auto animate-pulse" />
                          <p className="text-[10px] text-gray-400 font-mono mt-2">Simulated laser sweep active</p>
                          <p className="text-[9px] text-gray-550 mt-1 max-w-sm">Tap "Start Device Camera" to request optical lens sync capability</p>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-center shrink-0">
                      <button 
                        onClick={toggleCamera}
                        className={`px-4 py-1.5 rounded-full text-[10px] font-mono tracking-wider font-extrabold uppercase border transition-all cursor-pointer ${
                          cameraActive 
                            ? 'bg-red-500/15 border-red-500/20 text-red-400' 
                            : 'bg-indigo-600/15 border-indigo-500/20 text-indigo-400'
                        }`}
                      >
                        {cameraActive ? '🛑 Shutdown device camera' : '📷 Start Device Camera'}
                      </button>
                    </div>

                    {scannerFeedback && (
                      <div className="p-3 bg-[#13131B] border border-gray-800 rounded-xl text-[10px] font-mono text-gray-300 whitespace-pre-wrap leading-relaxed animate-fade-in">
                        {scannerFeedback}
                      </div>
                    )}

                    {/* Simulator target select panel */}
                    <div className="space-y-2 bg-[#121217] p-3 rounded-xl border border-gray-850">
                      <p className="text-[9px] font-bold text-gray-550 uppercase font-mono">Laser targeting SKU simulator AIMER</p>
                      
                      <div className="flex gap-2">
                        <select 
                          value={simulatedSku}
                          onChange={(e) => setSimulatedSku(e.target.value)}
                          className="flex-1 text-[11px] border border-gray-800 bg-[#1A1A24] text-white rounded p-1.5"
                        >
                          <option value="">-- Choose item barcode SKU --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.sku}>{p.sku} | {p.name}</option>
                          ))}
                        </select>
                        <button 
                          onClick={() => handleSimulateScanCode(simulatedSku)}
                          disabled={!simulatedSku}
                          className="bg-indigo-600 p-1.5 px-3 rounded text-[10px] text-white font-bold shrink-0 cursor-pointer disabled:bg-gray-800 active:scale-95"
                        >
                          Sweep!
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* OVERLAY MODULE 8: AI HELP ASSISTANT */}
              {activeOverlay === 'SUPPORT' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col justify-between overflow-hidden animate-slide-up text-left">
                  
                  {/* Title Bar */}
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2 shrink-0">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                      <MessageSquareText className="text-cyan-400 w-4 h-4" /> Smart Co-pilot AI support
                    </h4>
                    <button 
                      onClick={() => setActiveOverlay('NONE')} 
                      className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Message Logs stack */}
                  <div className="grow overflow-y-auto py-3 space-y-3.5 pr-1 custom-scrollbar-indigo text-xs">
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl p-3 leading-relaxed ${
                          msg.sender === 'user' 
                            ? 'bg-indigo-600 text-white rounded-tr-none' 
                            : 'bg-[#14141C] border border-gray-850 text-gray-200 rounded-tl-none whitespace-pre-wrap'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-[#14141C] border border-gray-850 text-gray-450 rounded-2xl p-2.5 rounded-tl-none italic animate-pulse">
                          Co-pilot analyzing SQLite trees...
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Suggested micro-prompts pill deck */}
                  <div className="py-2 flex gap-1.5 overflow-x-auto shrink-0 select-none no-scrollbar text-[9px] font-mono">
                    <button 
                      onClick={() => triggerChatSuggestion('Calculate Total Stock Value')}
                      className="px-2 py-1 border border-gray-800 hover:bg-gray-800 rounded-full text-gray-400 shrink-0 cursor-pointer"
                    >
                      📊 Churn value
                    </button>
                    <button 
                      onClick={() => triggerChatSuggestion('Identify Low Stock Items')}
                      className="px-2 py-1 border border-gray-800 hover:bg-gray-800 rounded-full text-gray-400 shrink-0 cursor-pointer"
                    >
                      ⚠️ Empty checks
                    </button>
                    <button 
                      onClick={() => triggerChatSuggestion('How do I configure Drift database in Flutter?')}
                      className="px-2 py-1 border border-gray-800 hover:bg-gray-800 rounded-full text-gray-400 shrink-0 cursor-pointer"
                    >
                      🛠️ Drift Spec
                    </button>
                  </div>

                  {/* Chat Input Field footer bar */}
                  <div className="flex gap-2 shrink-0 pt-2 border-t border-gray-850/70">
                    <input 
                      type="text" 
                      placeholder="Ask co-pilot calculations..." 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                      className="flex-1 bg-[#13131A] text-xs border border-gray-850 p-2 rounded-xl text-white focus:outline-none"
                    />
                    <button 
                      onClick={() => handleSendChatMessage()}
                      className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              )}

              {/* OVERLAY MODULE 9: SYSTEM INFO / COG METADATA */}
              {activeOverlay === 'INFO' && (
                <div className="absolute inset-x-0 bottom-0 top-12 bg-[#09090D] z-40 p-4 border-t border-gray-850 flex flex-col justify-between overflow-hidden animate-slide-up text-left">
                  <div className="grow overflow-y-auto space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                        <Info className="text-indigo-400 w-4 h-4" /> SQLite / Drift Core Database Profile
                      </h4>
                      <button 
                        onClick={() => setActiveOverlay('NONE')} 
                        className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-3 font-sans text-xs text-gray-400 leading-relaxed">
                      <p>
                        InventoArch implements structured offline-first transactional controls. It strictly guarantees relational constraints between products SKU balances and general ledger entries.
                      </p>
                      
                      <div className="bg-[#121217] p-3 rounded-xl border border-gray-850 space-y-2">
                        <p className="text-[10px] font-mono uppercase font-bold text-gray-500">Database statistics schema</p>
                        <ul className="space-y-1.5 text-[11px] font-mono">
                          <li className="flex justify-between"><span>Tables parsed:</span> <span className="text-white">4 tables</span></li>
                          <li className="flex justify-between"><span>Relations integrity:</span> <span className="text-emerald-400">Strict ACID OK</span></li>
                          <li className="flex justify-between"><span>Formulas applied:</span> <span className="text-indigo-400">Stock = O + P - S</span></li>
                          <li className="flex justify-between"><span>Current user account:</span> <span className="text-indigo-300 truncate max-w-[120px]">ayeshasaleem...</span></li>
                        </ul>
                      </div>

                      <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 text-indigo-300 rounded-xl text-[11px]">
                        <strong>Offline-First Rule Checklist:</strong> Prevents transaction checkouts if item stocks would fall below zero level, protecting consistency limits.
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        ) : (
          
          /* VIEWMODE 2: FULL WIDTH RESPONSIVE VIEWPORT GRID */
          <div className="w-full bg-[#111116] rounded-3xl border border-gray-800 p-6 sm:p-8 space-y-6 text-left animate-fade-in" id="full-viewport-grid-home">
            
            {/* Header profile row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-850 pb-5">
              <div>
                <span className="bg-indigo-500/10 text-indigo-300 text-[10px] px-2.5 py-1 rounded-full font-mono uppercase tracking-wider font-semibold border border-indigo-500/20">
                  Full Viewport Mode
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-white mt-1.5 font-sans">Stock Command Center Desk</h2>
                <p className="text-sm text-gray-500 mt-1">Direct unconstrained viewport operations matrix showing ACID telemetry.</p>
              </div>

              <div className="bg-indigo-500/5 text-indigo-400 border border-indigo-550/20 px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium">
                Warehouse Disk Status: <span className="text-emerald-400 font-bold">100% ONLINE</span>
              </div>
            </div>

            {/* Responsive grid equivalent of the phone dials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4" id="full-grid">
              
              {/* Goods block clickable to direct tab */}
              <div 
                onClick={() => {
                  const invTab = document.getElementById('nav-tab-inventory');
                  if (invTab) invTab.click();
                  playAudioBeep(520, 100);
                }}
                className="bg-[#181822] border border-gray-800 hover:border-indigo-500/40 rounded-2xl p-6 transition-all cursor-pointer shadow-lg hover:shadow-xl group"
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-gray-550 uppercase font-mono tracking-wider">Goods Catalog</span>
                  <Package className="w-6 h-6 text-indigo-400 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-3xl font-bold text-[#4FD1C5] mt-4 font-mono">{products.length}</h3>
                <p className="text-xs text-gray-500 mt-2 font-sans">Click to configure registrations and sizes</p>
              </div>

              {/* Invoices block clickable to direct tab */}
              <div 
                onClick={() => {
                  const tab = document.getElementById('nav-tab-ledger');
                  if (tab) tab.click();
                  playAudioBeep(520, 100);
                }}
                className="bg-[#181822] border border-gray-800 hover:border-purple-500/40 rounded-2xl p-6 transition-all cursor-pointer shadow-lg hover:shadow-xl group"
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-gray-550 uppercase font-mono tracking-wider">Accrued Records</span>
                  <BookOpen className="w-6 h-6 text-purple-400 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-3xl font-bold text-[#4FD1C5] mt-4 font-mono">{transactions.length}</h3>
                <p className="text-xs text-gray-500 mt-2 font-sans">Click to inspect general ledger ledger logs</p>
              </div>

              {/* Purchases amount indicator */}
              <div 
                onClick={() => { setActiveOverlay('EXPENSES'); playAudioBeep(520, 100); }}
                className="bg-[#181822] border border-gray-800 hover:border-red-500/40 rounded-2xl p-6 transition-all cursor-pointer shadow-lg hover:shadow-xl group"
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-gray-550 uppercase font-mono tracking-wider">Operating spendings</span>
                  <ClipboardList className="w-6 h-6 text-red-550 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-3xl font-bold text-[#4FD1C5] mt-4 font-mono">${totalExpensesSum.toFixed(2)}</h3>
                <p className="text-xs text-gray-500 mt-2 font-sans">Click to record salaries, rent & utilities bills</p>
              </div>

              {/* Total revenue sales indicator */}
              <div 
                onClick={() => { setActiveOverlay('REPORTS'); playAudioBeep(520, 100); }}
                className="bg-[#181822] border border-gray-800 hover:border-emerald-500/40 rounded-2xl p-6 transition-all cursor-pointer shadow-lg hover:shadow-xl group"
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-gray-550 uppercase font-mono tracking-wider">Sales Revenue</span>
                  <DollarSign className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-3xl font-bold text-emerald-400 mt-4 font-mono">${totalSalesRevenue.toFixed(2)}</h3>
                <p className="text-xs text-gray-500 mt-2 font-sans">Click to review charts of revenues and profits</p>
              </div>

              {/* Total profit indicator */}
              <div 
                onClick={() => { setActiveOverlay('REPORTS'); playAudioBeep(520, 100); }}
                className="bg-[#181822] border border-gray-800 hover:border-teal-500/40 rounded-2xl p-6 transition-all cursor-pointer shadow-lg hover:shadow-xl group"
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-teal-400 uppercase font-mono tracking-wider">Total Profit</span>
                  <Coins className="w-6 h-6 text-teal-400 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-3xl font-bold text-teal-400 mt-4 font-mono">${totalProfit.toFixed(2)}</h3>
                <p className="text-xs text-gray-500 mt-2 font-sans">Calculated: Sales Revenue - Cost of Goods Sold</p>
              </div>

            </div>

            {/* Row with forms and scanner */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              
              {/* Left Column: Barcode Simulator and Live scanner */}
              <div className="lg:col-span-4 bg-[#16161D] rounded-2xl border border-gray-800 p-5 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-sans font-bold text-white flex items-center gap-1.5 mb-2">
                    <Scan className="w-4 h-4 text-sky-400" /> Active optical lens SKU Scanner
                  </h4>
                  <p className="text-xs text-gray-500 mb-4 font-mono">Simulating WebRTC video camera streams</p>

                  <div className="relative w-full h-44 bg-[#111116] border border-gray-800 rounded-xl overflow-hidden shadow-lg flex items-center justify-center p-2 text-center group">
                    <video ref={videoRef} playsInline muted className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
                    <div className="absolute inset-x-0 top-0 h-0.5 bg-red-500 shadow-[0_0_10px_#EF4444] animate-bounce z-20"></div>
                    {!cameraActive && (
                      <div className="z-10 px-4">
                        <QrCode className="w-10 h-10 text-gray-600 mx-auto animate-pulse" />
                        <p className="text-[10px] text-gray-400 mt-2">Optical lens feed simulator inactive</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex justify-center">
                    <button 
                      onClick={toggleCamera}
                      className="px-4 py-1.5 bg-[#1F1F27] hover:bg-gray-800 text-[10px] text-indigo-400 border border-gray-850 rounded-full font-mono cursor-pointer"
                    >
                      {cameraActive ? 'Shutdown camera sync' : '📷 Initialize Device Camera stream'}
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-850">
                  <p className="text-[10px] font-mono text-gray-550 uppercase mb-2 font-bold">Fast sweep SKU tag simulator</p>
                  <div className="flex gap-2">
                    <select 
                      value={simulatedSku}
                      onChange={(e) => setSimulatedSku(e.target.value)}
                      className="flex-1 text-xs border border-gray-800 bg-[#1A1A24] text-white rounded p-1.5"
                    >
                      <option value="">-- Choose simulated barcode --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.sku}>{p.sku} | {p.name}</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => handleSimulateScanCode(simulatedSku)}
                      disabled={!simulatedSku}
                      className="bg-indigo-600 p-2 text-white text-xs font-bold rounded cursor-pointer disabled:bg-gray-800"
                    >
                      Sweep!
                    </button>
                  </div>
                  {scannerFeedback && (
                    <div className="mt-3 p-3 bg-[#13111B] border border-gray-800 rounded-lg text-[10px] font-mono text-gray-400 leading-normal animate-fade-in">
                      {scannerFeedback}
                    </div>
                  )}
                </div>
              </div>

              {/* Middle Column: Instant transactional drawer */}
              <div className="lg:col-span-4 bg-[#16161D] rounded-2xl border border-gray-800 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-850 pb-2">
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                    <Zap className="w-4 h-4 text-rose-500" /> Cashier outflow sale dispatch
                  </h4>
                  <span className="text-[9px] font-mono text-gray-500 font-bold uppercase">Cashier form</span>
                </div>

                {outFeedback && (
                  <div className={`p-2.5 rounded-lg text-xs font-mono border ${
                    outFeedback.success ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-300' : 'bg-red-500/15 border-red-500/20 text-red-350'
                  }`}>
                    {outFeedback.message}
                  </div>
                )}

                <form onSubmit={handleOutgoingSubmit} className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-mono uppercase text-gray-500 mb-1">Select Item Catalog SKU</label>
                    <select 
                      required
                      value={outProdId}
                      onChange={(e) => handleOutProductPick(e.target.value)}
                      className="w-full text-xs border border-gray-800 bg-[#13131A] text-gray-100 rounded p-2"
                    >
                      <option value="">-- select product --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.stockLevel} {p.unit} remaining)</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-gray-500 mb-1">checkout Qty</label>
                      <input 
                        type="number" 
                        min="1" 
                        required 
                        value={outQty} 
                        onChange={(e) => setOutQty(Math.max(1, parseInt(e.target.value) || 0))}
                        className="w-full text-xs font-mono border border-gray-800 bg-[#13131A] text-white p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-gray-500 mb-1">Retail Price ($)</label>
                      <input 
                        type="number" 
                        step="0.01" 
                        min="0"
                        required 
                        value={outPrice || ''} 
                        onChange={(e) => setOutPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full text-xs font-mono border border-gray-800 bg-[#13131A] text-white p-2 rounded text-right"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono uppercase text-gray-500 mb-1">Target Client</label>
                    <select 
                      required
                      value={outCustId}
                      onChange={(e) => setOutCustId(e.target.value)}
                      className="w-full text-xs border border-gray-800 bg-[#13131A] text-gray-100 rounded p-2"
                    >
                      <option value="">-- select customer --</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold uppercase text-xs rounded shadow transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1"
                  >
                    <span>Record Cashier Outflow Sale</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

              {/* Right Column: Intelligent AI assistant client */}
              <div className="lg:col-span-4 bg-[#16161D] rounded-2xl border border-gray-800 p-5 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-sans font-bold text-white flex items-center gap-1.5 mb-2">
                    <MessageSquareText className="w-4 h-4 text-cyan-400" /> Smart Co-pilot AI client assistant
                  </h4>
                  <p className="text-xs text-gray-500 mb-3 font-mono">SQLite queries & formula answers indexes</p>

                  <div className="w-full h-44 bg-[#111116] border border-gray-800 rounded-xl p-3 overflow-y-auto space-y-2.5 text-[11px] leading-relaxed select-text text-left">
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-2 px-3 rounded-2xl max-w-[90%] whitespace-pre-wrap ${msg.sender === 'user' ? 'bg-indigo-650 text-white rounded-tr-none' : 'bg-gray-800/40 border border-gray-750 text-gray-200 rounded-tl-none'}`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="text-gray-550 italic animate-pulse">Assistant exploring holding valuations...</div>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex gap-2 text-[9px] font-mono no-scrollbar overflow-x-auto pb-2 select-none">
                    <button onClick={() => triggerChatSuggestion('Calculate Total Stock Value')} className="p-1 px-2 border border-gray-800 rounded bg-gray-850 hover:bg-gray-800 font-bold shrink-0 text-gray-300">📊 Churn Value</button>
                    <button onClick={() => triggerChatSuggestion('Identify Low Stock Items')} className="p-1 px-2 border border-gray-800 rounded bg-gray-850 hover:bg-gray-800 font-bold shrink-0 text-gray-300">⚠️ depleted alerts</button>
                  </div>
                  
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Ask co-pilot calculations..." 
                      value={chatInput} 
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                      className="flex-1 text-xs border border-gray-800 bg-[#13131A] text-white p-2 rounded focus:outline-none"
                    />
                    <button 
                      onClick={() => handleSendChatMessage()}
                      className="bg-indigo-650 p-2 rounded text-white text-xs font-bold cursor-pointer hover:bg-indigo-600"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
