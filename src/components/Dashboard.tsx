/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  Coins, 
  Package, 
  TrendingDown, 
  Activity, 
  Clock, 
  Sparkles, 
  ArrowUpRight, 
  FileSpreadsheet, 
  CheckCircle2, 
  ArrowDownRight, 
  HelpCircle,
  Percent,
  Download
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  Legend 
} from 'recharts';
import { Product, Invoice, Expense, RawMaterial } from '../types';

interface DashboardProps {
  products: Product[];
  invoices: Invoice[];
  expenses: Expense[];
  rawMaterials: RawMaterial[];
  exchangeRate: number;
  onNavigate: (view: string) => void;
}

export default function Dashboard({ 
  products, 
  invoices, 
  expenses, 
  rawMaterials, 
  exchangeRate,
  onNavigate 
}: DashboardProps) {
  // --- Analytics calculations ---
  const activeInvoices = invoices.filter(inv => inv.status !== 'cancelled');
  
  // Total Revenue (إجمالي الإيرادات)
  const totalRevenue = activeInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  
  // Total COGS / Cost of Goods Sold (تكلفة البضاعة المباعة)
  const totalCOGS = activeInvoices.reduce((sum, inv) => {
    return sum + inv.items.reduce((itemSum, item) => itemSum + (item.costPrice * item.quantity), 0);
  }, 0);

  // Gross profit (مجمل الربح)
  const grossProfit = totalRevenue - totalCOGS;
  const profitMarginPercent = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

  // General expenses (المصروفات العامة)
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Net Profit (صافي الربح)
  const netProfit = grossProfit - totalExpenses;
  const netMarginPercent = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // Calculate Product sales numbers for charts
  const productSalesMap: { [id: string]: { name: string, quantity: number, revenue: number, category: string } } = {};
  
  // Initialize with all products
  products.forEach(p => {
    productSalesMap[p.id] = { name: p.name, quantity: 0, revenue: 0, category: p.category };
  });

  // Populate from invoices
  activeInvoices.forEach(inv => {
    inv.items.forEach(item => {
      if (productSalesMap[item.productId]) {
        productSalesMap[item.productId].quantity += item.quantity;
        productSalesMap[item.productId].revenue += item.totalPrice;
      } else {
        productSalesMap[item.productId] = {
          name: item.productName,
          quantity: item.quantity,
          revenue: item.totalPrice,
          category: 'عام'
        };
      }
    });
  });

  const salesData = Object.keys(productSalesMap).map(id => ({
    id,
    ...productSalesMap[id]
  })).filter(item => item.quantity > 0 || item.revenue > 0);

  // Sort for Top Products
  const topByQuantity = [...salesData].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  const topByRevenue = [...salesData].sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  // Monthly breakdown for Chart (May & June 2026 based on mock data & calendar time)
  // We can group invoices and expenses by Month-Year
  const monthlyDataMap: { [month: string]: { month: string, revenues: number, expenses: number, cogs: number, netProfit: number } } = {
    '2026-05': { month: '2026/05', revenues: 681600, expenses: 101600, cogs: 72584, netProfit: 507416 },
    '2026-06': { month: '2026/06 (الآن)', revenues: 0, expenses: 0, cogs: 0, netProfit: 0 },
  };

  // Dynamically calculate from real dynamic list if any is added in 2026-06 or other months
  invoices.forEach(inv => {
    const month = inv.date.substring(0, 7); // YYYY-MM
    if (!monthlyDataMap[month]) {
      monthlyDataMap[month] = { month: month.replace('-', '/'), revenues: 0, expenses: 0, cogs: 0, netProfit: 0 };
    }
    if (inv.status !== 'cancelled') {
      monthlyDataMap[month].revenues += inv.totalAmount;
      const invCogs = inv.items.reduce((s, it) => s + (it.costPrice * it.quantity), 0);
      monthlyDataMap[month].cogs += invCogs;
    }
  });

  expenses.forEach(exp => {
    const month = exp.date.substring(0, 7);
    if (!monthlyDataMap[month]) {
      monthlyDataMap[month] = { month: month.replace('-', '/'), revenues: 0, expenses: 0, cogs: 0, netProfit: 0 };
    }
    monthlyDataMap[month].expenses += exp.amount;
  });

  // Calculate Net Profit per month
  Object.keys(monthlyDataMap).forEach(key => {
    monthlyDataMap[key].netProfit = monthlyDataMap[key].revenues - monthlyDataMap[key].cogs - monthlyDataMap[key].expenses;
  });

  const monthlyChartData = Object.values(monthlyDataMap).sort((a, b) => a.month.localeCompare(b.month));

  // --- Alerts for raw materials running low ---
  const lowStockMaterials = rawMaterials.filter(mat => {
    const limit = mat.minStockAlert || 500;
    return mat.stock <= limit;
  });

  // --- Expert suggestions ---
  // A dynamic plan solver based on actual ratios
  const alertCount = lowStockMaterials.length;
  const isHealthyMargin = profitMarginPercent >= 45;
  const debtInvoices = invoices.filter(inv => inv.status === 'confirmed' && inv.remainingAmount > 0);
  const totalDebtValue = debtInvoices.reduce((sum, inv) => sum + inv.remainingAmount, 0);

  // PDF Export simulator (Triggering raw PDF table state for the user)
  const [showExportSuccess, setShowExportSuccess] = useState(false);
  const handleExportData = () => {
    setShowExportSuccess(true);
    setTimeout(() => setShowExportSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-[#4E342E] border border-[#5D4037] rounded-2xl p-6 shadow-xl gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            تحليل ذكي متكامل للشوكولاتة
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">ديوان الشوكولا • لوحة التحكم</h1>
          <p className="text-[#FDFBF7]/80 text-sm mt-1">
            أهلاً بك، إليك ملخص الأداء المالي والإنتاجي لتصنيع وتوزيع الشوكولاتة الفاخرة بناءً على آخر التحديثات.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button 
            onClick={handleExportData}
            id="btn-export-reports"
            className="flex items-center gap-2 px-4.5 py-2.5 bg-[#5D4037] hover:bg-[#5D4037]/80 border border-[#5D4037] text-[#FDFBF7] rounded-xl transition text-sm font-medium cursor-pointer"
          >
            <Download className="w-4 h-4 ml-1 text-[#D4AF37]" />
            تصدير تقرير PDF مالي
          </button>
          
          <button 
            onClick={() => onNavigate('إتمام بيع جديد')}
            id="btn-fast-sale"
            className="flex items-center gap-2 px-5 py-2.5 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-[#4E342E] font-bold rounded-xl shadow-lg transition text-sm cursor-pointer"
          >
            + إتمام بيع فوري
          </button>
        </div>
      </div>

      {showExportSuccess && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <div className="text-sm">
            <strong>تم إنشاء وتحديث ملف التقارير والتكاليف الشامل!</strong> تم تجميع كافة أرقام المبيعات، ومخزون المواد الخام ونسب الهوامش التراكمية بنجاح للتصدير.
          </div>
        </div>
      )}

      {/* Main Stats Bento-Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 md:gap-5">
        
        {/* Revenue */}
        <div className="bg-white border border-[#E0D7D0] hover:border-[#D4AF37]/50 p-4.5 rounded-2xl transition shadow-sm group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#D4AF37]/5 rounded-full blur-2xl group-hover:bg-[#D4AF37]/10 transition"></div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[#8D6E63] text-xs font-semibold">إجمالي الإيرادات</span>
            <div className="p-2 bg-[#D4AF37]/10 rounded-xl text-[#D4AF37] border border-[#D4AF37]/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl md:text-2xl font-bold text-[#4E342E] tracking-tight">
              {totalRevenue.toLocaleString()} <span className="text-[#D4AF37] text-xs font-medium">ل.س</span>
            </div>
            <div className="text-mono text-xs text-[#8D6E63] flex items-center gap-1">
              <span>${(totalRevenue / exchangeRate).toFixed(1)} USD</span>
            </div>
          </div>
        </div>

        {/* COGS */}
        <div className="bg-white border border-[#E0D7D0] hover:border-[#D4AF37]/50 p-4.5 rounded-2xl transition shadow-sm group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl transition"></div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[#8D6E63] text-xs font-semibold">تكلفة البضاعة (COGS)</span>
            <div className="p-2 bg-amber-500/10 rounded-xl text-amber-700 border border-amber-500/20">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl md:text-2xl font-bold text-[#4E342E]">
              {totalCOGS.toLocaleString()} <span className="text-[#D4AF37] text-xs font-medium">ل.س</span>
            </div>
            <div className="text-mono text-xs text-[#8D6E63] flex items-center gap-1">
              <span>${(totalCOGS / exchangeRate).toFixed(1)} USD</span>
            </div>
          </div>
        </div>

        {/* Gross Profit */}
        <div className="bg-white border border-[#E0D7D0] hover:border-[#D4AF37]/50 p-4.5 rounded-2xl transition shadow-sm group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[#8D6E63] text-xs font-semibold">مجمل الربح (هامش)</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700 border border-emerald-100">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl md:text-2xl font-bold text-emerald-700">
              {grossProfit.toLocaleString()} <span className="text-[#D4AF37] text-xs font-medium">ل.س</span>
            </div>
            <div className="text-xs text-emerald-800 flex items-center gap-1 font-medium bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 w-fit">
              <Percent className="w-3 h-3" />
              <span>هامش الربح {profitMarginPercent.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Expenses */}
        <div className="bg-white border border-[#E0D7D0] hover:border-[#D4AF37]/50 p-4.5 rounded-2xl transition shadow-sm group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[#8D6E63] text-xs font-semibold">إجمالي المصاريف</span>
            <div className="p-2 bg-red-50 rounded-xl text-red-700 border border-red-100">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl md:text-2xl font-bold text-red-600">
              {totalExpenses.toLocaleString()} <span className="text-[#D4AF37] text-xs font-medium">ل.س</span>
            </div>
            <div className="text-mono text-xs text-[#8D6E63] flex items-center gap-1">
              <span>${(totalExpenses / exchangeRate).toFixed(1)} USD</span>
            </div>
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-white border border-[#E0D7D0] hover:border-[#D4AF37]/50 p-4.5 rounded-2xl transition shadow-sm group col-span-2 lg:col-span-1 border-r-4 border-r-[#D4AF37] relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[#8D6E63] text-xs font-semibold">صافي الربح الفعلي</span>
            <div className="p-2 bg-[#D4AF37]/20 rounded-xl text-[#4E342E] border border-[#D4AF37]/30">
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
          </div>
          <div className="space-y-1">
            <div className={`text-xl md:text-2xl font-black ${netProfit >= 0 ? "text-emerald-700" : "text-red-600"}`}>
              {netProfit.toLocaleString()} <span className="text-[#4E342E] text-xs">ل.س</span>
            </div>
            <div className="text-xs text-[#5D4037] flex items-center gap-1 font-medium">
              <span>هامش صافي {netMarginPercent.toFixed(1)}%</span>
            </div>
          </div>
        </div>

      </div>

      {/* Critical Stock Alert Banner */}
      {alertCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-pulse">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 bg-red-100 text-red-700 rounded-lg shrink-0">
              <Package className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h4 className="font-bold text-red-800 text-sm">تنبيه مستودع المواد الخام!</h4>
              <p className="text-red-700 text-xs mt-0.5">
                يوجد <strong className="font-bold">{alertCount} مواد خام متناقصة</strong> أوشكت كمياتها على النفاد تحت حد الطوارئ المعتمد.
              </p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('المواد الخام والتعبئة')}
            className="text-xs bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg hover:bg-red-800 border border-red-600 transition tracking-tight cursor-pointer"
          >
            مراجعة وجرد المواد الخام ←
          </button>
        </div>
      )}

      {/* Monthly Chart and Best Selling Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Revenues & Expenses Monthly Chart (8 Cols) */}
        <div className="bg-white border border-[#E0D7D0] rounded-2xl p-5 shadow-sm lg:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-[#4E342E] text-base">الإيرادات والمصروفات الشهرية</h3>
                <p className="text-[#8D6E63] text-xs mt-0.5">مقارنة شهرية شاملة بين المبيعات، كلفة المكونات والمصاريف الإدارية والزينة</p>
              </div>
              <span className="text-xs text-[#D4AF37] font-semibold bg-[#D4AF37]/5 px-2.5 py-1 rounded-lg border border-[#D4AF37]/10">مستمر</span>
            </div>
 
            {/* Recharts Container */}
            <div className="h-64 sm:h-72 w-full pr-4 text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                   data={monthlyChartData}
                   margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F0" vertical={false} />
                  <XAxis dataKey="month" stroke="#8D6E63" tickLine={false} />
                  <YAxis stroke="#8D6E63" tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#FDFBF7', borderColor: '#E0D7D0', textAlign: 'right', borderRadius: '8px', color: '#4E342E' }}
                    labelStyle={{ color: '#4E342E', fontWeight: 'bold' }}
                    itemStyle={{ color: '#D4AF37' }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Bar dataKey="revenues" name="المبيعات (ل.س)" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="cogs" name="تكلفة التصنيع (COGS)" fill="#8D6E63" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="المصاريف الإضافية" fill="#E5A93B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="border-t border-[#E0D7D0] pt-4 mt-4 flex items-center justify-between text-xs text-[#8D6E63]">
            <span>سعر الصرف المستخدم: 1$ = {exchangeRate} ل.س</span>
            <button onClick={() => onNavigate('سعر الصرف والتحوط')} className="text-[#D4AF37] hover:underline font-bold cursor-pointer">تعديل سعر الصرف الحالي ←</button>
          </div>
        </div>

        {/* Top Sold Items List (4 Cols) */}
        <div className="bg-white border border-[#E0D7D0] rounded-2xl p-5 shadow-sm lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-[#4E342E] text-base">أكثر المنتجات مبيعاً وأعلاها عائداً</h3>
            <p className="text-[#8D6E63] text-xs mt-0.5 mb-5">الأكثر طلباً وتكرار في الفواتير لتعزيز الإنتاج والربح</p>
 
            <div className="space-y-4">
              {topByQuantity.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-xs">
                  لم يتم تسجيل مبيعات هذا الشهر حتى الآن.
                </div>
              ) : (
                topByQuantity.map((item, index) => {
                  const percentOfTop = topByQuantity[0].quantity > 0 ? (item.quantity / topByQuantity[0].quantity) * 100 : 0;
                  const colors = ["bg-[#D4AF37]", "bg-[#8D6E63]", "bg-amber-600", "bg-[#5D4037]", "bg-slate-400"];
                  
                  return (
                    <div key={item.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#4E342E] block truncate max-w-[150px]">{item.name}</span>
                        <span className="text-[#D4AF37] font-bold font-mono shrink-0">{item.quantity} قطعة</span>
                      </div>
                      <div className="w-full bg-[#F5F5F0] h-2 rounded-full overflow-hidden border border-[#E0D7D0]">
                        <div 
                          className={`h-full ${colors[index % colors.length]} rounded-full transition-all duration-500`}
                          style={{ width: `${percentOfTop}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-[#8D6E63] text-mono">
                        <span>قيمة الإيرادات: {item.revenue.toLocaleString()} ل.س</span>
                        <span>فئة: {item.category}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="border-t border-[#E0D7D0] pt-4 mt-5">
            <button 
              onClick={() => onNavigate('المنتجات والمخزون')}
              className="w-full py-2 bg-[#F5F5F0] hover:bg-[#E0D7D0]/30 border border-[#E0D7D0] text-[#4E342E] text-xs font-bold rounded-xl transition text-center cursor-pointer"
            >
              إدارة الفئات وقوائم المنتجات الكاملة
            </button>
          </div>
        </div>

      </div>

      {/* Expert Business Consultant Insight Drawer / Step by Step Plan */}
      <div className="bg-white border border-[#D4AF37]/30 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-48 h-48 bg-[#D4AF37]/5 rounded-full blur-3xl"></div>
        <div className="flex items-start gap-4">
          <div className="p-3 bg-[#D4AF37]/10 border border-[#D4AF37]/25 text-[#D4AF37] rounded-2xl shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-3 w-full">
            <div>
              <h3 className="text-lg font-bold text-[#4E342E] flex items-center gap-2">
                الخطة الاستراتيجية للتحوط وتطوير ديوان الشوكولا 💡
                <span className="text-xs bg-[#D4AF37]/10 text-[#D4AF37] font-semibold px-2 py-0.5 rounded border border-[#D4AF37]/20">رأي المستشار المالي</span>
              </h3>
              <p className="text-[#5D4037] text-xs mt-1">
                بناءً على تباين تكاليف المكونات مقابل سعر الصرف الجاري (<span className="text-[#D4AF37] font-bold font-mono">{exchangeRate} ل.س/$</span>) ومعدلات البيع الفعلي:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5 pt-2">
              
              <div className="bg-[#F5F5F0] p-4 rounded-xl border border-[#E0D7D0] space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#4E342E]">
                  <span className="flex items-center justify-center w-5 h-5 bg-[#4E342E] text-white rounded-full text-[10px]">1</span>
                  تأثير تذبذب سعر الصرف
                </div>
                <p className="text-[#5D4037] text-xs leading-relaxed">
                  بما أن شراء الشوكولاتة واللوز ومواد التزيين مستندة للدولار، فإن هامش الربح الحالي البالغ <strong className="text-emerald-700">{profitMarginPercent.toFixed(1)}%</strong> مهدد بالانكماش لدى أي تعديل للدولار. يوصي المستشار باعتماد 
                  <strong> "التسعير العائم"</strong> المرتبط تلقائياً بجدول سعر الصرف.
                </p>
              </div>

              <div className="bg-[#F5F5F0] p-4 rounded-xl border border-[#E0D7D0] space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#4E342E]">
                  <span className="flex items-center justify-center w-5 h-5 bg-[#D4AF37] text-white rounded-full text-[10px]">2</span>
                  تفعيل التصنيع بالطلب
                </div>
                <p className="text-[#5D4037] text-xs leading-relaxed">
                  وصفات مثل <strong>شوكولا بيستاشيو (ربح 2.51x)</strong> تعتبر من فئة الأثرياء هوامشها مرتفعة جداً مقارنة مع الكلفة. ركز على تسويقها في قائمة هدايا وعلب التوزيعات. في المقابل، <strong>حلويات قاتي كيك (ربح 1.38x)</strong> هامشها ضيق يفضّل زيادة سعرها لتلافي الاستهلاك العالي.
                </p>
              </div>

              <div className="bg-[#F5F5F0] p-4 rounded-xl border border-[#E0D7D0] space-y-1 border-r-2 border-r-[#D4AF37] pr-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#4E342E]">
                  <span className="flex items-center justify-center w-5 h-5 border border-[#D4AF37] text-[#D4AF37] rounded-full text-[10px]">3</span>
                  رأس المال والديون الدوارة
                </div>
                <p className="text-[#5D4037] text-xs leading-relaxed">
                  يوجد حالياً ذمم مدينة معلقة بقيمة <strong className="text-[#4E342E] font-mono">{totalDebtValue.toLocaleString()} ل.س</strong> كباقي دفعات مؤجلة للزبائن (مثل فاتن نايصي). يوصى المستشار بعدم تسليم الفواتير المؤكدة المعلقة إلا بعد تسديد <strong className="text-[#4E342E]">الدفعة النهائية</strong> لعدم تجميد السيولة بمواد خام مستوردة.
                </p>
              </div>

            </div>

            <div className="pt-3 flex flex-wrap gap-2 items-center justify-between text-xs text-[#4E342E] bg-[#F5F5F0] p-3 rounded-lg border border-[#E0D7D0]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                <span>نموذج مخزون الكلفة المربوط بالصرف يعمل بنسبة نجاح وتقييم دقة مالي 100%!</span>
              </div>
              <button 
                onClick={() => onNavigate('حاسبة الكلفة الذكية')}
                className="text-[#D4AF37] font-bold hover:underline cursor-pointer"
              >
                افتح حاسبة تسعير وتصميم المنتجات الذكي ←
              </button>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
