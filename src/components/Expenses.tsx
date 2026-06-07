/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Coins, 
  Trash2, 
  Sparkles, 
  TrendingDown, 
  Calendar,
  DollarSign
} from 'lucide-react';
import { Expense } from '../types';

interface ExpensesProps {
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

export default function Expenses({ expenses, onAddExpense, onDeleteExpense }: ExpensesProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formAmount, setFormAmount] = useState(10000);
  const [formCategory, setFormCategory] = useState<Expense['category']>('operational');
  const [formNotes, setFormNotes] = useState('');

  // Filter logs
  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = exp.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'الكل' || exp.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const getCategoryLabel = (cat: Expense['category']) => {
    switch (cat) {
      case 'raw_materials': return 'شراء مواد خام';
      case 'salaries': return 'رواتب وأجور صانعي الشوكولا';
      case 'rent': return 'إيجار منفذ ومستودع';
      case 'decor': return 'أجور ديكور وتغليف زهور';
      case 'operational': return 'أجور تشغيل وصيانة';
      case 'other': return 'مصاريف نثرية أخرى';
    }
  };

  const getCategoryColor = (cat: Expense['category']) => {
    switch (cat) {
      case 'raw_materials': return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'salaries': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'rent': return 'bg-sky-50 text-sky-850 border-sky-200';
      case 'decor': return 'bg-purple-50 text-purple-805 border-purple-200';
      default: return 'bg-gray-50 text-[#8D6E63] border-[#E0D7D0]';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    onAddExpense({
      title: formTitle,
      amount: Number(formAmount),
      category: formCategory,
      date: new Date().toISOString(),
      notes: formNotes || undefined
    });

    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 text-right font-sans my-1" dir="rtl">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E0D7D0] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#4E342E]">دفتر المصروفات التشغيلية والنثريات 💸</h1>
          <p className="text-[#8D6E63] text-xs mt-1">تتبع كافة المصاريف الجارية بدمشق لخصمها تلقائياً وحساب صافي أرباح الديوان الحقيقي</p>
        </div>
        <div>
          <button 
            id="btn-add-expense"
            onClick={() => {
              setFormTitle('');
              setFormAmount(10000);
              setFormCategory('operational');
              setFormNotes('');
              setShowAddModal(true);
            }}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center gap-2 text-xs transition cursor-pointer border border-red-700 shadow-sm"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            قيد مصروف جديد
          </button>
        </div>
      </div>

      {/* Expense categories tabs filters */}
      <div className="bg-white border border-[#E0D7D0] p-4.5 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between items-center shadow-sm">
        
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute right-3.5 top-3 w-4 h-4 text-[#8D6E63]" />
          <input 
            type="text"
            placeholder="ابحث بوصف المصروف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-4 pr-10 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none focus:border-[#D4AF37]"
          />
        </div>

        {/* Filters and options */}
        <div className="flex flex-wrap gap-1.5 items-center justify-start sm:justify-end">
          {['الكل', 'raw_materials', 'salaries', 'rent', 'decor', 'operational', 'other'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-[11px] rounded-lg font-medium border transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#4E342E] border-[#4E342E] text-white font-bold"
                  : "bg-[#FDFBF7] border-[#E0D7D0] text-[#5D4037] hover:bg-[#E0D7D0]"
              }`}
            >
              {cat === 'الكل' ? 'الكل' : cat === 'raw_materials' ? 'شراء مواد' : cat === 'salaries' ? 'معاشات' : cat === 'rent' ? 'إيجار' : cat === 'decor' ? 'ديكورات' : cat === 'operational' ? 'تشغيلي' : 'نثري'}
            </button>
          ))}
        </div>

      </div>

      {/* Expenses timeline listing */}
      <div className="bg-white border border-[#E0D7D0] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-[#FDFBF7] border-b border-[#E0D7D0] text-[#5D4037] font-bold">
                <th className="p-4">وصف وقيد المصروف</th>
                <th className="p-4">الفئة الموزعة</th>
                <th className="p-4">تاريخ الصرف واليوم</th>
                <th className="p-4">المبلغ المسدد ل.س</th>
                <th className="p-4 text-left">عملية الحذف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0D7D0] text-[#4E342E]">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-[#8D6E63] italic">
                    لم تقم بتسجيل أي مصاريف تشغيلية في هذه الفئة.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => {
                  return (
                    <tr key={exp.id} className="hover:bg-[#FDFBF7] transition text-xs">
                      <td className="p-4">
                        <div className="flex flex-col">
                          <strong className="text-[#4E342E] font-semibold text-sm">{exp.title}</strong>
                          {exp.notes && <span className="text-[10px] text-[#8D6E63] mt-1">{exp.notes}</span>}
                        </div>
                      </td>

                      <td className="p-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-lg border text-[10px] ${getCategoryColor(exp.category)}`}>
                          {getCategoryLabel(exp.category)}
                        </span>
                      </td>

                      <td className="p-4 text-[#5D4037] font-mono">
                        {new Date(exp.date).toLocaleDateString('ar-SY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </td>

                      <td className="p-4 font-mono font-black text-red-600 text-sm">
                        {exp.amount.toLocaleString()} <span className="text-[10px] text-[#4E342E] font-normal">ل.س</span>
                      </td>

                      <td className="p-4 text-left">
                        <button 
                          onClick={() => {
                            if (confirm(`هل أنت متأكد من حذف قيد الصرف "${exp.title}"؟ سيعاد احتساب الأرباح مجدداً.`)) {
                              onDeleteExpense(exp.id);
                            }
                          }}
                          className="p-1 px-2.2 bg-red-50 hover:bg-red-150 border border-red-200 text-red-700 rounded-lg transition cursor-pointer"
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
      </div>

      {/* Add Expense Popup */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
          <div className="bg-white border border-[#E0D7D0] rounded-3xl p-6.5 max-w-md w-full space-y-4 shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
              <h3 className="text-base font-bold text-[#4E342E] flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-red-500" />
                قيد مصروف مالي تشغيلي جديد
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-[#8D6E63] hover:text-[#4E342E] font-mono text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#5D4037] block">عنوان أو سبب القيد</label>
                <input 
                  type="text"
                  required
                  placeholder="مثال: فاتورة المياه والغاز للمطبخ"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-[#4E342E] placeholder-[#8D6E63] outline-none"
                />
              </div>

              {/* Category and monetary amount */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">فئة المصروف</label>
                  <select 
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#E0D7D0] text-xs text-[#4E342E] h-10 outline-none rounded-xl"
                  >
                    <option value="raw_materials">شراء مواد خام وتعبئة</option>
                    <option value="salaries">رواتب وتعاويض صناعية</option>
                    <option value="rent">إيجارات وهياكل صالة</option>
                    <option value="decor">زينة وتنسيقات الورد الطبيعي</option>
                    <option value="operational">صيانة تشغيلية ومحروقات</option>
                    <option value="other">نثريات متنوعة طارئة</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">القيمة المسددة (ل.س)</label>
                  <input 
                    type="number"
                    min="1"
                    required
                    value={formAmount}
                    onChange={(e) => setFormAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-[#4E342E] font-mono h-10 outline-none"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#5D4037] block">تفاصيل أو ملاحظات إضافية</label>
                <textarea 
                  rows={2}
                  placeholder="رقم الوصل، تفاصيل عن أجور زينة الوفاة والمواسم..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] text-[#4E342E] placeholder-[#8D6E63] rounded-xl outline-none resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4.5 py-2 bg-transparent border border-[#E0D7D0] text-[#8D6E63] hover:text-[#4E342E] rounded-xl cursor-pointer"
                >
                  إلغاء التغييرات
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  حفظ قيد المصروف
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
