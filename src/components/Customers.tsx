/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  UserPlus, 
  Phone, 
  MapPin, 
  FileText, 
  Edit2, 
  ShoppingBag, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle,
  Clock,
  Coins
} from 'lucide-react';
import { Customer, Invoice } from '../types';

interface CustomersProps {
  customers: Customer[];
  invoices: Invoice[];
  onAddCustomer: (customer: Omit<Customer, 'id'>) => void;
  onUpdateCustomer: (id: string, updated: Partial<Customer>) => void;
  onDeleteCustomer: (id: string) => void;
}

export default function Customers({ 
  customers, 
  invoices, 
  onAddCustomer, 
  onUpdateCustomer, 
  onDeleteCustomer 
}: CustomersProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Filter clients
  const filteredCustomers = customers.filter(cust => {
    return cust.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           cust.phone.includes(searchTerm) || 
           cust.address.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormPhone('');
    setFormAddress('');
    setFormNotes('');
    setShowAddModal(true);
  };

  const openEditModal = (cust: Customer, e: React.MouseEvent) => {
    e.stopPropagation(); // Stop opening client summary drawer
    setEditingCustomer(cust);
    setFormName(cust.name);
    setFormPhone(cust.phone);
    setFormAddress(cust.address);
    setFormNotes(cust.notes || '');
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const dataPayload = {
      name: formName,
      phone: formPhone,
      address: formAddress,
      notes: formNotes || undefined,
      totalOrdersCount: editingCustomer ? editingCustomer.totalOrdersCount : 0,
      totalPaidAmount: editingCustomer ? editingCustomer.totalPaidAmount : 0
    };

    if (editingCustomer) {
      onUpdateCustomer(editingCustomer.id, dataPayload);
    } else {
      onAddCustomer(dataPayload);
    }

    setShowAddModal(false);
  };

  // Get invoices of selected user
  const clientInvoices = selectedCustomerId 
    ? invoices.filter(inv => inv.customerId === selectedCustomerId)
    : [];

  const activeCustomer = customers.find(c => c.id === selectedCustomerId);

  return (
    <div className="space-y-6 text-right font-sans my-1" dir="rtl">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E0D7D0] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#4E342E]">دليل العملاء وحساب العبوات 👥</h1>
          <p className="text-[#8D6E63] text-xs mt-1">
            تسجيل بيانات العملاء، تتبع المشتريات التراكمية، ومتابعة الدفعات والعربين المستحقة لكل الفواتير
          </p>
        </div>
        <div>
          <button 
            id="btn-add-customer"
            onClick={openAddModal}
            className="px-5 py-2.5 bg-[#4E342E] hover:bg-[#5D4037] text-white font-bold rounded-xl flex items-center gap-2 text-xs transition cursor-pointer shadow-sm"
          >
            <UserPlus className="w-4 h-4 text-white stroke-[3]" />
            إضافة عميل جديد
          </button>
        </div>
      </div>

      {/* Grid: Search & Main content split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Clients list segment (7 cols or full if no client selected) */}
        <div className={`space-y-4 ${selectedCustomerId ? "lg:col-span-7" : "lg:col-span-12"}`}>
          
          <div className="bg-white border border-[#E0D7D0] p-4 rounded-2xl shadow-sm">
            <div className="relative w-full">
              <Search className="absolute right-3.5 top-3 w-4 h-4 text-[#8D6E63]" />
              <input 
                type="text"
                placeholder="ابحث باسم العميل، رقم الهاتف أو العنوان..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-10 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCustomers.length === 0 ? (
              <div className="col-span-full bg-white border border-dashed border-[#E0D7D0] p-12 text-center rounded-2xl">
                <h4 className="font-bold text-[#4E342E] text-sm">لا يوجد عملاء مطابقين للبحث</h4>
              </div>
            ) : (
              filteredCustomers.map((cust) => {
                // Calculate actual debts/totals based on invoices to keep it completely real!
                const userInvs = invoices.filter(inv => inv.customerId === cust.id && inv.status !== 'cancelled');
                const totalBought = userInvs.reduce((sum, inv) => sum + inv.totalAmount, 0);
                const unpaid = userInvs.reduce((sum, inv) => sum + inv.remainingAmount, 0);

                return (
                  <div 
                    key={cust.id}
                    onClick={() => setSelectedCustomerId(selectedCustomerId === cust.id ? null : cust.id)}
                    className={`p-4.5 rounded-2xl border transition cursor-pointer text-xs flex flex-col justify-between shadow-sm ${
                      selectedCustomerId === cust.id 
                        ? "bg-[#F5F5F0] border-[#D4AF37] ring-1 ring-[#D4AF37]"
                        : "bg-white border-[#E0D7D0] hover:border-[#D4AF37]"
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-[#4E342E] text-sm">{cust.name}</h3>
                          <span className="text-[10px] text-[#8D6E63]">معرف العميل: {cust.id}</span>
                        </div>
                        <button 
                          onClick={(e) => openEditModal(cust, e)}
                          className="p-1.5 bg-[#FDFBF7] border border-[#E0D7D0] text-[#5D4037] hover:text-[#4E342E] rounded-lg transition"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Phone log and location */}
                      <div className="space-y-1.5 text-[#5D4037]">
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#8D6E63]" />
                          <span className="font-mono">{cust.phone || "لا يوجد هاتف"}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#8D6E63] shrink-0" />
                          <span className="truncate">{cust.address || "العنوان غير مسجل"}</span>
                        </div>
                      </div>

                      {cust.notes && (
                        <p className="bg-[#FDFBF7] px-2.5 py-1.5 rounded-lg border border-[#E0D7D0] text-[10px] text-[#8D6E63]">
                          {cust.notes}
                        </p>
                      )}
                    </div>

                    {/* Financial summary for customer card */}
                    <div className="border-t border-[#E0D7D0] mt-3.5 pt-3 flex items-center justify-between">
                      <div className="flex gap-4">
                        <div>
                          <span className="text-[#8D6E63] text-[10px] block">المشتريات</span>
                          <strong className="text-[#4E342E] font-mono font-bold">{totalBought.toLocaleString()} ل.س</strong>
                        </div>
                        <div>
                          <span className="text-[#8D6E63] text-[10px] block">الذمم المعلقة</span>
                          <strong className={`font-mono font-bold ${unpaid > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                            {unpaid > 0 ? `${unpaid.toLocaleString()} ل.س` : "تم تسديده"}
                          </strong>
                        </div>
                      </div>

                      <div className="bg-[#FDFBF7] px-2.5 py-1 rounded-lg text-[#8D6E63] text-[10px] border border-[#E0D7D0]">
                        {userInvs.length} طلبات
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Selected Customer Invoices History Drawer (5 cols) */}
        {selectedCustomerId && activeCustomer && (
          <div className="lg:col-span-5 bg-white border border-[#E0D7D0] rounded-2xl p-5 space-y-4 animate-fade-in shadow-md">
            
            <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
              <div>
                <h3 className="font-bold text-[#4E342E] text-sm">سجل فواتير: {activeCustomer.name}</h3>
                <p className="text-[#8D6E63] text-[10px] mt-0.5">تفاصيل المنتجات المسحوبة والمتبقية ماليًا</p>
              </div>
              <button 
                onClick={() => setSelectedCustomerId(null)}
                className="text-[#8D6E63] hover:text-[#4E342E] text-xs cursor-pointer font-bold"
              >
                ✕ إغلاق
              </button>
            </div>

            {/* List of customer's invoices */}
            {clientInvoices.length === 0 ? (
              <div className="text-center py-10 text-[#8D6E63] text-xs border border-dashed border-[#E0D7D0] rounded-xl">
                لا توجد طلبيات مسجلة باسم هذا العميل بنظام الفواتير المكتملة.
              </div>
            ) : (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                {clientInvoices.map((inv) => {
                  return (
                    <div 
                      key={inv.id} 
                      className="bg-[#FDFBF7] p-3.5 rounded-xl border border-[#E0D7D0] text-xs space-y-2 relative"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#4E342E] font-mono">{inv.invoiceNumber}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          inv.status === 'delivered' 
                            ? "bg-emerald-50 text-emerald-800" 
                            : inv.status === 'confirmed' 
                              ? "bg-amber-50 text-amber-800" 
                              : "bg-gray-50 text-gray-800"
                        }`}>
                          {inv.status === 'delivered' ? 'تم التسليم' : inv.status === 'confirmed' ? 'مثبّت / معلق' : 'مسودة'}
                        </span>
                      </div>

                      <div className="text-[10px] text-[#8D6E63] font-mono">
                        تاريخ الطلب: {new Date(inv.date).toLocaleDateString('ar-SY')}
                      </div>

                      <div className="border-t border-[#E0D7D0] my-1.5 pt-1.5">
                        <span className="text-[#8D6E63] text-[10px] block mb-1">المنتجات المطلوبة:</span>
                        <div className="space-y-1">
                          {inv.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-[#5D4037] text-[10px]">
                              <span>{it.productName} × {it.quantity}</span>
                              <span className="font-mono text-[#4E342E]">{it.totalPrice.toLocaleString()} ل.س</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-[#E0D7D0] pt-2 flex justify-between items-center bg-[#F5F5F0] p-2 rounded mt-1.5">
                        <div>
                          <span className="text-[#8D6E63] text-[9px] block">المجموع النهائي</span>
                          <strong className="text-[#D4AF37] font-mono text-[13px]">{inv.totalAmount.toLocaleString()} ل.س</strong>
                        </div>
                        {inv.isSplitPayment ? (
                          <div className="text-left">
                            <span className="text-red-700 text-[9px] block">متبقي بذمته</span>
                            <strong className="text-red-700 font-mono">{inv.remainingAmount.toLocaleString()} ل.س</strong>
                          </div>
                        ) : (
                          <span className="text-emerald-805 text-[10px] bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded">خالص</span>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

      </div>

      {/* Add/Edit client popup */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
          <div className="bg-white border border-[#E0D7D0] rounded-3xl p-6.5 max-w-md w-full space-y-4 shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
              <h3 className="text-base font-bold text-[#4E342E] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                {editingCustomer ? `تعديل عميل: ${editingCustomer.name}` : "تسجيل عميل جديد بالديوان"}
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-[#8D6E63] hover:text-[#4E342E] font-mono text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#5D4037] block">اسم العميل الثلاثي</label>
                <input 
                  type="text"
                  required
                  placeholder="مثال: فاتن نايصي"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#5D4037] block">رقم الهاتف الجوال</label>
                <input 
                  type="text"
                  placeholder="مثال: 0936210079"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none text-right font-mono focus:border-[#D4AF37]"
                />
              </div>

              {/* Address */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#5D4037] block">عنوان التوصيل السكني</label>
                <input 
                  type="text"
                  placeholder="مثال: حلب الجديدة، شارع البريد"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#5D4037] block">ملاحظات وخصائص الزبون (اختياري)</label>
                <textarea 
                  rows={2}
                  placeholder="نوع العبوات المفضلة، تفاصيل عن أجور الزينة المطلوبة..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none resize-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4.5 py-2 bg-transparent border border-[#E0D7D0] text-[#8D6E63] hover:text-[#4E342E] rounded-xl text-xs cursor-pointer"
                >
                  إلغاء
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white font-bold rounded-xl text-xs cursor-pointer"
                >
                  {editingCustomer ? "حفظ التغييرات" : "حفظ عميل جديد"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
