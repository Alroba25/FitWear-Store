import type { AppLanguage } from "./settings-storage";

interface ErrorTranslationRule {
  pattern: RegExp;
  en: string;
  ar: string;
}

/**
 * Centralized mapping of known, stable Backend API error messages to
 * localized English and Arabic copy. Unknown errors are returned safely
 * without mutating dynamic Backend details.
 */
const KNOWN_BACKEND_ERROR_RULES: ErrorTranslationRule[] = [
  {
    pattern: /^invalid\s+(email\s+or\s+password|credentials)/i,
    en: "Invalid email or password.",
    ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  },
  {
    pattern: /^(email|user)\s+(already\s+exists|is\s+already\s+registered|already\s+in\s+use)/i,
    en: "An account with this email already exists.",
    ar: "يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل.",
  },
  {
    pattern: /^(unauthorized|authentication\s+required|not\s+authenticated|invalid\s+token|token\s+expired)/i,
    en: "Please sign in to continue.",
    ar: "يرجى تسجيل الدخول للمتابعة.",
  },
  {
    pattern: /^(forbidden|access\s+denied|admin\s+access\s+required|not\s+authorized)/i,
    en: "You do not have permission to perform this action.",
    ar: "ليس لديك صلاحية لتنفيذ هذا الإجراء.",
  },
  {
    pattern: /insufficient\s+stock|not\s+enough\s+stock|exceeds\s+available\s+stock/i,
    en: "Requested quantity exceeds available stock.",
    ar: "الكمية المطلوبة تتجاوز المخزون المتاح حالياً.",
  },
  {
    pattern: /out\s+of\s+stock/i,
    en: "This item is currently out of stock.",
    ar: "هذا المنتج غير متوفر في المخزون حالياً.",
  },
  {
    pattern: /cart\s+is\s+empty/i,
    en: "Your shopping bag is empty.",
    ar: "حقيبة التسوق فارغة.",
  },
  {
    pattern: /product\s+(not\s+found|is\s+inactive|unavailable)/i,
    en: "This product is currently unavailable.",
    ar: "هذا المنتج غير متاح حالياً.",
  },
  {
    pattern: /variant\s+(not\s+found|unavailable)/i,
    en: "The selected variant is currently unavailable.",
    ar: "الخيار المحدد غير متاح حالياً.",
  },
  {
    pattern: /category\s+not\s+found/i,
    en: "Category not found.",
    ar: "التصنيف غير موجود.",
  },
  {
    pattern: /cannot\s+delete\s+category|category\s+is\s+(in\s+use|referenced)/i,
    en: "This category cannot be deleted because it is linked to existing products or subcategories.",
    ar: "لا يمكن حذف هذا التصنيف لارتباطه بمنتجات أو تصنيفات فرعية.",
  },
  {
    pattern: /shipping\s+zone\s+(not\s+found|is\s+inactive|unavailable)/i,
    en: "The selected shipping zone is unavailable.",
    ar: "منطقة الشحن المختارة غير متاحة.",
  },
  {
    pattern: /cannot\s+delete\s+shipping\s+zone|shipping\s+zone\s+is\s+(in\s+use|referenced)/i,
    en: "This shipping zone cannot be deleted because it is referenced by existing orders.",
    ar: "لا يمكن حذف منطقة الشحن لارتباطها بطلبات سابقة.",
  },
  {
    pattern: /order\s+not\s+found/i,
    en: "Order not found.",
    ar: "الطلب غير موجود.",
  },
  {
    pattern: /order\s+cannot\s+be\s+cancelled|only\s+pending\s+orders\s+can\s+be\s+cancelled/i,
    en: "Only pending orders can be cancelled.",
    ar: "يمكن إلغاء الطلبات قيد الانتظار فقط.",
  },
  {
    pattern: /invalid\s+order\s+(status|transition)/i,
    en: "This order status transition is not permitted.",
    ar: "لا يمكن تنفيذ هذا الانتقال لحالة الطلب.",
  },
  {
    pattern: /file\s+too\s+large|maximum\s+file\s+size/i,
    en: "The selected file exceeds the maximum allowed size.",
    ar: "حجم الملف المختار يتجاوز الحد الأقصى المسموح به.",
  },
  {
    pattern: /unsupported\s+file\s+type|invalid\s+(file|image)\s+(type|format)/i,
    en: "Unsupported file format. Please upload a valid image.",
    ar: "صيغة الملف غير مدعومة. يرجى رفع صورة صالحة.",
  },
  {
    pattern: /validation\s+(failed|error)/i,
    en: "Please check the highlighted fields and try again.",
    ar: "يرجى مراجعة الحقول المحددة والمحاولة مرة أخرى.",
  },
  {
    pattern: /too\s+many\s+requests|rate\s+limit/i,
    en: "Too many requests. Please wait a moment and try again.",
    ar: "طلبات كثيرة جداً. يرجى الانتظار قليلاً والمحاولة مرة أخرى.",
  },
];

