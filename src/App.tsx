/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  FileText, 
  Package, 
  Hammer, 
  Users, 
  TrendingDown, 
  Calculator, 
  RefreshCw, 
  Database,
  Menu,
  X,
  Sparkles,
  Coins,
  ChevronLeft
} from 'lucide-react';

// Types
import { RawMaterial, Product, Customer, Invoice, Expense, ExchangeRateLog } from './types';

// Seed data
import { 
  INITIAL_RAW_MATERIALS, 
  INITIAL_PRODUCTS, 
  INITIAL_CUSTOMERS, 
  INITIAL_INVOICES, 
  INITIAL_EXPENSES, 
  INITIAL_EXCHANGE_RATES 
} from './data/initialData';

// Component Views
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Manufacturing from './components/Manufacturing';
import Customers from './components/Customers';
import NewSale from './components/NewSale';
import SalesList from './components/SalesList';
import Expenses from './components/Expenses';
import CalculatorView from './components/Calculator';
import ExchangeRateView from './components/ExchangeRate';
import BackupSettings from './components/BackupSettings';

export default function App() {
  
  // --- STATE INIT ---
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [exchangeRateLogs, setExchangeRateLogs] = useState<ExchangeRateLog[]>([]);
  const [currentRate, setCurrentRate] = useState<number>(133.6);
  
  const [currentView, setCurrentView] = useState<string>('لوحة التحكم');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // --- LOCAL STORAGE SYNCHRONIZATION ---
  useEffect(() => {
    // Load materials
    const storedRaw = localStorage.getItem('diwan_raw_materials');
    if (storedRaw) setRawMaterials(JSON.parse(storedRaw));
    else setRawMaterials(INITIAL_RAW_MATERIALS);

    // Load products
    const storedProd = localStorage.getItem('diwan_products');
    if (storedProd) setProducts(JSON.parse(storedProd));
    else setProducts(INITIAL_PRODUCTS);

    // Load customers
    const storedCust = localStorage.getItem('diwan_customers');
    if (storedCust) setCustomers(JSON.parse(storedCust));
    else setCustomers(INITIAL_CUSTOMERS);

    // Load invoices
    const storedInv = localStorage.getItem('diwan_invoices');
    if (storedInv) setInvoices(JSON.parse(storedInv));
    else setInvoices(INITIAL_INVOICES);

    // Load expenses
    const storedExp = localStorage.getItem('diwan_expenses');
    if (storedExp) setExpenses(JSON.parse(storedExp));
    else setExpenses(INITIAL_EXPENSES);

    // Load rates
    const storedRates = localStorage.getItem('diwan_exchange_rates');
    if (storedRates) {
      const parsed = JSON.parse(storedRates);
      setExchangeRateLogs(parsed);
      if (parsed.length > 0) setCurrentRate(parsed[0].rate);
    } else {
      setExchangeRateLogs(INITIAL_EXCHANGE_RATES);
      setCurrentRate(133.6);
    }
  }, []);

  // Sync back to local storage helper
  const syncWithStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };


  // --- MUTATION HANDLERS (CRUD & deep stock sync) ---

  // Add Product
  const handleAddProduct = (newProd: Omit<Product, 'id'>) => {
    const fresh = {
      ...newProd,
      id: `prod-${Date.now()}`
    };
    const updated = [fresh, ...products];
    setProducts(updated);
    syncWithStorage('diwan_products', updated);
  };

  // Update Product (also handles direct stock overrides)
  const handleUpdateProduct = (id: string, updatedFields: Partial<Product>) => {
    const updated = products.map(p => p.id === id ? { ...p, ...updatedFields } : p);
    setProducts(updated);
    syncWithStorage('diwan_products', updated);
  };

  // Delete Product
  const handleDeleteProduct = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    syncWithStorage('diwan_products', updated);
  };

  // Add Raw Material
  const handleAddRawMaterial = (newMat: Omit<RawMaterial, 'id'>) => {
    const fresh = { ...newMat, id: `raw-${Date.now()}` };
    const updated = [fresh, ...rawMaterials];
    setRawMaterials(updated);
    syncWithStorage('diwan_raw_materials', updated);
  };

  // Update Raw Material
  const handleUpdateRawMaterial = (id: string, updatedFields: Partial<RawMaterial>) => {
    const updated = rawMaterials.map(m => m.id === id ? { ...m, ...updatedFields } : m);
    setRawMaterials(updated);
    syncWithStorage('diwan_raw_materials', updated);
  };

  // Delete Raw Material
  const handleDeleteRawMaterial = (id: string) => {
    const updated = rawMaterials.filter(m => m.id !== id);
    setRawMaterials(updated);
    syncWithStorage('diwan_raw_materials', updated);
  };

  // Add Customer
  const handleAddCustomer = (newCust: Omit<Customer, 'id'>) => {
    const fresh = { ...newCust, id: `cust-${Date.now()}` };
    const updated = [fresh, ...customers];
    setCustomers(updated);
    syncWithStorage('diwan_customers', updated);
  };

  // Update Customer
  const handleUpdateCustomer = (id: string, updatedFields: Partial<Customer>) => {
    const updated = customers.map(c => c.id === id ? { ...c, ...updatedFields } : c);
    setCustomers(updated);
    syncWithStorage('diwan_customers', updated);
  };

  // Delete Customer
  const handleDeleteCustomer = (id: string) => {
    const updated = customers.filter(c => c.id !== id);
    setCustomers(updated);
    syncWithStorage('diwan_customers', updated);
  };

  // Add Expense
  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    const fresh = { ...newExp, id: `exp-${Date.now()}` };
    const updated = [fresh, ...expenses];
    setExpenses(updated);
    syncWithStorage('diwan_expenses', updated);
  };

  // Delete Expense
  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter(e => e.id !== id);
    setExpenses(updated);
    syncWithStorage('diwan_expenses', updated);
  };

  // Update Exchange Rate
  const handleUpdateRate = (newRate: number, source: 'manual' | 'auto' = 'manual') => {
    const newLog: ExchangeRateLog = {
      id: `ex-${Date.now()}`,
      rate: newRate,
      updatedAt: new Date().toISOString(),
      source
    };
    const updatedLogs = [newLog, ...exchangeRateLogs];
    setExchangeRateLogs(updatedLogs);
    setCurrentRate(newRate);
    syncWithStorage('diwan_exchange_rates', updatedLogs);
  };

  // **CRITICAL FEATURE: Process Invoice - Decrements stock for Products (AND Recipes raw materials!)**
  const handleAddInvoice = (newInv: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const serial = `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`;
    const fresh: Invoice = {
      ...newInv,
      id: `inv-${Date.now()}`,
      invoiceNumber: serial
    };

    // 1. Process Stock Reductions
    let currentProdStock = [...products];
    let currentRawStock = [...rawMaterials];

    fresh.items.forEach(item => {
      // Find matching product
      const targetProdIdx = currentProdStock.findIndex(p => p.id === item.productId);
      if (targetProdIdx !== -1) {
        const prod = currentProdStock[targetProdIdx];
        
        // Deduct final product stock
        const newProductStock = Math.max(0, prod.stock - item.quantity);
        currentProdStock[targetProdIdx] = { ...prod, stock: newProductStock };

        // If recipe-based, also deduct raw materials!
        if (prod.isRecipeBased && prod.ingredients && prod.ingredients.length > 0) {
          prod.ingredients.forEach(ing => {
            const rawMatIdx = currentRawStock.findIndex(m => m.id === ing.rawMaterialId);
            if (rawMatIdx !== -1) {
              const rawM = currentRawStock[rawMatIdx];
              // quantity is gram weight per piece multiplied by bought quantity
              const requiredQuantity = ing.quantity * item.quantity;
              const newRawStock = Math.max(0, rawM.stock - requiredQuantity);
              currentRawStock[rawMatIdx] = { ...rawM, stock: newRawStock };
            }
          });
        }
      }
    });

    // 2. Increments Customer's total stats if selected
    let currentClients = [...customers];
    if (fresh.customerId) {
      const idx = currentClients.findIndex(c => c.id === fresh.customerId);
      if (idx !== -1) {
        const cl = currentClients[idx];
        currentClients[idx] = {
          ...cl,
          totalOrdersCount: cl.totalOrdersCount + 1,
          totalPaidAmount: cl.totalPaidAmount + (fresh.isSplitPayment ? fresh.paidAmount : fresh.totalAmount)
        };
      }
    }

    // Update States and LocalStorage
    setProducts(currentProdStock);
    syncWithStorage('diwan_products', currentProdStock);

    setRawMaterials(currentRawStock);
    syncWithStorage('diwan_raw_materials', currentRawStock);

    setCustomers(currentClients);
    syncWithStorage('diwan_customers', currentClients);

    const updatedInvoices = [fresh, ...invoices];
    setInvoices(updatedInvoices);
    syncWithStorage('diwan_invoices', updatedInvoices);
  };

  // Update status (e.g. from reserved to delivered)
  const handleUpdateInvoiceStatus = (id: string, status: Invoice['status']) => {
    const updated = invoices.map(inv => {
      if (inv.id === id) {
        return { ...inv, status };
      }
      return inv;
    });
    setInvoices(updated);
    syncWithStorage('diwan_invoices', updated);
  };

  // Cancel Invoice (Refund/Recredit subtracted stock back in both directions!)
  const handleCancelInvoice = (id: string) => {
    let currentProdStock = [...products];
    let currentRawStock = [...rawMaterials];
    let targetInv = invoices.find(inv => inv.id === id);

    if (!targetInv || targetInv.status === 'cancelled') return;

    // Refund Stock Reductions
    targetInv.items.forEach(item => {
      const targetProdIdx = currentProdStock.findIndex(p => p.id === item.productId);
      if (targetProdIdx !== -1) {
        const prod = currentProdStock[targetProdIdx];
        
        // Re-add stock
        const newStock = prod.stock + item.quantity;
        currentProdStock[targetProdIdx] = { ...prod, stock: newStock };

        // Re-add ingredient gram stock!
        if (prod.isRecipeBased && prod.ingredients && prod.ingredients.length > 0) {
          prod.ingredients.forEach(ing => {
            const rawMatIdx = currentRawStock.findIndex(m => m.id === ing.rawMaterialId);
            if (rawMatIdx !== -1) {
              const rawM = currentRawStock[rawMatIdx];
              const returnedQuantity = ing.quantity * item.quantity;
              currentRawStock[rawMatIdx] = { ...rawM, stock: rawM.stock + returnedQuantity };
            }
          });
        }
      }
    });

    // Update states and label as cancelled
    setProducts(currentProdStock);
    syncWithStorage('diwan_products', currentProdStock);

    setRawMaterials(currentRawStock);
    syncWithStorage('diwan_raw_materials', currentRawStock);

    const updatedInvs = invoices.map(inv => {
      if (inv.id === id) {
        return { ...inv, status: 'cancelled' as const };
      }
      return inv;
    });
    setInvoices(updatedInvs);
    syncWithStorage('diwan_invoices', updatedInvs);
  };


  // --- BACKUP & RESET OPTIONS ---
  const handleExportDataAsJSON = () => {
    const dump = {
      rawMaterials,
      products,
      customers,
      invoices,
      expenses,
      exchangeRateLogs,
      backedUpAt: new Date().toISOString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dump, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `ديوان_الشوكولا_مخزن_نسخة_${new Date().toISOString().slice(0,10)}.json`);
    dlAnchorElem.click();
  };

  const handleImportDataFromJSON = (parsedJSON: any) => {
    setRawMaterials(parsedJSON.rawMaterials);
    syncWithStorage('diwan_raw_materials', parsedJSON.rawMaterials);

    setProducts(parsedJSON.products);
    syncWithStorage('diwan_products', parsedJSON.products);

    setCustomers(parsedJSON.customers);
    syncWithStorage('diwan_customers', parsedJSON.customers);

    setInvoices(parsedJSON.invoices);
    syncWithStorage('diwan_invoices', parsedJSON.invoices);

    setExpenses(parsedJSON.expenses);
    syncWithStorage('diwan_expenses', parsedJSON.expenses);

    setExchangeRateLogs(parsedJSON.exchangeRateLogs);
    syncWithStorage('diwan_exchange_rates', parsedJSON.exchangeRateLogs);

    if (parsedJSON.exchangeRateLogs && parsedJSON.exchangeRateLogs.length > 0) {
      setCurrentRate(parsedJSON.exchangeRateLogs[0].rate);
    }
  };

  const handleResetToSeedData = () => {
    localStorage.clear();
    setRawMaterials(INITIAL_RAW_MATERIALS);
    setProducts(INITIAL_PRODUCTS);
    setCustomers(INITIAL_CUSTOMERS);
    setInvoices(INITIAL_INVOICES);
    setExpenses(INITIAL_EXPENSES);
    setExchangeRateLogs(INITIAL_EXCHANGE_RATES);
    setCurrentRate(133.6);
    setCurrentView('لوحة التحكم');
  };


  // --- MAIN SCREEN RENDERING ROUTING ---
  const renderViewContent = () => {
    switch (currentView) {
      case 'لوحة التحكم':
        return (
          <Dashboard 
            products={products}
            invoices={invoices}
            expenses={expenses}
            rawMaterials={rawMaterials}
            exchangeRate={currentRate}
            onNavigate={setCurrentView}
          />
        );
      case 'المنتجات والمخزون':
        return (
          <Products 
            products={products}
            rawMaterials={rawMaterials}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onNavigate={setCurrentView}
          />
        );
      case 'المواد الخام والتعبئة':
        return (
          <Manufacturing 
            rawMaterials={rawMaterials}
            onAddRawMaterial={handleAddRawMaterial}
            onUpdateRawMaterial={handleUpdateRawMaterial}
            onDeleteRawMaterial={handleDeleteRawMaterial}
          />
        );
      case 'دليل العملاء':
        return (
          <Customers 
            customers={customers}
            invoices={invoices}
            onAddCustomer={handleAddCustomer}
            onUpdateCustomer={handleUpdateCustomer}
            onDeleteCustomer={handleDeleteCustomer}
          />
        );
      case 'إتمام بيع جديد':
        return (
          <NewSale 
            products={products}
            customers={customers}
            exchangeRate={currentRate}
            onAddInvoice={handleAddInvoice}
            onNavigate={setCurrentView}
            onAddCustomer={handleAddCustomer}
          />
        );
      case 'المبيعات والفواتير':
        return (
          <SalesList 
            invoices={invoices}
            exchangeRate={currentRate}
            onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
            onCancelInvoice={handleCancelInvoice}
          />
        );
      case 'المصروفات الجارية':
        return (
          <Expenses 
            expenses={expenses}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        );
      case 'حاسبة الكلفة الذكية':
        return (
          <CalculatorView 
            rawMaterials={rawMaterials}
            exchangeRate={currentRate}
            onNavigate={setCurrentView}
          />
        );
      case 'سعر الصرف والتحوط':
        return (
          <ExchangeRateView 
            currentRate={currentRate}
            rateLogs={exchangeRateLogs}
            onUpdateRate={handleUpdateRate}
          />
        );
      case 'النسخ الاحتياطي':
        return (
          <BackupSettings 
            onExport={handleExportDataAsJSON}
            onImport={handleImportDataFromJSON}
            onResetToSeed={handleResetToSeedData}
          />
        );
      default:
        return <div className="text-white text-center py-20">العرض قيد التطوير...</div>;
    }
  };


  // --- NAVIGATION LIST ---
  const navItems = [
    { name: 'لوحة التحكم', icon: LayoutDashboard },
    { name: 'إتمام بيع جديد', icon: ShoppingCart },
    { name: 'المبيعات والفواتير', icon: FileText },
    { name: 'المنتجات والمخزون', icon: Package },
    { name: 'المواد الخام والتعبئة', icon: Hammer },
    { name: 'دليل العملاء', icon: Users },
    { name: 'المصروفات الجارية', icon: TrendingDown },
    { name: 'حاسبة الكلفة الذكية', icon: Calculator },
    { name: 'سعر الصرف والتحوط', icon: Coins },
    { name: 'النسخ الاحتياطي', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col font-sans text-right text-[#4E342E] selection:bg-[#D4AF37] selection:text-[#4E342E]" dir="rtl">
      
      {/* Top Header Mobile Navigation */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E0D7D0] sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="p-1 px-2.5 bg-[#4E342E] text-[#D4AF37] rounded-lg font-black text-sm">ش</div>
          <h1 className="text-sm font-bold text-[#4E342E] tracking-wide">ديوان الشوكولا</h1>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-[#4E342E] hover:text-[#D4AF37]"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <div className="flex flex-1 relative">
        
        {/* DESKTOP SIDEBAR NAVIGATION */}
        <aside className="hidden lg:flex flex-col w-64 bg-[#4E342E] text-[#FDFBF7] border-l border-[#5D4037] p-5 shrink-0 justify-between shadow-xl">
          <div className="space-y-6">
            
            {/* Logo box */}
            <div className="flex items-center gap-3 px-1 border-b border-[#5D4037] pb-5">
              <div className="p-3 bg-gradient-to-br from-[#D4AF37] to-[#E5A93B] text-white font-black text-lg rounded-2xl shadow-md rotate-3 flex items-center justify-center">
                D
              </div>
              <div>
                <h1 className="text-base font-black text-[#D4AF37] tracking-wide leading-none">ديوان الشوكولا</h1>
                <span className="text-[10px] text-[#FDFBF7]/70 font-semibold mt-1 block uppercase tracking-widest">نظام الإدارة المتكامل</span>
              </div>
            </div>

            {/* Menu List */}
            <nav className="space-y-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => setCurrentView(item.name)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
                      isActive 
                        ? "bg-[#5D4037] text-[#D4AF37] border-r-4 border-[#D4AF37]" 
                        : "text-[#FDFBF7]/80 hover:text-white hover:bg-[#5D4037]/50"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#D4AF37]" : "text-[#D4AF37]/80"}`} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>

          </div>

          {/* User profile identifier block or tip */}
          <div className="border-t border-[#5D4037] pt-4 mt-6 space-y-4">
            <div className="bg-[#D4AF37]/10 p-3 rounded-lg border border-[#D4AF37]/30">
              <p className="text-xs text-[#D4AF37] font-bold mb-1">نصيحة الديوان</p>
              <p className="text-[11px] leading-relaxed text-[#FDFBF7]/90">
                راجع أسعار ليرة الصرف بصورة مستمرة لتحصين رأس المال وقيم المواد الخام الفاخرة دمشق.
              </p>
            </div>

            <div className="bg-[#5D4037]/35 border border-[#5D4037] rounded-xl p-3 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center font-bold text-[#D4AF37]">
                A
              </div>
              <div className="text-[11px]">
                <strong className="text-white block leading-snug">أحمد المدير</strong>
                <span className="text-[#FDFBF7]/60 font-mono text-[9px]">حساب نشط • دمشق</span>
              </div>
            </div>
          </div>

        </aside>

        {/* MOBILE SIDEBAR MENU OVERLAY */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden flex justify-end animate-fade-in" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="w-64 bg-[#4E342E] p-5 h-full space-y-6 flex flex-col justify-between" onClick={e => e.stopPropagation()}>
              <div className="space-y-6">
                
                <div className="flex items-center justify-between border-b border-[#5D4037] pb-3">
                  <h2 className="text-sm font-bold text-[#D4AF37]">خيارات التنقل السريع</h2>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="text-[#FDFBF7] hover:text-[#D4AF37]">✕</button>
                </div>

                <nav className="space-y-1">
                  {navItems.map(item => {
                    const Icon = item.icon;
                    const isActive = currentView === item.name;
                    return (
                      <button
                        key={item.name}
                        onClick={() => {
                          setCurrentView(item.name);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold rounded-xl transition ${
                          isActive 
                            ? "bg-[#5D4037] text-[#D4AF37] border-r-4 border-[#D4AF37]" 
                            : "text-[#FDFBF7]/80 hover:text-white hover:bg-[#5D4037]/50"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0 text-[#D4AF37]" />
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </nav>

              </div>
              
              <div className="text-[11px] text-[#FDFBF7]/50 text-center py-4 border-t border-[#5D4037]">
                ديوان الشوكولا v2026.1
              </div>

            </div>
          </div>
        )}

        {/* MAIN DISPLAY WORKSPACE */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto max-w-full">
          <div className="max-w-7xl mx-auto">
            {renderViewContent()}
          </div>
        </main>

      </div>

    </div>
  );
}
