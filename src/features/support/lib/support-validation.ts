import { isValidEmail } from "../../../lib/auth-validation";

export interface ContactFormValues {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

/**
 * Validates the FitWear Contact Us form fields.
 */
export function validateContactForm(
  values: ContactFormValues,
): { isValid: boolean; errors: ContactFormErrors } {
  const errors: ContactFormErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  if (!values.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (values.subject.trim().length < 3) {
    errors.subject = "Please enter a subject (at least 3 characters).";
  }

  if (values.message.trim().length < 10) {
    errors.message = "Please enter a message (at least 10 characters).";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Verified Backend availability flag for Contact Us submissions.
 * Source-verified against Backend routes: no `/contact` endpoint exists.
 */
export const HAS_CONTACT_BACKEND_ENDPOINT = false;

export type FaqCategoryId =
  | "all"
  | "orders"
  | "shipping"
  | "cart"
  | "account"
  | "returns-sizing";

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategoryId, "all">;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: { id: FaqCategoryId; label: string }[] = [
  { id: "all", label: "All Topics" },
  { id: "orders", label: "Orders & Lifecycle" },
  { id: "shipping", label: "Shipping & Delivery" },
  { id: "cart", label: "Shopping Bag & Stock" },
  { id: "account", label: "Account & Security" },
  { id: "returns-sizing", label: "Returns & Sizing" },
];

/**
 * Source-verified FAQ content strictly aligned with implemented Frontend
 * and Backend capabilities.
 */
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "order-lifecycle",
    category: "orders",
    question: "How does an order move from placement to delivery?",
    answer:
      "Once placed at checkout, your order begins in Pending status. Our team reviews and approves it (at which point variant stock is reserved), moves it into Processing for preparation, updates it to Shipped when dispatched, and marks it Delivered upon arrival.",
  },
  {
    id: "cancel-order",
    category: "orders",
    question: "Can I cancel my order after placing it?",
    answer:
      "You can cancel an order directly from your Account → My Orders page while its status is still Pending. Once an order has been Approved or moved further in fulfillment, online customer cancellation is no longer available.",
  },
  {
    id: "track-order",
    category: "orders",
    question: "Where can I check my order status?",
    answer:
      "Sign in and visit My Account → My Orders to view your full order history, status updates, ordered variants, shipping address, and breakdown of totals.",
  },
  {
    id: "shipping-rates",
    category: "shipping",
    question: "How are shipping costs calculated?",
    answer:
      "Shipping rates are determined by your selected Egyptian governorate using our live Shipping Zones configured in the store. You can view all active governorates and rates on the Shipping & Delivery page before checking out.",
  },
  {
    id: "delivery-areas",
    category: "shipping",
    question: "Which governorates do you deliver to?",
    answer:
      "Delivery is available for every active Egyptian governorate listed on our Shipping & Delivery page and selectable during Checkout.",
  },
  {
    id: "guest-cart",
    category: "cart",
    question: "Can I browse and add items to my bag without an account?",
    answer:
      "Yes. You can browse the catalog and add products to your local shopping bag as a guest. When you sign in, your guest bag items are automatically merged into your account bag (respecting current variant stock).",
  },
  {
    id: "variant-pricing",
    category: "cart",
    question: "Why can prices or availability differ between sizes or colors?",
    answer:
      "Each product variant (size and color combination) has its own live price and stock count maintained by the store. Selecting a variant on the product page immediately displays its exact price and stock availability.",
  },
  {
    id: "register-signin",
    category: "account",
    question: "Do I need to sign in after creating a new account?",
    answer:
      "Yes. Creating an account registers your profile (name, email, phone number, and password). After registration succeeds, sign in on the Login page to start your authenticated session.",
  },
  {
    id: "session-security",
    category: "account",
    question: "How is my account session kept secure?",
    answer:
      "Your session is managed using secure HttpOnly cookies issued by the server. Authentication tokens are never stored in browser localStorage.",
  },
  {
    id: "returns-policy-status",
    category: "returns-sizing",
    question: "What is the policy for returning or exchanging a delivered order?",
    answer:
      "Official post-delivery return and exchange terms are currently pending final business approval. Please check the Returns & Exchanges page for the latest published policy status. For Pending orders not yet approved, you can cancel directly from My Orders.",
  },
  {
    id: "sizing-measurements",
    category: "returns-sizing",
    question: "Where can I find garment and shoe measurements?",
    answer:
      "Visit our Size & Fit Guide to view the available size labels for Men, Women, Kids, and Shoes. Official centimeter/inch measurement charts are currently awaiting approved sizing data from our production team.",
  },
];

export function filterFaqItems(
  items: readonly FaqItem[],
  category: FaqCategoryId,
  query: string,
): FaqItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    if (category !== "all" && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      item.question.toLowerCase().includes(normalizedQuery) ||
      item.answer.toLowerCase().includes(normalizedQuery)
    );
  });
}

export type SizeGuideCategoryId = "men" | "women" | "kids" | "shoes";

export interface SizeGuideCategory {
  id: SizeGuideCategoryId;
  label: string;
  subtitle: string;
  columns: string[];
  sizes: string[];
}

export const SIZE_GUIDE_PENDING_LABEL = "Awaiting approved sizing data";

export const SIZE_GUIDE_CATEGORIES: SizeGuideCategory[] = [
  {
    id: "men",
    label: "Men",
    subtitle: "Tops, overshirts, outerwear, and tailored trousers",
    columns: ["Size", "Chest (cm)", "Waist (cm)", "Hip (cm)"],
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  {
    id: "women",
    label: "Women",
    subtitle: "Blouses, knitwear, dresses, coats, and trousers",
    columns: ["Size", "Bust (cm)", "Waist (cm)", "Hip (cm)"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "kids",
    label: "Kids",
    subtitle: "Everyday knitwear, sets, and casual pieces",
    columns: ["Size", "Height (cm)", "Chest (cm)", "Waist (cm)"],
    sizes: ["4Y", "6Y", "8Y", "10Y", "12Y"],
  },
  {
    id: "shoes",
    label: "Shoes",
    subtitle: "Handcrafted loafers, sneakers, and footwear",
    columns: ["EU Size", "Foot Length (cm)", "UK Equivalent", "US Equivalent"],
    sizes: ["38", "39", "40", "41", "42", "43", "44"],
  },
];
