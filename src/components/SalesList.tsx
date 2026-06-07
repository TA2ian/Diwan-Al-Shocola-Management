/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Trash2, 
  Printer, 
  CheckCircle2, 
  XSquare, 
  Clock, 
  Filter, 
  Eye, 
  RotateCcw,
  Sparkles,
  DollarSign
} from 'lucide-react';
import { Invoice } from '../types';

interface SalesListProps {
  invoices: Invoice[];
  exchangeRate: number;
  onUpdateInvoiceStatus: (id: string, status: Invoice['status']) => void;
  onCancelInvoice: (id: string) => void;
}

export default function SalesList({ 
  invoices, 
  exchangeRate, 
  onUpdateInvoiceStatus, 
  onCancelInvoice 
}: SalesListProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('الكل');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Filter logic
  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          inv.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'الكل' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: Invoice['status']) => {
    switch (status) {
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full">
            تم التسليم
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold text-amber-805 bg-amber-50 border border-amber-200 rounded-full animate-pulse">
            مثبّت / معلق
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold text-[#8D6E63] bg-[#FDFBF7] border border-[#E0D7D0] rounded-full">
            مسودة
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold text-red-800 bg-red-50 border border-red-200 rounded-full">
            ملغى ومسترد
          </span>
        );
    }
  };

  const getPaymentMethodLabel = (method: Invoice['paymentMethod']) => {
    switch (method) {
      case 'cash': return 'نقدي (كاش)';
      case 'transfer': return 'حوالة بنكية';
      case 'advance': return 'عربون سلف';
      case 'card': return 'بطاقة معتمدة';
      default: return 'نقدي';
    }
  };

  return (
    <div className="space-y-6 text-right font-sans my-1" dir="rtl">
      
      {/* Header segment */}
      <div className="border-b border-[#E0D7D0] pb-4">
        <h1 className="text-2xl font-bold text-[#4E342E] font-sans">سجل الفواتير والمبيعات التاريخي 📦</h1>
        <p className="text-[#8D6E63] text-xs mt-1">
          متابعة حركة تسليم الصناديق والعلب، وإلغاء المعاملات، وطباعة تفاصيل المبيعات الورقية
        </p>
      </div>

      {/* Main split viewport layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Sales Table and Search (8 cols or full) */}
        <div className={`space-y-4 ${selectedInvoice ? "lg:col-span-8" : "lg:col-span-12"}`}>
          
          <div className="bg-white border border-[#E0D7D0] p-4.5 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm">
            
            {/* Search */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute right-3.5 top-3 w-4 h-4 text-[#8D6E63]" />
              <input 
                type="text"
                placeholder="ابحث باسم المشتري أو رقم السند..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-10 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <span className="text-[#8D6E63] text-xs font-semibold shrink-0">حالة الفاتورة:</span>
              <div className="flex flex-wrap gap-1">
                {['الكل', 'delivered', 'confirmed', 'draft', 'cancelled'].map((flt) => (
                  <button
                    key={flt}
                    onClick={() => setStatusFilter(flt)}
                    className={`px-3 py-1 text-xs rounded-lg border transition font-medium cursor-pointer ${
                      statusFilter === flt
                        ? "bg-[#4E342E] border-[#4E342E] text-white font-bold"
                        : "bg-[#FDFBF7] border-[#E0D7D0] text-[#5D4037] hover:bg-[#E0D7D0]"
                    }`}
                  >
                    {flt === 'الكل' ? 'الكل' : flt === 'delivered' ? 'تم التسليم' : flt === 'confirmed' ? 'مثبّت' : flt === 'draft' ? 'مسودة' : 'ملغى'}
                  </button>
                ))}
              </div>
            </div>

          </div>

          <div className="bg-white border border-[#E0D7D0] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FDFBF7] border-b border-[#E0D7D0] text-[#5D4037] font-bold">
                    <th className="p-4">رقم السند والتاريخ</th>
                    <th className="p-4">العميل المشتري</th>
                    <th className="p-4">طريقة السداد</th>
                    <th className="p-4">المجموع ل.س</th>
                    <th className="p-4">المجموع USD</th>
                    <th className="p-4">الذمم الباقية</th>
                    <th className="p-4">حالة التوصيل</th>
                    <th className="p-4 text-left">العمليات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0D7D0] text-[#4E342E]">
                  {filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center p-8 text-[#8D6E63] italic">
                        لا توجد فواتير مطابقة لخيارات الفلترة.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((inv) => {
                      return (
                        <tr 
                          key={inv.id} 
                          onClick={() => setSelectedInvoice(selectedInvoice?.id === inv.id ? null : inv)}
                          className={`hover:bg-[#FDFBF7] cursor-pointer transition ${
                            selectedInvoice?.id === inv.id ? "bg-[#F5F5F0]" : ""
                          }`}
                        >
                          <td className="p-4">
                            <div className="flex flex-col font-mono">
                              <span className="text-[#4E342E] font-bold">{inv.invoiceNumber}</span>
                              <span className="text-[10px] text-[#8D6E63] mt-0.5">
                                {new Date(inv.date).toLocaleDateString('ar-SY', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </td>

                          <td className="p-4 font-semibold text-[#4E342E]">
                            {inv.customerName}
                          </td>

                          <td className="p-4">
                            <span className="bg-[#FDFBF7] border border-[#E0D7D0] px-2 py-0.5 rounded text-[#5D4037]">
                              {getPaymentMethodLabel(inv.paymentMethod)}
                            </span>
                          </td>

                          <td className="p-4 font-mono font-bold text-[#D4AF37]">
                            {inv.totalAmount.toLocaleString()}
                          </td>

                          <td className="p-4 font-mono text-emerald-700">
                            ${inv.totalAmountUSD.toLocaleString()}
                          </td>

                          <td className="p-4 font-mono">
                            {inv.isSplitPayment && inv.remainingAmount > 0 ? (
                              <span className="text-red-600 font-bold">{inv.remainingAmount.toLocaleString()} ل.س</span>
                            ) : (
                              <span className="text-emerald-700">لا يوجد</span>
                            )}
                          </td>

                          <td className="p-4">
                            {getStatusBadge(inv.status)}
                          </td>

                          <td className="p-4 text-left font-sans" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button 
                                onClick={() => setSelectedInvoice(inv)}
                                className="p-1 px-2.2 bg-[#FDFBF7] hover:bg-[#E0D7D0] border border-[#E0D7D0] text-[#5D4037] rounded-lg text-[10px] cursor-pointer transition"
                                title="عرض مفرّغات السند"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {inv.status !== 'cancelled' && (
                                <button 
                                  onClick={() => {
                                    if (confirm(`هل أنت متأكد من إلغاء الفاتورة ${inv.invoiceNumber}؟ سيتم تعويض كافة المقادير والعلب وإرجاعها للمستودع وتصحيح الجرد المالي.`)) {
                                      onCancelInvoice(inv.id);
                                    }
                                  }}
                                  className="p-1 px-2.2 bg-red-50 hover:bg-red-150 border border-red-200 text-red-700 rounded-lg cursor-pointer transition"
                                  title="إلغاء المعاملة واسترجاع المخزن"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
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

        {/* Selected Invoice Details Drawer View (4 cols) */}
        {selectedInvoice && (
          <div className="bg-white border border-[#E0D7D0] rounded-2xl p-5 lg:col-span-4 space-y-4 animate-fade-in shadow-lg text-xs">
            
            <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
              <div>
                <h3 className="font-bold text-[#4E342E] text-base">سند الفاتورة: {selectedInvoice.invoiceNumber}</h3>
                <span className="text-[10px] text-[#8D6E63]">{new Date(selectedInvoice.date).toLocaleString('ar-SY')}</span>
              </div>
              <button 
                onClick={() => setSelectedInvoice(null)}
                className="text-[#8D6E63] hover:text-[#4E342E] cursor-pointer text-xs"
              >
                ✕ إغلاق
              </button>
            </div>

            {/* Client address properties inside invoice view */}
            <div className="bg-[#FDFBF7] p-3 rounded-xl border border-[#E0D7D0] space-y-1">
              <span className="text-[#8D6E63] text-[10px] block font-semibold">بيانات تسليم العميل:</span>
              <strong className="text-[#4E342E] text-xs">{selectedInvoice.customerName}</strong>
              <div className="text-[#5D4037] text-[10px] mt-1 space-y-0.5 leading-relaxed">
                <div>سعر الصرف وقت السند: 1$ = {selectedInvoice.exchangeRateUsed} ل.س</div>
                {selectedInvoice.notes && <div>ملاحظات العميل: {selectedInvoice.notes}</div>}
              </div>
            </div>

            {/* List of items inside and prices */}
            <div className="space-y-2">
              <span className="text-[#8D6E63] text-[10px] font-bold block">محتويات علب الطلب:</span>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {selectedInvoice.items.map((it, idx) => (
                  <div key={idx} className="bg-[#FDFBF7] p-2.5 rounded-lg border border-[#E0D7D0] flex justify-between items-center text-[11px]">
                    <div>
                      <strong className="text-[#4E342E] block">{it.productName}</strong>
                      <span className="text-[#8D6E63] font-mono text-[10px]">{it.quantity} قطعة × {it.salePrice.toLocaleString()} ل.س</span>
                    </div>
                    <span className="font-mono text-[#D4AF37] font-bold">{it.totalPrice.toLocaleString()} ل.س</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing math block */}
            <div className="bg-[#FDFBF7] border border-[#E0D7D0] p-4.5 rounded-xl space-y-2 font-mono shadow-xs">
              <div className="flex justify-between text-[#8D6E63] text-[11px]">
                <span>المجموع الكلي الفعلي:</span>
                <span className="text-[#4E342E]">{selectedInvoice.subtotal.toLocaleString()} ل.س</span>
              </div>
              
              {selectedInvoice.discount > 0 && (
                <div className="flex justify-between text-red-700 text-[11px]">
                  <span>الخصم:</span>
                  <span>-{selectedInvoice.discount.toLocaleString()} ل.س</span>
                </div>
              )}

              <div className="border-t border-[#E0D7D0] pt-2 flex justify-between items-center text-[#4E342E] text-xs">
                <span className="font-sans font-semibold">صافي الفاتورة:</span>
                <span className="text-[#D4AF37] font-bold">{selectedInvoice.totalAmount.toLocaleString()} ل.س</span>
              </div>

              {selectedInvoice.isSplitPayment && (
                <div className="border-t border-dashed border-[#E0D7D0] pt-2 flex justify-between items-center text-[#5D4037] text-[10px]">
                  <div className="flex flex-col">
                    <span>المدفوع (عربون):</span>
                    <strong className="text-emerald-700 mt-0.5">{selectedInvoice.paidAmount.toLocaleString()} ل.س</strong>
                  </div>
                  <div className="flex flex-col text-left">
                    <span>المتبقي عليه:</span>
                    <strong className="text-red-700 mt-0.5">{selectedInvoice.remainingAmount.toLocaleString()} ل.س</strong>
                  </div>
                </div>
              )}
            </div>

            {/* Quick status update operations inside drawer */}
            {selectedInvoice.status !== 'cancelled' && (
              <div className="space-y-2 pt-2">
                <span className="text-[#8D6E63] text-[10px] font-bold block">تعديل حالة الشحنة الفعلي:</span>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => onUpdateInvoiceStatus(selectedInvoice.id, 'delivered')}
                    className={`p-2 rounded-xl text-[10px] font-bold transition cursor-pointer ${
                      selectedInvoice.status === 'delivered'
                        ? "bg-[#4E342E] text-white"
                        : "bg-[#FDFBF7] hover:bg-[#E0D7D0] text-[#4E342E] border border-[#E0D7D0]"
                    }`}
                  >
                    تم التسليم خالص
                  </button>
                  
                  <button 
                    onClick={() => onUpdateInvoiceStatus(selectedInvoice.id, 'confirmed')}
                    className={`p-2 rounded-xl text-[10px] font-bold transition cursor-pointer ${
                      selectedInvoice.status === 'confirmed'
                        ? "bg-[#4E342E] text-white"
                        : "bg-[#FDFBF7] hover:bg-[#E0D7D0] text-[#4E342E] border border-[#E0D7D0]"
                    }`}
                  >
                    عربون معلّق
                  </button>
                </div>
              </div>
            )}

            {/* Simulation of printing dialog */}
            <button 
              onClick={() => {
                alert(`أمر الطباعة جاهز! جاري معالجة وتصدير السند الورقي لرمز الفاتورة ${selectedInvoice.invoiceNumber} وتنسيق الجدول والوصولات للزبون ${selectedInvoice.customerName}.`);
              }}
              className="w-full py-2.5 bg-[#4E342E] hover:bg-[#5D4037] text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4 ml-1 text-[#D4AF37]" />
              طباعة وصل السند الفوري الورقي
            </button>

          </div>
        )}

      </div>

    </div>
  );
}
