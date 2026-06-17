import React, { useState } from 'react';
import { Supplier, Customer } from '../types';
import { Users, Truck, Plus, Phone, Mail, Building2, User } from 'lucide-react';

interface EntitiesListProps {
  suppliers: Supplier[];
  customers: Customer[];
  onAddSupplier: (s: Supplier) => void;
  onAddCustomer: (c: Customer) => void;
}

export default function EntitiesList({
  suppliers,
  customers,
  onAddSupplier,
  onAddCustomer
}: EntitiesListProps) {
  const [activeTab, setActiveTab] = useState<'CUSTOMERS' | 'SUPPLIERS'>('CUSTOMERS');

  // Customer form inputs
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');

  // Supplier form inputs
  const [supName, setSupName] = useState('');
  const [supCompany, setSupCompany] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone || !custEmail) {
      setFeedback('All fields are required.');
      return;
    }

    onAddCustomer({
      id: 'CUST-' + Date.now(),
      name: custName,
      phone: custPhone,
      email: custEmail
    });

    setCustName('');
    setCustPhone('');
    setCustEmail('');
    setFeedback('Customer successfully added!');
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleAddSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName || !supCompany || !supPhone || !supEmail) {
      setFeedback('All fields are required.');
      return;
    }

    onAddSupplier({
      id: 'SUPP-' + Date.now(),
      name: supName,
      company: supCompany,
      phone: supPhone,
      email: supEmail
    });

    setSupName('');
    setSupCompany('');
    setSupPhone('');
    setSupEmail('');
    setFeedback('Supplier successfully added!');
    setTimeout(() => setFeedback(null), 2500);
  };

  return (
    <div className="space-y-6" id="entities-list-wrapper">
      {/* Tab toggle headers */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-sans font-bold tracking-tight text-gray-100">Relation Directory</h2>
          <p className="text-sm text-gray-500 mt-1">Audit and record Supplier companies and Customer invoice addresses.</p>
        </div>

        <div className="flex bg-[#1F1F27]/80 p-1.5 rounded-lg border border-gray-800 text-xs font-semibold shrink-0">
          <button
            id="tab-toggle-customers"
            onClick={() => setActiveTab('CUSTOMERS')}
            className={`px-4 py-2 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'CUSTOMERS' 
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/35 shadow-md font-bold' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" /> Customers ({customers.length})
          </button>
          <button
            id="tab-toggle-suppliers"
            onClick={() => setActiveTab('SUPPLIERS')}
            className={`px-4 py-2 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'SUPPLIERS' 
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/35 shadow-md font-bold' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Truck className="w-4 h-4" /> Suppliers ({suppliers.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
        {/* Relations creator forms (Left) */}
        <div className="lg:col-span-4 bg-[#16161D] p-5 rounded-xl border border-gray-800 shadow-lg text-left">
          {feedback && (
            <div className="mb-4 p-3 bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 text-xs font-semibold rounded-lg">
              {feedback}
            </div>
          )}

          {activeTab === 'CUSTOMERS' ? (
            <form onSubmit={handleAddCustomerSubmit} className="space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-1.5 border-b border-gray-800 pb-2">
                <User className="w-4 h-4 text-indigo-400" /> New Customer
              </h3>

              <div>
                <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Full Customer Name
                </label>
                <input
                  id="add-customer-name"
                  type="text"
                  required
                  placeholder="e.g. Richard Hendricks"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:bg-[#23232E] focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  id="add-customer-phone"
                  type="text"
                  required
                  placeholder="+1 555-0105"
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:bg-[#23232E] focus:ring-1 focus:ring-indigo-500 focus:outline-none placeholder:text-gray-300 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  id="add-customer-email"
                  type="email"
                  required
                  placeholder="richard@piedpiper.com"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:bg-[#23232E] focus:ring-1 focus:ring-indigo-500 focus:outline-none placeholder:text-gray-300 font-mono"
                />
              </div>

              <button
                type="submit"
                id="submit-customer-btn"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" /> Create Customer Account
              </button>
            </form>
          ) : (
            <form onSubmit={handleAddSupplierSubmit} className="space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-1.5 border-b border-gray-800 pb-2">
                <Building2 className="w-4 h-4 text-purple-400" /> New Supplier
              </h3>

              <div>
                <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Primary Contact Person
                </label>
                <input
                  id="add-supplier-name"
                  type="text"
                  required
                  placeholder="e.g. Monica Hall"
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:bg-[#23232E] focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Company / Organization Name
                </label>
                <input
                  id="add-supplier-company"
                  type="text"
                  required
                  placeholder="e.g. Raviga Capital"
                  value={supCompany}
                  onChange={(e) => setSupCompany(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:bg-[#23232E] focus:ring-1 focus:ring-indigo-500 focus:outline-none font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  id="add-supplier-phone"
                  type="text"
                  required
                  placeholder="+1 555-0311"
                  value={supPhone}
                  onChange={(e) => setSupPhone(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:bg-[#23232E] focus:ring-1 focus:ring-indigo-500 focus:outline-none placeholder:text-gray-300 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Commercial Email
                </label>
                <input
                  id="add-supplier-email"
                  type="email"
                  required
                  placeholder="supplier@raviga.com"
                  value={supEmail}
                  onChange={(e) => setSupEmail(e.target.value)}
                  className="w-full text-xs border border-gray-700 bg-[#1F1F27] text-gray-100 rounded-lg p-2.5 focus:bg-[#23232E] focus:ring-1 focus:ring-indigo-500 focus:outline-none placeholder:text-gray-300 font-mono"
                />
              </div>

              <button
                type="submit"
                id="submit-supplier-btn"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" /> Create Supplier Record
              </button>
            </form>
          )}
        </div>

        {/* Directory Listing grids (Right) */}
        <div className="lg:col-span-8 bg-[#16161D] p-5 rounded-xl border border-gray-800 shadow-lg">
          <h3 className="text-sm font-bold text-white border-b border-gray-800 pb-3 mb-4 text-left">
            {activeTab === 'CUSTOMERS' ? 'Customers Contact Ledger' : 'Suppliers Contact Ledger'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeTab === 'CUSTOMERS' ? (
              customers.map(c => (
                <div 
                  key={c.id} 
                  id={`cust-card-${c.id}`}
                  className="border border-gray-800 rounded-xl p-4 bg-[#1F1F27]/60 hover:bg-[#1F1F27]/90 hover:border-indigo-500/40 hover:shadow-md transition-all text-left"
                >
                  <p className="font-bold text-white text-sm flex items-center gap-1.5">
                    <User className="w-4 h-4 text-indigo-400 shrink-0" /> {c.name}
                  </p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[9px] font-mono rounded-full font-bold">
                    ID: {c.id}
                  </span>

                  <div className="mt-4 space-y-1.5 text-xs text-gray-400">
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-gray-500 shrink-0" /> {c.phone}
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-gray-500 shrink-0" /> {c.email}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              suppliers.map(s => (
                <div 
                  key={s.id} 
                  id={`supp-card-${s.id}`}
                  className="border border-gray-800 rounded-xl p-4 bg-[#1F1F27]/60 hover:bg-[#1F1F27]/90 hover:border-purple-500/40 hover:shadow-md transition-all text-left"
                >
                  <p className="font-bold text-white text-sm flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-purple-400 truncate shrink-0" /> {s.company}
                  </p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 text-[9px] font-mono rounded-full font-bold">
                    Agent: {s.name}
                  </span>

                  <div className="mt-4 space-y-1.5 text-xs text-gray-400">
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-gray-500 shrink-0" /> {s.phone}
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-gray-500 shrink-0" /> {s.email}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
