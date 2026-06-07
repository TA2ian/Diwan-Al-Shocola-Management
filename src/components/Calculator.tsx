/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calculator as CalcIcon, 
  Plus, 
  Trash2, 
  ChevronRight, 
  Sparkles, 
  Percent, 
  Coins, 
  ArrowLeft,
  DollarSign
} from 'lucide-react';
import { RawMaterial } from '../types';

interface CalculatorProps {
  rawMaterials: RawMaterial[];
  exchangeRate: number;
  onNavigate: (view: string) => void;
}

interface SandboxItem {
  rawMaterialId: string;
  quantity: number;
}

export default function Calculator({ rawMaterials, exchangeRate, onNavigate }: CalculatorProps) {
  
  const [sandboxItems, setSandboxItems] = useState<SandboxItem[]>([
    { rawMaterialId: rawMaterials[0]?.id || '', quantity: 10 },
    { rawMaterialId: rawMaterials[4]?.id || '', quantity: 2 } // defaultValue هزار + لوتس
  ]);

  const [markupMultiplier, setMarkupMultiplier] = useState<number>(2.0); // Default markup x2
  const [targetFixedPrice, setTargetFixedPrice] = useState<number>(0);
  const [useFixedPrice, setUseFixedPrice] = useState<boolean>(false);

  // Add a row to sandbox
  const addRow = () => {
    if (rawMaterials.length === 0) return;
    setSandboxItems([...sandboxItems, { rawMaterialId: rawMaterials[0].id, quantity: 2 }]);
  };

  // Remove row
  const removeRow = (index: number) => {
    setSandboxItems(sandboxItems.filter((_, i) => i !== index));
  };

  // Update row
  const updateRow = (index: number, field: 'rawMaterialId' | 'quantity', value: any) => {
    const updated = [...sandboxItems];
    if (field === 'quantity') {
      updated[index].quantity = Number(value);
    } else {
      updated[index].rawMaterialId = String(value);
    }
    setSandboxItems(updated);
  };

  // Calculations
  const calculatedCost = sandboxItems.reduce((sum, item) => {
    const mat = rawMaterials.find(m => m.id === item.rawMaterialId);
    if (mat) {
      return sum + (mat.costPerUnit * item.quantity);
    }
    return sum;
  }, 0);

  const roundedCost = Math.round(calculatedCost);

  // Suggested price based on multiplier factor
  const suggestedSalePrice = Math.round(roundedCost * markupMultiplier);

  // If manual sale price is provided
  const finalPrice = useFixedPrice ? targetFixedPrice : suggestedSalePrice;
  const calculatedProfitRatio = roundedCost > 0 ? Number((finalPrice / roundedCost).toFixed(2)) : 0;
  const calculatedNetMarginPercent = finalPrice > 0 ? ((finalPrice - roundedCost) / finalPrice) * 100 : 0;

  return (
    <div className="space-y-6 text-right font-sans my-1" dir="rtl">
      
      {/* Title */}
      <div className="border-b border-[#E0D7D0] pb-4">
        <h1 className="text-2xl font-bold text-[#4E342E] flex items-center gap-2">
          <CalcIcon className="w-6 h-6 text-[#D4AF37]" />
          حاسبة كلفة وتسعير المنتجات الذكية 🧪
        </h1>
        <p className="text-[#8D6E63] text-xs mt-1">
          قم بمزج واختبار كلفة المواد الخام والأغلفة كرتونية والزينة لمعرفة تكلفة إنتاج الحبة والقطعة وهامش ربحها الحقيقي
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Sandbox ingredients editor (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#E0D7D0] rounded-2xl p-5 space-y-4 shadow-sm">
          
          <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#4E342E]">وصفة ومواد القطعة المقترحة</h3>
              <p className="text-[#8D6E63] text-[10px] mt-0.5">اختر المواد الخام والموازين التي ترغب بإدراجها في الخلطة</p>
            </div>
            
            <button 
              onClick={addRow}
              className="px-3.5 py-1.5 bg-[#4E342E] hover:bg-[#5D4037] text-white font-bold rounded-lg text-xs transition cursor-pointer"
            >
              + إضافة مكون
            </button>
          </div>

          {/* List ingredients of sandbox */}
          <div className="space-y-3.5 max-h-[50vh] overflow-y-auto pr-1">
            {sandboxItems.length === 0 ? (
              <div className="text-center py-10 text-[#8D6E63] text-xs border border-dashed border-[#E0D7D0] rounded-xl">
                لا توجد مواد مضافة للسلة الافتراضية. أضف الكاكاو أو المكسرات للبدء.
              </div>
            ) : (
              sandboxItems.map((item, index) => {
                const selectedMat = rawMaterials.find(m => m.id === item.rawMaterialId);
                const rawCost = selectedMat ? (selectedMat.costPerUnit * item.quantity) : 0;
                
                return (
                  <div key={index} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-[#FDFBF7] p-3 rounded-xl border border-[#E0D7D0] text-xs">
                    
                    {/* Material selectors */}
                    <div className="w-full sm:flex-1">
                      <label className="text-[9px] text-[#8D6E63] block mb-1">المادة الشوكولا/التغليف</label>
                      <select 
                        value={item.rawMaterialId}
                        onChange={e => updateRow(index, 'rawMaterialId', e.target.value)}
                        className="w-full bg-white text-[#4E342E] border border-[#E0D7D0] p-2 rounded-lg text-xs focus:border-[#D4AF37] outline-none"
                      >
                        {rawMaterials.map(mat => (
                          <option key={mat.id} value={mat.id}>
                            {mat.name} ({mat.costPerUnit.toLocaleString()} ل.س لكل {mat.unit === 'غرام' ? 'غ' : 'وحدة'})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Weight factor input */}
                    <div className="w-32 bg-transparent">
                      <label className="text-[9px] text-[#8D6E63] block mb-1">الكمية/الوزن</label>
                      <div className="flex h-10 items-center gap-1 bg-white px-2.5 border border-[#E0D7D0] rounded-lg">
                        <input 
                          type="number"
                          min="0.1"
                          step="any"
                          value={item.quantity}
                          onChange={e => updateRow(index, 'quantity', e.target.value)}
                          className="w-full bg-transparent text-[#4E342E] font-mono font-bold text-center appearance-none outline-none focus:border-none"
                        />
                        <span className="text-[10px] text-[#8D6E63]">{selectedMat?.unit || 'وحدة'}</span>
                      </div>
                    </div>

                    {/* Cost computed row */}
                    <div className="w-24 text-left sm:text-right shrink-0">
                      <span className="text-[9px] text-[#8D6E63] block">عامل التكلفة</span>
                      <strong className="text-[#D4AF37] font-mono text-sm leading-snug">
                        {Math.round(rawCost).toLocaleString()} ل.س
                      </strong>
                    </div>

                    <button 
                      onClick={() => removeRow(index)}
                      className="text-red-500 hover:text-red-700 font-bold text-sm h-10 px-2 transition hover:bg-red-50 rounded"
                      title="حذف المكون"
                    >
                      ✕
                    </button>

                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-[#E0D7D0] pt-4 flex items-center justify-between text-xs text-[#5D4037] font-mono">
            <span>إجمالي وزن المواد التقديري:</span>
            <strong className="text-[#4E342E]">
              {sandboxItems.reduce((sum, item) => sum + item.quantity, 0).toFixed(1)} غرام / حبة
            </strong>
          </div>

        </div>

        {/* Pricing Strategy and Profit Output card (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#E0D7D0] rounded-2xl p-5 space-y-4 shadow-sm">
          
          <h3 className="text-sm font-bold text-[#4E342E] flex items-center gap-2">
            <Coins className="w-4 h-4 text-[#D4AF37]" />
            استراتيجية واستحقاقات التسعير
          </h3>

          {/* Pricing multiplier */}
          <div className="space-y-3.5 text-xs">
            
            {/* Mode Selector */}
            <div className="flex items-center gap-4 bg-[#FDFBF7] p-1.5 rounded-lg border border-[#E0D7D0]">
              <button 
                type="button"
                onClick={() => setUseFixedPrice(false)}
                className={`flex-1 py-1.5 text-center rounded text-[11px] font-bold cursor-pointer transition ${!useFixedPrice ? "bg-[#4E342E] text-white" : "text-[#8D6E63] hover:text-[#4E342E]"}`}
              >
                بالمضاعف (ربح مستهدف)
              </button>
              <button 
                type="button"
                onClick={() => {
                  setUseFixedPrice(true);
                  if (targetFixedPrice <= 0) setTargetFixedPrice(Math.round(suggestedSalePrice * 1.1));
                }}
                className={`flex-1 py-1.5 text-center rounded text-[11px] font-bold cursor-pointer transition ${useFixedPrice ? "bg-[#4E342E] text-white" : "text-[#8D6E63] hover:text-[#4E342E]"}`}
              >
                بسعر مستهلك مخصص
              </button>
            </div>

            {/* If multiplier based */}
            {!useFixedPrice ? (
              <div className="space-y-1.5">
                <label className="text-[11px] text-[#5D4037] block font-semibold">مضاعف كلفة التصنيع المستهدفة:</label>
                <div className="grid grid-cols-4 gap-1">
                  {[1.5, 1.8, 2.0, 2.5].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMarkupMultiplier(val)}
                      className={`py-1 rounded border font-mono font-bold transition cursor-pointer ${
                        markupMultiplier === val 
                          ? "bg-[#D4AF37] border-[#D4AF37] text-white" 
                          : "bg-transparent border-[#E0D7D0] text-[#8D6E63] hover:text-[#4E342E]"
                      }`}
                    >
                      {val.toFixed(1)}x
                    </button>
                  ))}
                </div>
                <input 
                  type="range"
                  min="1.0"
                  max="4.0"
                  step="0.05"
                  value={markupMultiplier}
                  onChange={e => setMarkupMultiplier(Number(e.target.value))}
                  className="w-full accent-[#D4AF37] h-1.5 bg-[#F5F5F0] rounded-lg cursor-pointer my-2"
                />
                <span className="text-[10px] text-[#8D6E63] block text-left">مستهدف: بيع بـ {markupMultiplier} أضعاف الكلفة</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-[11px] text-[#5D4037] block font-semibold">سعر المستهلك المعتمد المطلوب (ل.س):</label>
                <input 
                  type="number"
                  min="0"
                  value={targetFixedPrice}
                  onChange={e => setTargetFixedPrice(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-[#FDFBF7] border border-[#E0D7D0] focus:border-[#D4AF37] rounded-xl text-[#4E342E] font-mono text-center text-sm outline-none"
                />
              </div>
            )}

            {/* Total Results Grid */}
            <div className="bg-[#FDFBF7] border border-[#E0D7D0] rounded-xl p-4.5 space-y-3.5">
              
              <div className="flex justify-between items-center text-[#5D4037]">
                <span>كلفة مواد التصنيع:</span>
                <strong className="text-[#4E342E] font-mono text-sm">{roundedCost.toLocaleString()} ل.س</strong>
              </div>

              <div className="flex justify-between items-center text-[#5D4037] border-t border-[#E0D7D0] pt-2">
                <span>سعر الصرف للجرد:</span>
                <span className="text-[#4E342E] font-mono">1$ = {exchangeRate} ل.س</span>
              </div>

              <div className="flex justify-between items-center text-[#5D4037] border-t border-[#E0D7D0] pt-2">
                <span>صافي هامش الربح:</span>
                <span className={`font-mono font-bold ${calculatedProfitRatio >= 1.8 ? "text-emerald-700" : "text-amber-700"}`}>
                  {calculatedProfitRatio.toFixed(2)}x الكلفة ({calculatedNetMarginPercent.toFixed(0)}% من السعر)
                </span>
              </div>

              {/* suggested and visual comparison labels */}
              <div className="border-t border-[#E0D7D0] pt-3.5 space-y-1">
                <span className="text-[#8D6E63] text-[10px] block font-bold text-center bg-[#4E342E]/5 py-1 text-[#4E342E] rounded">
                  سعر البيع النهائي المفترض للقطعة:
                </span>
                <div className="text-center font-mono space-y-1 pt-1">
                  <div className="text-2xl font-black text-[#4E342E]">
                    {finalPrice.toLocaleString()} <span className="text-xs font-normal">ل.س</span>
                  </div>
                  <div className="text-xs text-emerald-800 font-bold">
                    ${(finalPrice / exchangeRate).toFixed(2)} USD
                  </div>
                </div>
              </div>

            </div>

            {/* Recommendation analysis text box based on calculations */}
            <div className="p-3.5 bg-[#F5F5F0] border border-[#E0D7D0] rounded-xl text-[10.5px] leading-relaxed text-[#4E342E]">
              <span className="font-bold text-[#D4AF37] flex items-center gap-1.5 mb-1 text-xs">
                <Sparkles className="w-3.5 h-3.5 animate-bounce" />
                تحليل مرونة التسعير لـ ديوان الشوكولا:
              </span>
              {calculatedProfitRatio >= 2.0 ? (
                <span>المنتج المصمم ذو هامش أرباح هائل وممتاز! يضمن لك تحصين رأس المال وتغطية أجور الزينة ونقص الصرف بنسبة 100%. ينصح بطرحه كخط رائد.</span>
              ) : calculatedProfitRatio >= 1.5 ? (
                <span>هذا خيار آمن ومستدام للمبيعات المعتادة. يغطي كلفة هزار والشوكولاتة deluxe بالإضافة لورق الطباعة والعلب الوسط مع مكسب مالي جيد.</span>
              ) : (
                <span className="text-red-700 font-bold">تحذير! هامش الربح منخفض للغاية وتكلفة التصنيع قريبة للبيع أو تتجاوزه. يرجى زيادة السعر لـ {(roundedCost * 1.8).toLocaleString()} ل.س على الأقل لتصل لنسبة أمان مقبولة 1.8x.</span>
              )}
            </div>

            {/* Trigger actions to catalog */}
            <button 
              onClick={() => onNavigate('المنتجات')}
              className="w-full py-2.5 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white font-bold rounded-xl transition text-center font-bold tracking-tight cursor-pointer"
            >
              انتقل لكتالوج المنتجات لتسجيل المقترح الحسابي
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}
