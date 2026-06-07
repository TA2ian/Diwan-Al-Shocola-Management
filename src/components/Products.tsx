/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Archive, 
  Trash2, 
  FileSpreadsheet, 
  CheckCircle, 
  BadgeAlert, 
  DollarSign, 
  Sparkles, 
  Hammer,
  Eye,
  ArchiveRestore
} from 'lucide-react';
import { Product, RawMaterial } from '../types';

interface ProductsProps {
  products: Product[];
  rawMaterials: RawMaterial[];
  onAddProduct: (prod: Omit<Product, 'id'>) => void;
  onUpdateProduct: (id: string, updated: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onNavigate: (view: string) => void;
}

export default function Products({ 
  products, 
  rawMaterials, 
  onAddProduct, 
  onUpdateProduct, 
  onDeleteProduct,
  onNavigate
}: ProductsProps) {
  // Navigation & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [showArchived, setShowArchived] = useState(false);
  
  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Form input states
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('شوكولا حليب');
  const [formWeight, setFormWeight] = useState(12);
  const [formWeightUnit, setFormWeightUnit] = useState<'g' | 'kg' | 'piece'>('g');
  const [formManufactureCost, setFormManufactureCost] = useState(1000);
  const [formSalePrice, setFormSalePrice] = useState(1800);
  const [formStock, setFormStock] = useState(100);
  const [formIsRecipe, setFormIsRecipe] = useState(false);
  const [formIngredients, setFormIngredients] = useState<{ rawMaterialId: string, quantity: number }[]>([]);

  // Unique Categories list from products
  const categories = ['الكل', ...Array.from(new Set(products.map(p => p.category)))];

  // Map raw materials to view recipes
  const getIngredientName = (id: string) => {
    return rawMaterials.find(m => m.id === id)?.name || 'مادة مجهولة';
  };

  // Profit health indicators badge
  const getProfitBadge = (ratio: number) => {
    if (ratio >= 2.0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
          ممتاز • {ratio.toFixed(2)}x
        </span>
      );
    } else if (ratio >= 1.5) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full">
          جيد جداً • {ratio.toFixed(2)}x
        </span>
      );
    } else if (ratio > 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold text-red-400 bg-red-400/15 border border-red-400/20 rounded-full">
          منخفض • {ratio.toFixed(2)}x
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold text-slate-400 bg-slate-500/10 border border-slate-500/20 rounded-full">
        بانتظار الوصفة
      </span>
    );
  };

  // Handle open modal for new product
  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('شوكولا حليب');
    setFormWeight(12);
    setFormWeightUnit('g');
    setFormManufactureCost(1000);
    setFormSalePrice(2000);
    setFormStock(50);
    setFormIsRecipe(false);
    setFormIngredients([]);
    setShowAddModal(true);
  };

  // Handle edit product config
  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setFormName(prod.name);
    setFormCategory(prod.category);
    setFormWeight(prod.weight);
    setFormWeightUnit(prod.weightUnit);
    setFormManufactureCost(prod.manufactureCost);
    setFormSalePrice(prod.salePrice);
    setFormStock(prod.stock);
    setFormIsRecipe(prod.isRecipeBased);
    setFormIngredients(prod.ingredients || []);
    setShowAddModal(true);
  };

  // Add Custom raw ingredient line inside recipe constructor
  const addRecipeLine = () => {
    if (rawMaterials.length === 0) return;
    setFormIngredients([...formIngredients, { rawMaterialId: rawMaterials[0].id, quantity: 2 }]);
  };

  // Remove ingredient line
  const removeRecipeLine = (index: number) => {
    setFormIngredients(formIngredients.filter((_, i) => i !== index));
  };

  // Update ingredient line properties
  const updateRecipeLine = (index: number, field: 'rawMaterialId' | 'quantity', value: any) => {
    const updated = [...formIngredients];
    if (field === 'quantity') {
      updated[index].quantity = Number(value);
    } else {
      updated[index].rawMaterialId = String(value);
    }
    
    // Automatically recalculate construction cost if it's recipe based!
    if (formIsRecipe) {
      let costSum = 0;
      updated.forEach(item => {
        const mat = rawMaterials.find(m => m.id === item.rawMaterialId);
        if (mat) {
          costSum += mat.costPerUnit * item.quantity;
        }
      });
      setFormManufactureCost(Math.round(costSum));
    }
    
    setFormIngredients(updated);
  };

  // Live Cost Estimator for constructor when toggled to recipe
  const handleToggleIsRecipe = (checked: boolean) => {
    setFormIsRecipe(checked);
    if (checked && formIngredients.length === 0 && rawMaterials.length > 0) {
      // populate standard default: 10g Chocolate হাজার
      const defaultState = [{ rawMaterialId: rawMaterials[0].id, quantity: 10 }];
      setFormIngredients(defaultState);
      const mat = rawMaterials.find(m => m.id === rawMaterials[0].id);
      if (mat) setFormManufactureCost(Math.round(mat.costPerUnit * 10));
    }
  };

  // Submit Product Add/Edit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    // Calculate profit ratio (markup factor)
    const ratio = formManufactureCost > 0 ? Number((formSalePrice / formManufactureCost).toFixed(2)) : 0;

    const dataPayload = {
      name: formName,
      category: formCategory,
      weight: Number(formWeight),
      weightUnit: formWeightUnit,
      manufactureCost: Number(formManufactureCost),
      salePrice: Number(formSalePrice),
      profitRatio: ratio,
      stock: Number(formStock),
      isRecipeBased: formIsRecipe,
      ingredients: formIngredients,
      isArchived: editingProduct ? editingProduct.isArchived : false
    };

    if (editingProduct) {
      onUpdateProduct(editingProduct.id, dataPayload);
    } else {
      onAddProduct(dataPayload);
    }

    setShowAddModal(false);
  };

  // Filters application
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'الكل' || p.category === selectedCategory;
    const matchesArchivedStatus = p.isArchived === showArchived;
    return matchesSearch && matchesCategory && matchesArchivedStatus;
  });

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      
      {/* Header section with Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#4E342E]">كتالوج وإدارة مخزون منتجات الشوكولا</h1>
          <p className="text-[#8D6E63] text-xs mt-1">تتبع تكاليف التصنيع التفصيلية، تحديث كميات العرض وتصميم الأسعار المربحة</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowArchived(!showArchived)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              showArchived 
                ? "bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#D4AF37]"
                : "bg-[#F5F5F0] border-[#E0D7D0] text-[#4E342E] hover:bg-[#E0D7D0]/55"
            }`}
          >
            <Archive className="w-4 h-4" />
            {showArchived ? "عرض المنتجات النشطة" : "إرشيف المنتجات الطلبات"}
          </button>
          
          <button 
            id="btn-add-product"
            onClick={openAddModal}
            className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white font-bold rounded-xl flex items-center gap-2 text-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white stroke-[3]" />
            إضافة منتج جديد
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#E0D7D0] p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        
        {/* Search input */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute right-3.5 top-3 w-4 h-4 text-[#8D6E63]" />
          <input 
            type="text"
            placeholder="ابحث باسم المنتج أو الفئة..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-4 pr-10 py-2 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] transition outline-none"
          />
        </div>

        {/* Categories Pills */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto justify-start md:justify-end">
          <span className="text-[#8D6E63] text-xs ml-1.5 flex items-center gap-1 font-semibold shrink-0">
            <Filter className="w-3.5 h-3.5" /> Фلترة:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium border transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#D4AF37] border-[#D4AF37] text-white font-bold"
                  : "bg-[#F5F5F0] border-[#E0D7D0] text-[#4E342E] hover:bg-[#E0D7D0]/30"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* Grid of Products Card layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-[#E0D7D0] p-12 text-center rounded-2xl">
            <BadgeAlert className="w-8 h-8 text-[#8D6E63] mx-auto mb-2" />
            <h4 className="font-bold text-[#4E342E] text-sm">لم يتم العثور على أي منتج</h4>
            <p className="text-[#8D6E63] text-xs mt-1">جرب مطابقة المصطلحات أو قم بإضافة شوكولا جديدة لأسطول عروضك</p>
          </div>
        ) : (
          filteredProducts.map((p) => {
            return (
              <div 
                key={p.id}
                className="bg-white border border-[#E0D7D0] hover:border-[#D4AF37]/50 transition p-5 rounded-2xl flex flex-col justify-between shadow-sm relative group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2.5 mb-3">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/20 px-2 py-0.5 rounded">
                      {p.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      p.stock > 15 
                        ? "text-emerald-700 bg-emerald-50" 
                        : p.stock > 0 
                          ? "text-amber-700 bg-amber-50 animate-pulse" 
                          : "text-red-700 bg-red-50"
                    }`}>
                      {p.stock > 0 ? `المخزون: ${p.stock} قطعة` : "نفاد المخزون"}
                    </span>
                  </div>

                  <h3 className="font-bold text-[#4E342E] text-base leading-tight mb-2">{p.name}</h3>
                  
                  {/* Weight specifications and cost properties */}
                  <div className="bg-[#F5F5F0] rounded-xl p-3 border border-[#E0D7D0]/60 space-y-2 mb-4 text-xs">
                    <div className="flex justify-between items-center text-[#8D6E63]">
                      <span>الوزن المحدد:</span>
                      <strong className="text-[#4E342E] font-mono">{p.weight} {p.weightUnit === 'g' ? 'غرام' : p.weightUnit === 'kg' ? 'كغ' : 'حبة'}</strong>
                    </div>
                    
                    <div className="flex justify-between items-center text-[#8D6E63] border-t border-[#E0D7D0] pt-2">
                      <span>كلفة مواد التصنيع:</span>
                      <strong className="text-[#4E342E] font-semibold flex items-center font-mono">{p.manufactureCost.toLocaleString()} ل.س</strong>
                    </div>

                    <div className="flex justify-between items-center text-[#8D6E63] border-t border-[#E0D7D0] pt-2">
                      <span>نسبة الربح الهامشي:</span>
                      {getProfitBadge(p.profitRatio)}
                    </div>
                  </div>

                  {/* Recipe contents if based on active materials */}
                  {p.isRecipeBased && p.ingredients && p.ingredients.length > 0 && (
                    <div className="mb-4">
                      <span className="text-[#5D4037] text-[10px] font-bold block mb-1">المكونات وتوزيع الوزن:</span>
                      <div className="flex flex-wrap gap-1">
                        {p.ingredients.map((ing, i) => (
                          <span key={i} className="text-[10px] bg-[#4E342E]/10 text-[#4E342E] border border-[#E0D7D0] px-2 py-0.5 rounded">
                            {getIngredientName(ing.rawMaterialId)}: {ing.quantity} غ
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {!p.isRecipeBased && (
                    <div className="mb-4 flex items-center gap-1.5 text-[10px] text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-100 w-fit">
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>سعر كلفة ثابت (مدخل يدوياً)</span>
                    </div>
                  )}
                </div>

                {/* Sell price and actions row */}
                <div className="border-t border-[#E0D7D0] pt-4 flex items-center justify-between">
                  <div>
                    <span className="text-[#8D6E63] text-[10px] block">سعر مبيع القطعة</span>
                    <span className="text-xl font-black text-[#D4AF37] font-mono">
                      {p.salePrice.toLocaleString()} <span className="text-xs text-[#4E342E] font-normal">ل.س</span>
                    </span>
                  </div>

                  <div className="flex gap-1.5">
                    {/* Fast stock addition click (static customizable stock) */}
                    <button 
                      onClick={() => {
                        const amt = prompt('أدخل الكمية الجديدة للمستودع:', String(p.stock));
                        if (amt !== null) {
                          const n = Number(amt);
                          if (!isNaN(n)) onUpdateProduct(p.id, { stock: n });
                        }
                      }}
                      title="تعديل المخزون المباشر"
                      className="p-1 px-2.5 bg-[#4E342E] hover:bg-[#5D4037] text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      + جرد
                    </button>

                    <button 
                      onClick={() => openEditModal(p)}
                      className="p-2 bg-[#F5F5F0] hover:bg-[#E0D7D0] border border-[#E0D7D0] text-[#4E342E] rounded-lg transition cursor-pointer"
                      title="تعديل خصائص المنتج"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button 
                      onClick={() => onUpdateProduct(p.id, { isArchived: !p.isArchived })}
                      className="p-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-lg transition cursor-pointer"
                      title={p.isArchived ? "إلغاء الأرشفة" : "أرشفة وتجميد المنتج"}
                    >
                      {p.isArchived ? <ArchiveRestore className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Product construct dialog */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
          <div className="bg-white border border-[#E0D7D0] rounded-3xl p-6.5 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl text-[#4E342E]">
            
            <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
              <h3 className="text-lg font-bold text-[#4E342E] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                {editingProduct ? `تعديل شوكولا: ${editingProduct.name}` : "تصميم وإضافة منتج شوكولاتة فاخر خارق"}
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-[#8D6E63] hover:text-[#4E342E] transition font-mono text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#5D4037] block">اسم المنتج النهائي</label>
                <input 
                  type="text"
                  required
                  placeholder="مثال: شوكولا ديلوكس داك بالبيستاشيو"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] placeholder-[#8D6E63] outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Group Category and stock */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">الفئة (التصنيف)</label>
                  <select 
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] h-10 outline-none"
                  >
                    <option value="شوكولا حليب">شوكولا حليب</option>
                    <option value="شوكولا داكنة">شوكولا داكنة</option>
                    <option value="شوكولا بيضاء">شوكولا بيضاء</option>
                    <option value="بونبون">بونبون</option>
                    <option value="علب مشكلة">علب مشكلة</option>
                    <option value="حلويات شرقية">حلويات شرقية</option>
                    <option value="هدايا ومواسم">هدايا ومواسم</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">المخزون الافتراضي المتاح</label>
                  <input 
                    type="number"
                    min="0"
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl text-xs text-[#4E342E] h-10 font-mono"
                  />
                </div>
              </div>

              {/* Weight settings */}
              <div className="grid grid-cols-2 gap-4 bg-[#F5F5F0] p-3 rounded-xl border border-[#E0D7D0]">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">الوزن / الكمية القياسية</label>
                  <input 
                    type="number"
                    min="1"
                    value={formWeight}
                    onChange={(e) => setFormWeight(Number(e.target.value))}
                    className="w-full px-3.5 py-1.5 bg-[#FDFBF7] border border-[#E0D7D0] rounded-lg text-xs text-[#4E342E] font-mono outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">وحدة القياس</label>
                  <select 
                    value={formWeightUnit}
                    onChange={(e) => setFormWeightUnit(e.target.value as any)}
                    className="w-full px-2 py-2 bg-[#FDFBF7] border border-[#E0D7D0] rounded-lg text-xs text-[#4E342E] outline-none"
                  >
                    <option value="g">غرام (g)</option>
                    <option value="kg">كيلوغرام (kg)</option>
                    <option value="piece">قطعة كاملة (piece)</option>
                  </select>
                </div>
              </div>

              {/* Toggler: Recipe Based or Fixed */}
              <div className="flex items-center justify-between p-3.5 bg-[#F5F5F0] border border-[#E0D7D0] rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-[#4E342E]">حساب التكلفة معتمد على وصفة مواد خام؟</h4>
                  <p className="text-[10px] text-[#8D6E63] mt-0.5">سيتم احتساب كلفة المنتج الكلية فوراً من أسعار ومقادير مكونات المخزن.</p>
                </div>
                <input 
                  type="checkbox"
                  checked={formIsRecipe}
                  onChange={(e) => handleToggleIsRecipe(e.target.checked)}
                  className="w-4 h-4 text-[#D4AF37]"
                />
              </div>

              {/* If Recipe based logic is on */}
              {formIsRecipe && (
                <div className="space-y-2 border border-[#E0D7D0] p-3.5 rounded-xl bg-[#FDFBF7]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#4E342E] flex items-center gap-1">
                      <Hammer className="w-3.5 h-3.5 text-[#D4AF37]" />
                      تعديل محتويات الوصفة (المواد والوزن بالغرام)
                    </span>
                    <button 
                      type="button"
                      onClick={addRecipeLine}
                      className="text-[10px] bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white font-black px-2.5 py-1 rounded cursor-pointer"
                    >
                      + أضف مادة للخلطة
                    </button>
                  </div>

                  {formIngredients.length === 0 ? (
                    <div className="text-center py-4 text-xs text-[#8D6E63]">
                      لم يتم إدراج مواد كيميائية أو خام. اضغط لإضافة مادة الشوكولا أو المكسرات.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {formIngredients.map((item, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <select 
                            value={item.rawMaterialId}
                            onChange={(e) => updateRecipeLine(index, 'rawMaterialId', e.target.value)}
                            className="bg-[#FDFBF7] text-[#4E342E] rounded p-1 text-[11px] border border-[#E0D7D0] flex-1"
                          >
                            {rawMaterials.map(mat => (
                              <option key={mat.id} value={mat.id}>{mat.name} ({mat.costPerUnit} ل.س/غ)</option>
                            ))}
                          </select>
                          
                          <div className="flex h-8 items-center gap-1 bg-[#FDFBF7] px-1 border border-[#E0D7D0] rounded">
                            <input 
                              type="number"
                              min="0.1"
                              step="any"
                              value={item.quantity}
                              onChange={(e) => updateRecipeLine(index, 'quantity', e.target.value)}
                              className="w-12 bg-transparent text-[#4E342E] text-center text-xs font-mono outline-none"
                            />
                            <span className="text-[10px] text-[#8D6E63]">غرام</span>
                          </div>

                          <button 
                            type="button" 
                            onClick={() => removeRecipeLine(index)}
                            className="text-red-600 hover:text-red-700 font-mono text-sm px-1.5 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Cost and Sale Prices */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">كلفة القطعة الإجمالية (ل.س)</label>
                  <input 
                    type="number"
                    min="1"
                    disabled={formIsRecipe} // locked if computed dynamically to guarantee calculations are truthful!
                    value={formManufactureCost}
                    onChange={(e) => setFormManufactureCost(Number(e.target.value))}
                    className={`w-full px-3.5 py-2 rounded-xl text-xs text-[#4E342E] font-mono h-10 ${
                      formIsRecipe ? "bg-[#F5F5F0] border border-[#E0D7D0] text-[#8D6E63] cursor-not-allowed" : "bg-[#FDFBF7] border border-[#E0D7D0]"
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5D4037] block">سعر المستهلك المعتمد (ل.س)</label>
                  <input 
                    type="number"
                    min="1"
                    value={formSalePrice}
                    onChange={(e) => setFormSalePrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-xs text-[#4E342E] font-mono h-10"
                  />
                </div>
              </div>

              {/* Profit preview badge indicator on the fly */}
              {formManufactureCost > 0 && formSalePrice > 0 && (
                <div className="p-3 bg-[#F5F5F0] border border-dashed border-[#E0D7D0] rounded-xl flex items-center justify-between text-xs">
                  <span className="text-[#8D6E63]">عامل الربح الهامشي المتوقع للمقترح:</span>
                  <div className="flex items-center gap-2">
                    <strong className="text-[#4E342E] font-mono">{(formSalePrice / formManufactureCost).toFixed(2)}x الكلفة</strong>
                    <span>({(((formSalePrice - formManufactureCost) / formSalePrice) * 100).toFixed(0)}% هامش)</span>
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-2.5 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4.5 py-2.5 bg-transparent border border-[#E0D7D0] text-[#8D6E63] hover:text-[#4E342E] rounded-xl text-xs cursor-pointer"
                >
                  إلغاء التغييرات
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  {editingProduct ? "تحديث التغييرات" : "حفظ وإدراج المنتج"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
