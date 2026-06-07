/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Settings, 
  TrendingUp, 
  Package, 
  RefreshCcw, 
  CheckCircle, 
  ShieldAlert, 
  Edit3, 
  Truck,
  Sparkles,
  Download
} from 'lucide-react';
import { RawMaterial } from '../types';

interface ManufacturingProps {
  rawMaterials: RawMaterial[];
  onAddRawMaterial: (mat: Omit<RawMaterial, 'id'>) => void;
  onUpdateRawMaterial: (id: string, updated: Partial<RawMaterial>) => void;
  onDeleteRawMaterial: (id: string) => void;
}

export default function Manufacturing({ 
  rawMaterials, 
  onAddRawMaterial, 
  onUpdateRawMaterial, 
  onDeleteRawMaterial 
}: ManufacturingProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(null);

  // Form input variables
  const [formName, setFormName] = useState('');
  const [formUnit, setFormUnit] = useState('غرام');
  const [formPackWeight, setFormPackWeight] = useState(1000);
  const [formPackCost, setFormPackCost] = useState(50000);
  const [formSupplier, setFormSupplier] = useState('');
  const [formStock, setFormStock] = useState(10000);
  const [formMinAlert, setFormMinAlert] = useState(1000);

  // Filter materials
  const filteredMaterials = rawMaterials.filter(mat => {
    return mat.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           (mat.supplier && mat.supplier.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  const openAddModal = () => {
    setEditingMaterial(null);
    setFormName('');
    setFormUnit('غرام');
    setFormPackWeight(1000);
    setFormPackCost(50000);
    setFormSupplier('');
    setFormStock(10000);
    setFormMinAlert(1000);
    setShowAddModal(true);
  };

  const openEditModal = (mat: RawMaterial) => {
    setEditingMaterial(mat);
    setFormName(mat.name);
    setFormUnit(mat.unit);
    setFormPackWeight(mat.packWeight);
    setFormPackCost(mat.packCost);
    setFormSupplier(mat.supplier || '');
    setFormStock(mat.stock);
    setFormMinAlert(mat.minStockAlert || 1000);
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    // Calculate cost per unit (e.g. price / grams)
    const costPerU = formPackWeight > 0 ? Number((formPackCost / formPackWeight).toFixed(2)) : 0;

    const dataPayload = {
      name: formName,
      unit: formUnit,
      packWeight: Number(formPackWeight),
      packCost: Number(formPackCost),
      costPerUnit: costPerU,
      supplier: formSupplier || undefined,
      stock: Number(formStock),
      minStockAlert: Number(formMinAlert)
    };

    if (editingMaterial) {
      onUpdateRawMaterial(editingMaterial.id, dataPayload);
    } else {
      onAddRawMaterial(dataPayload);
    }

    setShowAddModal(false);
  };

  // Quick Restock Functionality
  const handleQuickRestock = (id: string, currentStock: number, unit: string) => {
    const amt = prompt(`أدخل الكمية التي ترغب بإضافتها للمستودع (${unit}):`, '1000');
    if (amt !== null) {
      const added = Number(amt);
      if (!isNaN(added) && added > 0) {
        onUpdateRawMaterial(id, { stock: currentStock + added });
      }
    }
  };

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      
      {/* Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#4E342E]">إدارة مخزون المواد الخام والتعبئة</h1>
          <p className="text-[#8D6E63] text-xs mt-1">
            جرد الشوكولاتة الخام، الكريمة، المكسرات والعلب الكرتونية وحساب الكلفة الدقيقة لغرام المكونات
          </p>
        </div>
        <div>
          <button 
            id="btn-add-raw"
            onClick={openAddModal}
            className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white font-bold rounded-xl flex items-center gap-2 text-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white stroke-[3]" />
            شراء / إدخال مادة خام جديدة
          </button>
        </div>
      </div>

      {/* Highlights metrics cards of Materials */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        <div className="bg-white border border-[#E0D7D0] p-4 rounded-xl flex items-center gap-3 shadow-sm">
          <div className="p-2.5 bg-[#D4AF37]/10 text-[#D4AF37] rounded-lg">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[#8D6E63] text-xs block">عدد المواد المسجلة</span>
            <strong className="text-[#4E342E] text-base font-black">{rawMaterials.length} مواد أساسية</strong>
          </div>
        </div>

        <div className="bg-white border border-[#E0D7D0] p-4 rounded-xl flex items-center gap-3 shadow-sm">
          <div className="p-2.5 bg-red-50 text-red-700 rounded-lg">
            <ShieldAlert className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[#8D6E63] text-xs block">مواد تحت العجز</span>
            <strong className="text-red-700 text-base font-black">
              {rawMaterials.filter(m => m.stock <= (m.minStockAlert || 500)).length} مواد بحاجة للشراء
            </strong>
          </div>
        </div>

        <div className="bg-white border border-[#E0D7D0] p-4 rounded-xl flex items-center gap-3 shadow-sm">
          <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-lg">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[#8D6E63] text-xs block">الموردين المعتمدين بدمشق وحلب</span>
            <strong className="text-emerald-700 text-base font-black">
              {Array.from(new Set(rawMaterials.map(m => m.supplier).filter(Boolean))).length} شركات ومستودعات
            </strong>
          </div>
        </div>

      </div>

      {/* Filter and Search */}
      <div className="bg-white border border-[#E0D7D0] p-4 rounded-2xl shadow-sm">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute right-3.5 top-3 w-4 h-4 text-[#8D6E63]" />
          <input 
            type="text"
            placeholder="ابحث باسم المادة الخام أو اسم المورد..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-4 pr-10 py-2 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none transition"
          />
        </div>
      </div>

      {/* Raw Materials Table */}
      <div className="bg-white border border-[#E0D7D0] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F5F0] border-b border-[#E0D7D0] text-[#4E342E] font-bold">
                <th className="p-4">اسم المادة الخام</th>
                <th className="p-4">تفاصيل العبوة المشتراة</th>
                <th className="p-4">تكلفة الوحدة (غرام/حبة)</th>
                <th className="p-4">المخزن الحالي</th>
                <th className="p-4">المورد المستلم</th>
                <th className="p-4 text-left">العمليات والمخزن</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0D7D0]/60 text-[#4E342E]">
              {filteredMaterials.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-8 text-[#8D6E63]">
                    لا توجد مواد مطابقة للبحث الحالي.
                  </td>
                </tr>
              ) : (
                filteredMaterials.map((mat) => {
                  const isLow = mat.stock <= (mat.minStockAlert || 500);
                  
                  return (
                    <tr key={mat.id} className="hover:bg-[#FDFBF7] transition">
                      <td className="p-4">
                        <div className="flex flex-col">
                          <strong className="text-[#4E342E] font-semibold text-sm">{mat.name}</strong>
                          <span className="text-[10px] text-[#8D6E63] mt-0.5">رمز م المادة: {mat.id}</span>
                        </div>
                      </td>
                      
                      <td className="p-4 font-mono">
                        <div className="flex flex-col">
                          <span className="font-semibold text-[#4E342E]">{mat.packWeight.toLocaleString()} {mat.unit === 'غرام' ? 'غ' : mat.unit}</span>
                          <span className="text-[#8D6E63] text-[10px]">بـ {mat.packCost.toLocaleString()} ل.س</span>
                        </div>
                      </td>

                      <td className="p-4 font-mono">
                        <div className="font-semibold text-[#D4AF37]">
                          {mat.costPerUnit.toLocaleString()} <span className="text-[10px] text-[#4E342E] font-normal">ل.س لكل {mat.unit === 'غرام' ? 'غرام' : 'حبة'}</span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-1.5 font-mono">
                          <span className={`w-2 h-2 rounded-full ${isLow ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                          <span className={`font-bold ${isLow ? 'text-red-600' : 'text-emerald-700'}`}>
                            {mat.stock.toLocaleString()} {mat.unit === 'غرام' ? 'غ' : mat.unit}
                          </span>
                          {isLow && (
                            <span className="text-[9px] bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.2 rounded font-sans">ناقص</span>
                          )}
                        </div>
                      </td>

                      <td className="p-4 text-[#4E342E]">
                        {mat.supplier ? (
                          <span className="inline-flex items-center gap-1">
                            <Truck className="w-3 h-3 text-[#8D6E63]" />
                            {mat.supplier}
                          </span>
                        ) : (
                          <span className="text-[#8D6E63] italic">غير محدد</span>
                        )}
                      </td>

                      <td className="p-4 text-left">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Add stock */}
                          <button 
                            onClick={() => handleQuickRestock(mat.id, mat.stock, mat.unit)}
                            className="bg-[#4E342E] hover:bg-[#5D4037] text-white px-3 py-1.5 rounded-lg transition font-bold cursor-pointer"
                          >
                            + توريد
                          </button>
                          
                          {/* Edit Material modal */}
                          <button 
                            onClick={() => openEditModal(mat)}
                            className="p-1 px-2.2 bg-[#F5F5F0] border border-[#E0D7D0] hover:bg-[#E0D7D0] text-[#4E342E] rounded-lg transition cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button 
                            onClick={() => {
                              if (confirm(`هل أنت متأكد من حذف المادة الشاملة "${mat.name}"؟ سيتأثر تكوين الوصفات المرتبطة بها.`)) {
                                onDeleteRawMaterial(mat.id);
                              }
                            }}
                            className="p-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-lg transition cursor-pointer"
                          >
                            ✕
                          </button>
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

      {/* Add / Edit Material Popup */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
          <div className="bg-white border border-[#E0D7D0] rounded-3xl p-6.5 max-w-md w-full space-y-4 text-[#4E342E] shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
              <h3 className="text-base font-bold text-[#4E342E] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                {editingMaterial ? `تعديل المادة: ${editingMaterial.name}` : "إضافة وتصنيف مادة خام جديدة"}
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
                <label className="text-xs font-semibold text-[#5D4037] block">اسم المادة الأساسي</label>
                <input 
                  type="text"
                  required
                  placeholder="مثال: لوز مفروم محمص"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none"
                />
              </div>

              {/* Unit specifier and packaging quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">وحدة القياس للمستودع</label>
                  <select 
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] h-10 outline-none"
                  >
                    <option value="غرام">غرام (g)</option>
                    <option value="كيلوغرام">كيلوغرام (kg)</option>
                    <option value="حبة">حبة فردية (unit)</option>
                    <option value="علبة">علبة كرتونية (box)</option>
                    <option value="ورقة">ورقة (sheet)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">وزن/كمية العبوة الكلية</label>
                  <input 
                    type="number"
                    min="1"
                    required
                    value={formPackWeight}
                    onChange={(e) => setFormPackWeight(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] font-mono h-10 outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              {/* Total Pack Cost and stock */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">سعر مغلف الشراء (ل.س)</label>
                  <input 
                    type="number"
                    min="1"
                    required
                    value={formPackCost}
                    onChange={(e) => setFormPackCost(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-xs text-mono text-[#4E342E] h-10"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">المخزون المتوفر الآن بالمخزن</label>
                  <input 
                    type="number"
                    min="0"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-xs text-mono text-[#4E342E] h-10"
                  />
                </div>
              </div>

              {/* Supplier and Min alarm */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">اسم المورد المعتمد</label>
                  <input 
                    type="text"
                    placeholder="مثل: محامص الشام"
                    value={formSupplier}
                    onChange={(e) => setFormSupplier(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-xs text-[#4E342E] h-10"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">تنبيه النقص (أقل من)</label>
                  <input 
                    type="number"
                    value={formMinAlert}
                    onChange={(e) => setFormMinAlert(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-xs font-mono text-[#4E342E] h-10"
                  />
                </div>
              </div>

              {/* Live Cost calculation label inside popup */}
              {formPackWeight > 0 && formPackCost > 0 && (
                <div className="p-3 bg-[#F5F5F0] border border-[#E0D7D0] text-xs rounded-xl flex items-center justify-between">
                  <span className="text-[#8D6E63]">سعر التكلفة لكل جم (غرام/حبة) محسوباً:</span>
                  <strong className="text-[#D4AF37] font-mono font-bold">
                    {(formPackCost / formPackWeight).toFixed(2)} ل.س
                  </strong>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4.5 py-2 bg-transparent border border-[#E0D7D0] text-[#8D6E63] hover:text-[#4E342E] rounded-xl text-xs cursor-pointer"
                >
                  إلغاء التغييرات
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white font-bold rounded-xl text-xs cursor-pointer"
                >
                  {editingMaterial ? "تعديل وحفظ" : "إدراج المادة الآن"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
