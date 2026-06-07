/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Trash2, 
  Search, 
  Filter, 
  CheckCircle, 
  Coins, 
  User, 
  Plus, 
  FileText, 
  Percent, 
  Calendar, 
  ArrowLeft, 
  DollarSign, 
  Sparkles,
  AlertCircle,
  ShoppingBag
} from 'lucide-react';
import { Product, Customer, Invoice, InvoiceItem } from '../types';

interface NewSaleProps {
  products: Product[];
  customers: Customer[];
  exchangeRate: number;
  onAddInvoice: (inv: Omit<Invoice, 'id' | 'invoiceNumber'>) => void;
  onNavigate: (view: string) => void;
  onAddCustomer: (customer: Omit<Customer, 'id'>) => void;
}

export default function NewSale({ 
  products, 
  customers, 
  exchangeRate, 
  onAddInvoice, 
  onNavigate,
  onAddCustomer
}: NewSaleProps) {
  
  // States
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [cartItems, setCartItems] = useState<{ product: Product, quantity: number }[]>([]);
  const [discount, setDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer' | 'advance'>('cash');
  const [orderStatus, setOrderStatus] = useState<'draft' | 'confirmed' | 'delivered'>('delivered');
  
  // Split payment state
  const [isSplit, setIsSplit] = useState(false);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [notes, setNotes] = useState('');

  // Quick Customer Creation inline State
  const [showQuickCust, setShowQuickCust] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');

  // Filtering products that are in active catalog only and have stock > 0
  const categories = ['الكل', ...Array.from(new Set(products.filter(p => !p.isArchived).map(p => p.category)))];

  const activeProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'الكل' || p.category === selectedCategory;
    const isNotArchived = !p.isArchived;
    return matchesSearch && matchesCategory && isNotArchived;
  });

  // Adding item to cart
  const addToCart = (product: Product) => {
    const existing = cartItems.find(it => it.product.id === product.id);
    
    // Check if stock allows
    const currentCartQty = existing ? existing.quantity : 0;
    if (product.stock <= currentCartQty) {
      alert(`عذراً! الكمية المطلوبة غير متوفرة بالكامل بالمخزن. المتوفر هو ${product.stock} قطعة فقط.`);
      return;
    }

    if (existing) {
      setCartItems(cartItems.map(it => 
        it.product.id === product.id 
          ? { ...it, quantity: it.quantity + 1 } 
          : it
      ));
    } else {
      setCartItems([...cartItems, { product, quantity: 1 }]);
    }
  };

  // Modify quantity directly in cart
  const updateQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeCartItem(productId);
      return;
    }

    const item = cartItems.find(it => it.product.id === productId);
    if (!item) return;

    if (item.product.stock < qty) {
      alert(`عذراً! المخزون الحالي لا يكفي. المتبقي: ${item.product.stock} في جرد المستودع.`);
      return;
    }

    setCartItems(cartItems.map(it => 
      it.product.id === productId ? { ...it, quantity: qty } : it
    ));
  };

  // Remove cart item
  const removeCartItem = (productId: string) => {
    setCartItems(cartItems.filter(it => it.product.id !== productId));
  };

  // Calculations
  const subtotal = cartItems.reduce((sum, it) => sum + (it.product.salePrice * it.quantity), 0);
  const totalAmount = Math.max(0, subtotal - discount);
  const totalAmountUSD = Number((totalAmount / exchangeRate).toFixed(2));
  const remainingAmount = isSplit ? Math.max(0, totalAmount - paidAmount) : 0;

  // Handles fast customer registration
  const handleQuickCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;

    const payload = {
      name: newCustName,
      phone: newCustPhone,
      address: newCustAddress,
      totalOrdersCount: 0,
      totalPaidAmount: 0
    };

    onAddCustomer(payload);
    
    // reset form
    setShowQuickCust(false);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustAddress('');
  };

  // Final check-out transaction
  const handleCheckoutSubmit = () => {
    if (cartItems.length === 0) {
      alert('الرجاء إضافة منتجات للسلة قبل الحفظ!');
      return;
    }

    const selectedCust = customers.find(c => c.id === selectedCustomerId);
    const customerLabel = selectedCust ? selectedCust.name : 'عميل مجهول';

    // Map items config
    const invoiceItems: InvoiceItem[] = cartItems.map(it => ({
      productId: it.product.id,
      productName: it.product.name,
      quantity: it.quantity,
      costPrice: it.product.manufactureCost,
      salePrice: it.product.salePrice,
      totalPrice: it.product.salePrice * it.quantity
    }));

    const finalInvoice = {
      customerId: selectedCustomerId,
      customerName: customerLabel,
      date: new Date().toISOString(),
      items: invoiceItems,
      subtotal,
      discount,
      totalAmount,
      exchangeRateUsed: exchangeRate,
      totalAmountUSD,
      isSplitPayment: isSplit,
      paidAmount: isSplit ? paidAmount : totalAmount,
      remainingAmount: isSplit ? remainingAmount : 0,
      status: orderStatus,
      paymentMethod,
      notes
    };

    onAddInvoice(finalInvoice);
    
    // reset cart
    setCartItems([]);
    setDiscount(0);
    setIsSplit(false);
    setPaidAmount(0);
    setNotes('');
    
    // Navigate back to sales timeline
    onNavigate('المبيعات والفواتير');
  };

  return (
    <div className="space-y-6 text-right font-sans my-1" dir="rtl">
      
      {/* Title */}
      <div className="border-b border-[#E0D7D0] pb-4">
        <h1 className="text-2xl font-bold text-[#4E342E] flex items-center gap-2">
          <ShoppingCart className="w-6 h-6 text-[#D4AF37]" />
          إتمام بيع جديد • إنشاء فاتورة 🛍️
        </h1>
        <p className="text-[#8D6E63] text-xs mt-1">
          سجل طلب العميل، قم ببناء السلة بمرونة عالية، تحكم بالخصومات وباقي الدفعات. سيقوم المخزن بتعديل الجرد تلقائياً!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Products catalog (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Filtering panels */}
          <div className="bg-white border border-[#E0D7D0] p-4.5 rounded-2xl space-y-4 shadow-sm">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute right-3.5 top-3 w-4 h-4 text-[#8D6E63]" />
                <input 
                  type="text"
                  placeholder="ابحث باسم الشوكولاتة..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Fast Inline Customer Creation Button */}
              <button 
                onClick={() => setShowQuickCust(!showQuickCust)}
                className="px-3 bg-white border border-[#E0D7D0] hover:border-[#D4AF37] text-[#4E342E] text-xs font-semibold rounded-xl transition shrink-0 cursor-pointer"
              >
                + عميل سريع
              </button>
            </div>

            {/* Quick customer registration box */}
            {showQuickCust && (
              <form onSubmit={handleQuickCustomer} className="p-4 bg-[#FDFBF7] rounded-xl border border-[#E0D7D0] space-y-3 animate-fade-in text-xs">
                <h4 className="font-bold text-[#4E342E]">إضافة عميل سريع للديوان:</h4>
                <div className="grid grid-cols-3 gap-2">
                  <input 
                    type="text" 
                    required 
                    placeholder="اسم العميل"
                    value={newCustName}
                    onChange={e => setNewCustName(e.target.value)}
                    className="p-2 bg-white border border-[#E0D7D0] rounded text-[#4E342E] outline-none focus:border-[#D4AF37]"
                  />
                  <input 
                    type="text" 
                    placeholder="الهاتف"
                    value={newCustPhone}
                    onChange={e => setNewCustPhone(e.target.value)}
                    className="p-2 bg-white border border-[#E0D7D0] rounded text-[#4E342E] outline-none focus:border-[#D4AF37]"
                  />
                  <input 
                    type="text" 
                    placeholder="العنوان ومكان التوصيل"
                    value={newCustAddress}
                    onChange={e => setNewCustAddress(e.target.value)}
                    className="p-2 bg-white border border-[#E0D7D0] rounded text-[#4E342E] outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div className="flex justify-end gap-1.5 pt-1">
                  <button type="button" onClick={() => setShowQuickCust(false)} className="px-2.5 py-1 text-[#8D6E63] hover:text-[#4E342E] cursor-pointer">إلغاء</button>
                  <button type="submit" className="px-4 py-1 bg-[#4E342E] text-white font-bold rounded cursor-pointer">تسجيل وربط</button>
                </div>
              </form>
            )}

            {/* Categories scroll menu */}
            <div className="flex flex-wrap gap-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-[11px] rounded-lg font-medium border transition cursor-pointer ${
                    selectedCategory === cat 
                      ? "bg-[#4E342E] border-[#4E342E] text-white font-bold"
                      : "bg-[#FDFBF7] border-[#E0D7D0] text-[#5D4037] hover:bg-[#E0D7D0]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grid list representing mini items to add */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeProducts.map(p => {
              const inCart = cartItems.find(it => it.product.id === p.id);
              const qtyInCart = inCart ? inCart.quantity : 0;
              const remainingStock = p.stock - qtyInCart;

              return (
                <div 
                  key={p.id}
                  onClick={() => remainingStock > 0 && addToCart(p)}
                  className={`bg-white border p-4.5 rounded-2xl flex items-center justify-between transition cursor-pointer shadow-sm ${
                    remainingStock <= 0 
                      ? "opacity-50 border-red-200 cursor-not-allowed bg-red-50/10" 
                      : "border-[#E0D7D0] hover:border-[#D4AF37]"
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#D4AF37] font-bold block">{p.category}</span>
                    <h3 className="font-bold text-[#4E342E] text-xs leading-snug">{p.name}</h3>
                    <div className="text-[10px] text-[#8D6E63] font-mono">
                      <span>الوزن: {p.weight} {p.weightUnit}</span>
                      <span className="mx-1.5">•</span>
                      <span>المستودع: {p.stock} قط</span>
                    </div>
                  </div>

                  <div className="text-left shrink-0">
                    <span className="text-[10px] text-[#8D6E63] block">سعر مبيع</span>
                    <strong className="text-[#4E342E] font-mono text-sm block">
                      {p.salePrice.toLocaleString()} <span className="text-[10px] text-[#8D6E63] font-normal">ل.س</span>
                    </strong>
                    {qtyInCart > 0 && (
                      <span className="inline-block mt-1 px-2.5 py-0.5 bg-[#4E342E] text-white font-black text-[9px] rounded-full">
                        {qtyInCart} بالسلة
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Right column: Cart, totals, and checkout settings (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#E0D7D0] rounded-2xl p-5 space-y-4 shadow-sm">
          
          <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
            <h3 className="text-sm font-bold text-[#4E342E] flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#D4AF37]" />
              سلة التسوق ({cartItems.length} منتجات)
            </h3>
            {cartItems.length > 0 && (
              <button 
                onClick={() => setCartItems([])}
                className="text-red-650 hover:text-red-700 text-[10px] font-bold cursor-pointer"
              >
                تفريغ السلة بالكامل
              </button>
            )}
          </div>

          {/* Cart item listing */}
          {cartItems.length === 0 ? (
            <div className="text-center py-12 text-[#8D6E63] text-xs">
              <ShoppingBag className="w-10 h-10 text-[#E0D7D0] mx-auto mb-2" />
              السلة فارغة حالياً. اضغط على أي منتج من القائمة المقابلة لإدراجه في فاتورة المبيعات.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {cartItems.map(item => {
                return (
                  <div key={item.product.id} className="flex items-center justify-between bg-[#FDFBF7] p-2.5 rounded-xl border border-[#E0D7D0] text-xs">
                    <div className="flex-1 min-w-0 pr-1.5 text-right">
                      <h4 className="font-bold text-[#4E342E] truncate text-xs">{item.product.name}</h4>
                      <span className="text-[10px] text-[#8D6E63] font-mono">{item.product.salePrice.toLocaleString()} ل.س</span>
                    </div>

                    <div className="flex font-mono items-center gap-1 bg-white p-1 border border-[#E0D7D0] rounded-lg shrink-0">
                      <button 
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="w-5 h-5 flex items-center justify-center text-[#8D6E63] hover:text-[#4E342E] cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-[#4E342E] font-bold">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="w-5 h-5 flex items-center justify-center text-[#8D6E63] hover:text-[#4E342E] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <div className="w-20 text-left font-mono font-bold text-[#D4AF37] px-2 shrink-0">
                      {(item.product.salePrice * item.quantity).toLocaleString()}
                    </div>

                    <button 
                      onClick={() => removeCartItem(item.product.id)}
                      className="text-red-600 hover:text-red-700 p-1 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-[#E0D7D0]" />

          {/* Invoice form variables */}
          <div className="space-y-3.5 text-xs">
            
            {/* Customer selector */}
            <div className="space-y-1">
              <label className="text-[#5D4037] text-[11px] block font-semibold">اختيار العميل بالديوان</label>
              <select 
                value={selectedCustomerId}
                onChange={e => setSelectedCustomerId(e.target.value)}
                className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-[#4E342E] outline-none focus:border-[#D4AF37]"
              >
                <option value="">-- بيع عادي (بدون عميل ذمة) --</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            </div>

            {/* Discount input */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[#5D4037] text-[11px] block font-semibold">خصم نقدي مباشر (ل.س)</label>
                <input 
                  type="number"
                  min="0"
                  value={discount}
                  onChange={e => setDiscount(Number(e.target.value))}
                  className="w-full px-3 py-1.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl font-mono text-[#4E342E] text-center focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#5D4037] text-[11px] block font-semibold">طريقة سداد الدفع</label>
                <select 
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value as any)}
                  className="w-full px-2 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-[#4E342E] h-9 focus:border-[#D4AF37]"
                >
                  <option value="cash">نقدي (كاش)</option>
                  <option value="transfer">حوالة بنكية خارجية</option>
                  <option value="advance">تسديد مسبق (عربون)</option>
                  <option value="card">بطاقة / شيك معتمد</option>
                </select>
              </div>
            </div>

            {/* Split Payment Toggler (Is Arabun vs remaining) */}
            <div className="p-3.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-2xl space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-[#4E342E] text-xs">تفعيل الدفع المجزأ (عربون + متبقي مستحق)</h4>
                  <p className="text-[10px] text-[#8D6E63] mt-0.5 leading-normal">للشحنات والطلبيات المسبقة ذات الثقة المتبادلة.</p>
                </div>
                <input 
                  type="checkbox"
                  checked={isSplit}
                  onChange={e => {
                    setIsSplit(e.target.checked);
                    if (e.target.checked) {
                      setPaidAmount(Math.round(totalAmount * 0.3)); // default 30% deposit
                      setOrderStatus('confirmed'); // change to confirmed rather than delivered
                    } else {
                      setOrderStatus('delivered');
                    }
                  }}
                  className="w-4 h-4 accent-[#D4AF37] text-[#4E342E] rounded cursor-pointer"
                />
              </div>

              {isSplit && (
                <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[#E0D7D0] animate-fade-in">
                  <div className="space-y-1">
                    <label className="text-[#8D6E63] text-[10px] block font-semibold">العربون المسدد الآن (ل.س)</label>
                    <input 
                      type="number"
                      min="0"
                      max={totalAmount}
                      value={paidAmount}
                      onChange={e => setPaidAmount(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-[#E0D7D0] focus:border-[#D4AF37] text-[#4E342E] rounded text-center text-mono outline-none"
                    />
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="text-[#8D6E63] text-[10px] block font-semibold select-none">المبلغ المتبقي المعلق</label>
                    <div className="w-full px-2 py-1 bg-white border border-[#E0D7D0] rounded text-center text-red-600 font-bold font-mono">
                      {remainingAmount.toLocaleString()} ل.س
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Order status */}
            <div className="grid grid-cols-2 gap-3 bg-[#FDFBF7] p-2.5 rounded-xl border border-[#E0D7D0]">
              <div className="space-y-1">
                <label className="text-[#8D6E63] text-[10px] block font-semibold">حالة الطلبية فورا</label>
                <select 
                  value={orderStatus}
                  onChange={e => setOrderStatus(e.target.value as any)}
                  className="w-full bg-white text-[#4E342E] border border-[#E0D7D0] p-1.5 rounded focus:border-[#D4AF37]"
                >
                  <option value="delivered">مسلمة بالكامل (delivered)</option>
                  <option value="confirmed">مثبّت معلق (confirmed)</option>
                  <option value="draft">مسودة (draft)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[#8D6E63] text-[10px] block font-semibold">ملاحظات تسويقية وتعبئة</label>
                <textarea 
                  rows={1}
                  placeholder="مثال: يرجى تزيين بالورود"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full bg-white text-[#4E342E] border border-[#E0D7D0] p-1 rounded text-[11px] placeholder-[#8D6E63] outline-none"
                />
              </div>
            </div>

          </div>

          {/* Dynamic Checkout Bill Panel (Summary box) */}
          <div className="bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl p-4 space-y-2 text-xs">
            <div className="flex justify-between text-[#8D6E63]">
              <span>المجموع الفرعي:</span>
              <span className="font-mono text-[#4E342E]">{subtotal.toLocaleString()} ل.س</span>
            </div>
            
            {discount > 0 && (
              <div className="flex justify-between text-red-700">
                <span>الخصم الممنوح:</span>
                <span className="font-mono">-{discount.toLocaleString()} ل.س</span>
              </div>
            )}

            <div className="flex justify-between text-[#8D6E63]">
              <span>سعر دولار الصرف:</span>
              <span className="font-mono text-[#4E342E]">1$ = {exchangeRate} ل.س</span>
            </div>

            <div className="border-t border-[#E0D7D0] pt-2 flex justify-between items-center text-[#4E342E]">
              <span className="font-bold text-sm">صافي الإجمالي:</span>
              <div className="text-left font-mono">
                <span className="block text-xl font-black text-[#D4AF37]">
                  {totalAmount.toLocaleString()} <span className="text-xs text-[#5D4037] font-normal">ل.س</span>
                </span>
                <span className="text-[10px] text-emerald-700 font-bold uppercase block">
                  ${totalAmountUSD.toLocaleString()} USD
                </span>
              </div>
            </div>
          </div>

          <button 
            id="btn-complete-invoice"
            onClick={handleCheckoutSubmit}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[#4E342E] hover:bg-[#5D4037] text-white font-bold rounded-xl shadow-md transition tracking-tight text-xs cursor-pointer"
          >
            <CheckCircle className="w-4 h-4 stroke-[2.5] text-[#D4AF37]" />
            حفظ وطباعة الفاتورة • سحب المخزون
          </button>

          <p className="text-[10px] text-center text-[#8D6E63] leading-normal">
            * ستؤدي هذه المبيعات تلقائياً لاسترجاع وتخفيض مخزون المواد الخام في حال تفعيل الوصفة.
          </p>

        </div>

      </div>

    </div>
  );
}