/**
 * Translates a known Backend API error message into the active language.
 * Preserves unknown error messages verbatim so diagnostic details are never lost.
 */
export function localizeApiErrorMessage(
  rawMessage: string | undefined | null,
  language: AppLanguage,
): string | null {
  if (!rawMessage) return null;
  const trimmed = rawMessage.trim();
  if (!trimmed) return null;

  for (const rule of KNOWN_BACKEND_ERROR_RULES) {
    if (rule.pattern.test(trimmed)) {
      return language === "ar" ? rule.ar : rule.en;
    }
  }

  return trimmed;
}

export const API_ERROR_TOAST_COPY: Record<
  AppLanguage,
  {
    networkTitle: string;
    networkMessage: string;
    validationTitle: string;
    unauthorizedTitle: string;
    unauthorizedMessage: string;
    forbiddenTitle: string;
    forbiddenMessage: string;
    notFoundTitle: string;
    notFoundMessage: string;
    serverTitle: string;
    serverMessage: string;
    requestFailedTitle: string;
    noticeTitle: string;
    defaultFallback: string;
    moreCount: (count: number) => string;
  }
> = {
  en: {
    networkTitle: "Connection Issue",
    networkMessage:
      "Unable to reach the FitWear server. Please check your connection and try again.",
    validationTitle: "Please Check Your Details",
    unauthorizedTitle: "Sign In Required",
    unauthorizedMessage: "Please sign in to continue.",
    forbiddenTitle: "Access Restricted",
    forbiddenMessage: "You do not have permission to perform this action.",
    notFoundTitle: "Not Found",
    notFoundMessage: "The requested item could not be found.",
    serverTitle: "Service Unavailable",
    serverMessage:
      "The server encountered an unexpected error. Please try again shortly.",
    requestFailedTitle: "Request Failed",
    noticeTitle: "Notice",
    defaultFallback: "Something went wrong. Please try again.",
    moreCount: (count) => `(+${count} more)`,
  },
  ar: {
    networkTitle: "مشكلة في الاتصال",
    networkMessage:
      "تعذر الوصول إلى خادم فيت وير. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.",
    validationTitle: "يرجى مراجعة البيانات",
    unauthorizedTitle: "تسجيل الدخول مطلوب",
    unauthorizedMessage: "يرجى تسجيل الدخول للمتابعة.",
    forbiddenTitle: "الصلاحية مقيدة",
    forbiddenMessage: "ليس لديك صلاحية لتنفيذ هذا الإجراء.",
    notFoundTitle: "غير موجود",
    notFoundMessage: "تعذر العثور على العنصر المطلوب.",
    serverTitle: "الخدمة غير متاحة",
    serverMessage:
      "واجه الخادم خطأً غير متوقع. يرجى المحاولة مرة أخرى بعد قليل.",
    requestFailedTitle: "تعذر تنفيذ الطلب",
    noticeTitle: "تنبيه",
    defaultFallback: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    moreCount: (count) => `(+${count} إضافية)`,
  },
};
