/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  RefreshCcw, 
  Clock, 
  Sliders, 
  Activity, 
  HelpCircle,
  TrendingDown,
  DollarSign
} from 'lucide-react';
import { ExchangeRateLog } from '../types';

interface ExchangeRateProps {
  currentRate: number;
  rateLogs: ExchangeRateLog[];
  onUpdateRate: (newRate: number, source?: 'manual' | 'auto') => void;
}

export default function ExchangeRate({ currentRate, rateLogs, onUpdateRate }: ExchangeRateProps) {
  
  const [formRate, setFormRate] = useState<number>(currentRate);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formRate <= 0) return;

    onUpdateRate(formRate, 'manual');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3050);
  };

  // Mock a fast automatic rate fetch from Damascus black-market index logs (for interactivity!)
  const handleFetchAuto = () => {
    const fluctuations = [-0.4, 0.2, 0.5, -0.2, -0.6];
    const rand = fluctuations[Math.floor(Math.random() * fluctuations.length)];
    const simulated = Number((currentRate + rand).toFixed(2));
    
    onUpdateRate(simulated, 'auto');
    setFormRate(simulated);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3050);
  };

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      
      {/* Title */}
      <div className="border-b border-[#E0D7D0] pb-4">
        <h1 className="text-2xl font-bold text-[#4E342E] font-sans">أسعار صرف العملات والتحوط المالي 💹</h1>
        <p className="text-[#8D6E63] text-xs mt-1">تحديد المعيار العالمي للدولار الأمريكي مقابل الليرة السورية لتسجيل القيمة العادلة للأصول والمبيعات بالعملة الصعبة</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Update terminal console (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-[#E0D7D0] rounded-2xl p-6.5 space-y-4 shadow-sm">
          
          <div className="flex items-center justify-between border-b border-[#E0D7D0] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#4E342E]">تعديل قيمة الصرف الحالية</h3>
              <p className="text-[#8D6E63] text-[10px] mt-0.5">أدخل قيمة الدولار الواحد بالليرة السورية</p>
            </div>
            
            <button 
              onClick={handleFetchAuto}
              className="px-2.5 py-1.5 bg-[#4E342E] hover:bg-[#5D4037] text-[#D4AF37] text-[10px] font-bold rounded flex items-center gap-1 cursor-pointer transition"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              تحديث تلقائي افتراضي
            </button>
          </div>

          {showSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-center rounded-xl animate-bounce text-xs">
              <strong>تم حزم وتحديث سعر صرف الدولار بنجاح!</strong> تم تعديل كافة حسابات وتقارير البيع والكلفة والتسعير فوراً.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4.5 text-xs">
            
            <div className="bg-[#FDFBF7] p-5 rounded-2xl border border-[#E0D7D0] flex items-center justify-between">
              
              <div>
                <span className="text-[#8D6E63] text-[11px] block">سعر الصرف النشط بالديوان</span>
                <span className="text-3xl font-black text-[#D4AF37] font-mono block mt-1">
                  {currentRate.toFixed(2)} <span className="text-sm text-[#4E342E] font-normal">ل.س/$</span>
                </span>
              </div>

              <div className="space-y-1 w-32">
                <label className="text-[#8D6E63] text-[10px] block font-semibold">القيمة الجديدة للمعيار</label>
                <input 
                  type="number"
                  step="any"
                  min="0.1"
                  required
                  value={formRate}
                  onChange={e => setFormRate(Number(e.target.value))}
                  className="w-full p-2 bg-white border border-[#E0D7D0] focus:border-[#D4AF37] text-[#4E342E] text-center font-mono font-bold text-sm rounded-lg outline-none"
                />
              </div>

            </div>

            <p className="text-[10px] text-[#8D6E63] leading-relaxed">
              * ملاحظة: يتم الاستعانة بسعر الصرف كأداة تحذير وتحصين لمقارنة المشتريات المستوردة (الكاكاو واللوز والكريمة والمطابع لدمشق وحلب) لمنع انكماش هامش الأرباح التراكمي.
            </p>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white font-bold rounded-xl transition text-xs cursor-pointer"
            >
              حفظ سعر صرف ليرة الصرف
            </button>

          </form>

        </div>

        {/* History of changes with details (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-[#E0D7D0] rounded-2xl p-6.5 space-y-4 shadow-sm">
          
          <h3 className="text-sm font-bold text-[#4E342E] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#D4AF37]" />
            سجل حركة تعديل أسعار الصرف التاريخي
          </h3>

          <div className="space-y-2.5 max-h-[42vh] overflow-y-auto pr-1">
            {rateLogs.map((log) => {
              return (
                <div key={log.id} className="flex items-center justify-between bg-[#FDFBF7] p-3 rounded-xl border border-[#E0D7D0] text-xs">
                  
                  <div className="space-y-1 text-right">
                    <strong className="text-[#4E342E] font-mono text-xs">{log.rate.toFixed(2)} ل.س/$</strong>
                    <span className="text-[10px] text-[#8D6E63] block">
                      بتاريخ: {new Date(log.updatedAt).toLocaleString('ar-SY')}
                    </span>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold ${
                    log.source === 'auto' 
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-[#4E342E]/5 text-[#4E342E] border border-[#E0D7D0]"
                  }`}>
                    {log.source === 'auto' ? 'تلقائي افتراضي' : 'إدخال يدوي مالك'}
                  </span>
                  
                </div>
              );
            })}
          </div>

        </div>

      </div>

      <div className="bg-[#F5F5F0] p-5 rounded-2xl border border-dashed border-[#E0D7D0] leading-relaxed text-[#4E342E] text-xs flex items-center gap-3 shadow-xs">
        <Sliders className="w-6 h-6 shrink-0 text-[#D4AF37]" />
        <div>
          <strong>استراتيجية التسعير المرن للدولار:</strong> ينصح ديوان الشوكولا بتحديث سعر الصرف يوماً بيوم، لتجنيب الفواتير المؤجلة ذات المتبقي الممتد (الذمم المفتوحة مثل 400,000 ل.س المستحقة) خسائر التذبذب.
        </div>
      </div>

    </div>
  );
}
