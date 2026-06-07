/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Download, 
  Upload, 
  RotateCcw, 
  Sparkles, 
  Database, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

interface BackupSettingsProps {
  onExport: () => void;
  onImport: (data: any) => void;
  onResetToSeed: () => void;
}

export default function BackupSettings({ onExport, onImport, onResetToSeed }: BackupSettingsProps) {
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        // Basic schema verification for rawMaterials, products, invoices, expenses
        if (parsed.rawMaterials && parsed.products && parsed.invoices && parsed.expenses) {
          onImport(parsed);
          setSuccessMsg('تم استيراد كافة البيانات وبناء المخزن المالي والوصولات بنجاح تام!');
          setTimeout(() => setSuccessMsg(null), 3500);
        } else {
          setErrorMsg('فشل الاستيراد: هيكلية الملف غير مطابقة لقاعدة بيانات ديوان الشوكولا.');
          setTimeout(() => setErrorMsg(null), 3500);
        }
      } catch (err) {
        setErrorMsg('خطأ في معالجة الملف: يرجى التأكد من اختيار ملف JSON أصلي صالح.');
        setTimeout(() => setErrorMsg(null), 3500);
      }
    };
    reader.readAsText(file);
  };

  const handleResetClick = () => {
    if (confirm('هل أنت متأكد من إعادة ضبط المصنع؟ سيتم مسح كافة التعديلات، الديون الحالية، الفواتير الجديدة، والمكونات المحدثة ليعود التطبيق لبيانات ديوان الشوكولا الافتراضية الأولى.')) {
      onResetToSeed();
      setSuccessMsg('تمت إعادة تهيئة تطبيق ديوان الشوكولا وقاعدة البيانات للوضع القياسي الأول.');
      setTimeout(() => setSuccessMsg(null), 3500);
    }
  };

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      
      {/* Title */}
      <div className="border-b border-[#E0D7D0] pb-4">
        <h1 className="text-2xl font-bold text-[#4E342E] flex items-center gap-2">
          النسخ الاحتياطي وإعدادات الأمان للأصول 💾
        </h1>
        <p className="text-[#8D6E63] text-xs mt-1">
          بما أن التطبيق يعمل بشكل محلي آمن، يوصى بالاحتفاظ بنسخة احتياطية دورية لملفات الديوان لحماية البيانات من التلف
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Export & Import Box */}
        <div className="bg-white border border-[#E0D7D0] p-6 rounded-2xl space-y-4 shadow-sm">
          
          <h3 className="text-sm font-bold text-[#4E342E] flex items-center gap-2">
            <Database className="w-4.5 h-4.5 text-[#D4AF37]" />
            استيراد وتصدير قاعدة البيانات
          </h3>

          <p className="text-[#5D4037] text-xs leading-relaxed">
            يمكنك حفظ كافة الفواتير، ديون العملاء، مخزن المواد الخام، والتكاليف في ملف نصي واحد بضغطة زر، وإعادة رفعه على أي هاتف أو جهاز حاسوب آخر لتستمر بالعمل بسلاسة.
          </p>

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center text-xs">
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-center text-xs">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            
            <button 
              onClick={onExport}
              className="flex items-center justify-center gap-2 py-3 bg-[#4E342E] hover:bg-[#5D4037] text-white font-bold rounded-xl transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-white" />
              تصدير نسخة JSON احتياطية
            </button>

            <button 
              onClick={triggerFileInput}
              className="flex items-center justify-center gap-2 py-3 bg-[#FDFBF7] hover:bg-[#F5F5F0] border border-[#E0D7D0] text-[#4E342E] font-bold rounded-xl transition cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#D4AF37]" />
              رفع واستيراد نسخة احتياطية
            </button>
            
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />

          </div>

          <div className="bg-[#FDFBF7] p-3.5 rounded-xl border border-dashed border-[#E0D7D0] text-[11px] text-[#8D6E63] leading-relaxed">
            * تنبيه: سيؤدي استيراد ملف جديد لاستبدال كامل البيانات المسجلة على المتصفح ببيانات الملف المختار.
          </div>

        </div>

        {/* System safety and factory reset box */}
        <div className="bg-white border border-[#E0D7D0] p-6 rounded-2xl space-y-4 shadow-sm">
          
          <h3 className="text-sm font-bold text-[#4E342E] flex items-center gap-2">
            <AlertTriangle className="w-4.5 h-4.5 text-red-500" />
            أمان النظام وإعادة التهيئة
          </h3>

          <p className="text-[#5D4037] text-xs leading-relaxed">
            إذا قمت بإدخال قيم خاطئة رغبت بمسحها أو رغبت بتجربة النظام من الصفر واستعادة التكاليف ووصفات شوكولاتة المرجع النموذجية، يمكنك القيام بتهيئة المصنع.
          </p>

          <button 
            onClick={handleResetClick}
            className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 rounded-xl transition text-xs font-bold font-sans cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-red-600 shrink-0" />
            إعادة تهيئة تطبيق ديوان الشوكولا (ضبط المصنع)
          </button>

          <div className="flex gap-2.5 bg-[#FDFBF7] p-4 rounded-xl border border-[#E0D7D0] text-[11px] text-[#4E342E] leading-relaxed">
            <ShieldCheck className="w-5 h-5 shrink-0 text-[#D4AF37]" />
            <span>كود وبرمجة الديوان آمنة تماماً وخالية من الروابط الخارجية لحفظ سرية أسماء زبائنك وحجم مبيعاتك الإقليمية.</span>
          </div>

        </div>

      </div>

    </div>
  );
}
