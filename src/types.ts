/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RawMaterial {
  id: string;
  name: string; // اسم المادة
  unit: string; // الوحدة (كغ، غرام، حبة، علبة)
  packWeight: number; // وزن/كمية العبوة الكلية
  packCost: number; // تكلفة العبوة بالليرة السورية
  costPerUnit: number; // تكلفة وحدة القياس الأساسية (مثال: لكل 1 غرام أو لكل حبة)
  supplier?: string; // المورد (اختياري)
  stock: number; // المخزون الحالي من هذه المادة
  minStockAlert?: number; // تنبيه الحد الأدنى للمخزون
}

export interface RecipeIngredient {
  rawMaterialId: string;
  quantity: number; // الكمية المطلوبة من المادة الخام
}

export interface Product {
  id: string;
  name: string; // اسم المنتج النهائي
  category: string; // فئة المنتج (شوكولا داكنة، شوكولا حليب، بونبون، هدايا، إلخ)
  weight: number; // وزن القطعة الافتراضي بالغرام (أو بالكيلو إذا بيع بالكيلو)
  weightUnit: 'g' | 'kg' | 'piece'; // وحدة الوزن (غرام، كغ، قطعة)
  manufactureCost: number; // تكلفة التصنيع الإجمالية (محسوبة أو مدخلة يدوياً)
  salePrice: number; // سعر البيع بالليرة السورية
  profitRatio: number; // نسبة هامش الربح (سعر البيع / تكلفة التصنيع)
  stock: number; // الكمية المتوفرة في المستودع
  isRecipeBased: boolean; // هل التكلفة معتمدة على وصفة مواد خام؟
  ingredients: RecipeIngredient[]; // مكونات الوصفة إن وجدت
  isArchived: boolean; // هل المنتج في الأرشيف؟
}

export interface Customer {
  id: string;
  name: string; // اسم العميل
  phone: string; // رقم الهاتف
  address: string; // العنوان بالتفصيل
  notes?: string; // ملاحظات إضافية
  totalOrdersCount: number; // إجمالي الطلبات
  totalPaidAmount: number; // إجمالي المدفوعات الملتزم بها
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  costPrice: number; // التكلفة وقت البيع
  salePrice: number; // سعر البيع وقت البيع
  totalPrice: number; // إجمالي السعر
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // رقم الفاتورة التسلسلي
  customerId: string; // معرف العميل
  customerName: string;
  date: string; // تاريخ الفاتورة
  items: InvoiceItem[];
  subtotal: number; // المجموع الفرعي قبل الخصم
  discount: number; // قيمة الخصم الممنوح
  totalAmount: number; // الإجمالي بعد الخصم بالليرة السورية
  exchangeRateUsed: number; // سعر الصرف المستخدم (سعر الدولار وقت الفاتورة)
  totalAmountUSD: number; // الإجمالي بالدولار الأمريكي
  isSplitPayment: boolean; // تقسيم الدفع (عربون + متبقي)
  paidAmount: number; // المبلغ المدفوع كعربون/مقدم
  remainingAmount: number; // المبلغ المتبقي المستحق
  status: 'draft' | 'confirmed' | 'delivered' | 'cancelled'; // حالة الطلب (مسودة، تثبيت، تم التسليم، ملغى)
  paymentMethod: 'cash' | 'card' | 'transfer' | 'advance'; // طريقة الدفع (نقدي، بطاقة، تحويل، عربون)
  notes?: string; // ملاحظات
}

export interface Expense {
  id: string;
  title: string; // عنوان المصروف
  amount: number; // القيمة بالليرة السورية
  category: 'raw_materials' | 'salaries' | 'rent' | 'operational' | 'decor' | 'other'; // فئة المصروف
  date: string; // تاريخ المصروف
  notes?: string; // تفاصيل
}

export interface ExchangeRateLog {
  id: string;
  rate: number; // سعر الصرف (1 دولار كم ليرة)
  updatedAt: string; // تاريخ التعديل
  source: 'manual' | 'auto'; // يدوي أو تلقائي
}
