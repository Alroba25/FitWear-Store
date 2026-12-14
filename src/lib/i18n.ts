import type { AppLanguage } from "./settings-storage";

export const EN_DICTIONARY = {
  // Navigation & Header
  "nav.home": "Home",
  "nav.shop": "Shop",
  "nav.men": "Men",
  "nav.women": "Women",
  "nav.kids": "Kids",
  "nav.shoes": "Shoes",
  "nav.bags": "Bags",
  "nav.accessories": "Accessories",
  "nav.shopAll": "All Products",
  "nav.openMenu": "Open navigation menu",
  "nav.openSearch": "Open search",
  "nav.accountMenu": "Account menu",
  "nav.myAccount": "My Account",
  "nav.myOrders": "My Orders",
  "nav.myWishlist": "My Wishlist",
  "nav.adminDashboard": "Admin Dashboard",
  "nav.signIn": "Sign In",
  "nav.createAccount": "Create Account",
  "nav.signOut": "Sign Out",
  "nav.signingOut": "Signing out...",
  "nav.checkingSession": "Checking session...",
  "nav.searchPlaceholder": "Search clothing, shoes, bags...",
  "nav.popularSearches": "Popular Searches",
  "nav.searchAction": "Search",
  "nav.close": "Close",

  // Homepage
  "home.hero.eyebrow": "New Season · 2026 Edit",
  "home.hero.headline": "Tailored Calm for Modern Living",
  "home.hero.description":
    "Refined silhouettes crafted in breathable linen, structured wool, and supple leather — designed for Women, Men, and Kids across every occasion.",
  "home.hero.primaryCta": "Shop Now",
  "home.hero.secondaryCta": "Explore Collections",
  "home.hero.caption": "The Modern Tailoring Edit · Starting from 1,350 EGP",
  "home.hero.atelier": "FitWear Atelier",
  "home.hero.highlight1Label": "Departments",
  "home.hero.highlight1Value": "Women · Men · Kids",
  "home.hero.highlight2Label": "Categories",
  "home.hero.highlight2Value": "Clothing · Shoes · Bags",
  "home.hero.highlight3Label": "Delivery",
  "home.hero.highlight3Value": "Across Egypt",

  "home.categories.eyebrow": "Curated Departments",
  "home.categories.title": "Shop by Category",
  "home.categories.description":
    "Explore thoughtfully designed collections across every wardrobe essential.",
  "home.categories.shopNow": "Shop Now",

  "home.newArrivals.eyebrow": "Just Landed",
  "home.newArrivals.title": "New Arrivals",
  "home.newArrivals.description":
    "Fresh seasonal pieces in natural fabrics, clean cuts, and versatile neutral tones.",
  "home.newArrivals.viewAll": "View All",
  "home.newArrivals.errorTitle": "Unable to load New Arrivals",
  "home.newArrivals.empty": "No new arrivals available right now.",

  "home.promo.eyebrow": "Seasonal Edit",
  "home.promo.headline": "Effortless Layers in Neutral Tones",
  "home.promo.description":
    "Discover structured outerwear, breathable linen separates, and artisanal leather accessories crafted for modern everyday dressing.",
  "home.promo.cta": "Shop Collection",

  "home.bestSellers.eyebrow": "Most Coveted",
  "home.bestSellers.title": "Best Sellers",
  "home.bestSellers.description":
    "Signature wardrobe staples loved for their timeless fit and craftsmanship.",

  "home.featured.eyebrow": "Featured Collection",
  "home.featured.title": "The Atelier Neutrals",
  "home.featured.description":
    "A study in calm tailoring — warm beige, crisp off-white, and deep charcoal silhouettes designed to pair effortlessly across seasons.",
  "home.featured.cta": "Explore Collection",

  "home.why.eyebrow": "The FitWear Standard",
  "home.why.title": "Why FitWear",
  "home.why.qualityTitle": "Quality Products",
  "home.why.qualityDesc":
    "Thoughtfully selected fabrics and refined tailoring built for lasting wear.",
  "home.why.secureTitle": "Secure Shopping",
  "home.why.secureDesc":
    "Protected HttpOnly cookie sessions and transparent order verification.",
  "home.why.returnsTitle": "Order Flexibility",
  "home.why.returnsDesc":
    "Cancel pending orders directly from your account before fulfillment.",
  "home.why.deliveryTitle": "Reliable Delivery",
  "home.why.deliveryDesc":
    "Live governorate shipping zones and tracked milestones across Egypt.",

  "home.newsletter.eyebrow": "Private Invitations",
  "home.newsletter.title": "Join the FitWear Journal",
  "home.newsletter.description":
    "Receive seasonal lookbooks, new collection previews, and wardrobe styling notes.",

  // Product Card & Product Details
  "product.quickAdd": "Quick Add",
  "product.added": "Added",
  "product.outOfStock": "Out of Stock",
  "product.inStock": "In Stock",
  "product.lowStock": "Only {count} left",
  "product.color": "Color",
  "product.size": "Size",
  "product.quantity": "Quantity",
  "product.addToCart": "Add to Bag",
  "product.buyNow": "Buy Now",
  "product.addToWishlist": "Save to Wishlist",
  "product.inWishlist": "Saved in Wishlist",
  "product.selectVariant": "Select a color and size to continue.",
  "product.sku": "SKU",
  "product.description": "Description",
  "product.details": "Product Details",
  "product.materialsCare": "Materials & Care",
  "product.shippingReturns": "Shipping & Returns",
  "product.relatedTitle": "You May Also Like",
  "product.relatedEyebrow": "Complete the Look",

  // Shop & Filters
  "shop.eyebrow": "FitWear Collection",
  "shop.title": "Shop All Pieces",
  "shop.description":
    "Explore our complete seasonal catalog across Men, Women, Kids, Shoes, Bags, and Accessories.",
  "shop.searchPlaceholder": "Search products...",
  "shop.sortLabel": "Sort by",
  "shop.sortNewest": "Newest",
  "shop.sortOldest": "Oldest",
  "shop.sortPriceAsc": "Price: Low to High",
  "shop.sortPriceDesc": "Price: High to Low",
  "shop.filters": "Filters",
  "shop.clearFilters": "Clear All Filters",
  "shop.applyFilters": "Apply Filters",
  "shop.showingCount": "Showing {count} of {total} pieces",
  "shop.noResultsEyebrow": "No Matching Pieces",
  "shop.noResultsTitle": "We couldn't find any matching items",
  "shop.noResultsDesc":
    "Try adjusting your search keywords, price range, or selected filters to explore more of the FitWear collection.",
  "shop.filterCategory": "Category",
  "shop.filterPrice": "Price Range (EGP)",
  "shop.filterSize": "Size",
  "shop.filterColor": "Color",
  "shop.filterInStock": "In Stock Only",
  "shop.filterOnSale": "On Sale Only",

  // Cart Drawer & Cart Page
  "cart.title": "Shopping Bag",
  "cart.eyebrow": "Your Selection",
  "cart.itemSingular": "item",
  "cart.itemPlural": "items",
  "cart.emptyTitle": "Your bag is empty",
  "cart.emptyDescription":
    "Explore our seasonal collections to add tailored pieces to your shopping bag.",
  "cart.continueShopping": "Continue Shopping",
  "cart.remove": "Remove",
  "cart.clearBag": "Clear Bag",
  "cart.size": "Size {size}",
  "cart.each": "{price} each",
  "cart.savings": "Savings",
  "cart.subtotal": "Subtotal",
  "cart.orderSummary": "Order Summary",
  "cart.total": "Total",
  "cart.shippingNote":
    "Shipping is calculated at checkout based on your delivery governorate.",
  "cart.checkout": "Checkout",
  "cart.proceedToCheckout": "Proceed to Checkout",
  "cart.checkoutUnavailable": "Checkout Unavailable",
  "cart.viewCart": "View Cart",
  "cart.added": "Added",
  "cart.unavailableBanner":
    "{count} item(s) are currently unavailable. Please review before checkout.",

  // Checkout
  "checkout.eyebrow": "FitWear Checkout",
  "checkout.title": "Complete Your Order",
  "checkout.description":
    "Review your shipping destination, delivery rate, and pieces before placing your order.",
  "checkout.step1": "Shipping Address",
  "checkout.step2": "Order Review",
  "checkout.step3": "Confirmation",
  "checkout.fullName": "Full Name",
  "checkout.phone": "Phone Number",
  "checkout.governorate": "Governorate",
  "checkout.cityArea": "City / Area",
  "checkout.street": "Street Address",
  "checkout.building": "Building Number",
  "checkout.apartment": "Apartment / Floor (Optional)",
  "checkout.notes": "Delivery Notes (Optional)",
  "checkout.back": "Back",
  "checkout.continue": "Continue",
  "checkout.placeOrder": "Place Order",
  "checkout.placingOrder": "Placing Order...",
  "checkout.successEyebrow": "Order Confirmed",
  "checkout.successTitle": "Thank you for your order",
  "checkout.orderNumber": "Order Number",
  "checkout.shippingCost": "Shipping",

  // Authentication
  "auth.loginEyebrow": "FitWear Account",
  "auth.loginTitle": "Welcome Back",
  "auth.loginDesc":
    "Sign in to access your saved wishlist, order history, and streamlined checkout.",
  "auth.registerEyebrow": "Join FitWear",
  "auth.registerTitle": "Create Account",
  "auth.registerDesc":
    "Experience curated seasonal edits, faster Egypt checkout, and saved preferences.",
  "auth.email": "Email Address",
  "auth.password": "Password",
  "auth.confirmPassword": "Confirm Password",
  "auth.fullName": "Full Name",
  "auth.phone": "Egyptian Mobile Number",
  "auth.rememberMe": "Remember me",
  "auth.forgotPassword": "Forgot password?",
  "auth.signInBtn": "Sign In",
  "auth.signingIn": "Signing in...",
  "auth.createAccountBtn": "Create Account",
  "auth.creatingAccount": "Creating account...",
  "auth.continueAsGuest": "Continue as Guest",
  "auth.or": "OR",
  "auth.noAccount": "New to FitWear?",
  "auth.haveAccount": "Already have an account?",
  "auth.agreeTerms": "I agree to the FitWear Terms & Conditions",
  "auth.forgotTitle": "Reset Your Password",
  "auth.forgotDesc":
    "Enter the email associated with your FitWear account to request reset instructions.",
  "auth.sendResetLink": "Send Reset Link",
  "auth.backToLogin": "Back to Sign In",

  // Customer Account
  "account.nav.overview": "Overview",
  "account.nav.profile": "My Profile",
  "account.nav.orders": "My Orders",
  "account.nav.wishlist": "My Wishlist",
  "account.nav.addresses": "Saved Addresses",
  "account.nav.password": "Change Password",
  "account.welcome": "Welcome back, {name}",
  "account.ordersTitle": "Order History",
  "account.ordersEmpty": "You haven't placed any orders yet.",
  "account.cancelOrder": "Cancel Order",
  "account.backToOrders": "Back to My Orders",
  "account.wishlistTitle": "My Wishlist",
  "account.wishlistEmpty": "Your wishlist is empty.",
  "account.profileTitle": "My Profile",
  "account.addressesTitle": "Saved Addresses",
  "account.passwordTitle": "Change Password",

  // Customer Service Pages
  "support.breadcrumb": "Customer Service",
  "support.customerCare": "Customer Care",
  "support.exploreRelated": "Explore Related Guides",
  "support.contact.eyebrow": "FitWear Concierge",
  "support.contact.title": "Contact Us",
  "support.contact.desc":
    "Have a question about an order, sizing, or delivery across Egypt? Review our support channels and self-service guides below.",
  "support.contact.sendBtn": "Send Message",
  "support.contact.subject": "Subject",
  "support.contact.message": "Message",
  "support.shipping.eyebrow": "Delivery Across Egypt",
  "support.shipping.title": "Shipping & Delivery",
  "support.shipping.desc":
    "View our live active delivery governorates, current shipping rates in EGP, and how orders move from checkout to delivery.",
  "support.shipping.howItWorks": "How Delivery Works",
  "support.shipping.liveRates": "Active Governorates & Shipping Costs",
  "support.shipping.searchGov": "Search governorate...",
  "support.shipping.colGovernorate": "Governorate",
  "support.shipping.colCost": "Shipping Cost",
  "support.shipping.colEstimate": "Estimated Delivery",
  "support.returns.eyebrow": "Order Care",
  "support.returns.title": "Returns & Exchanges",
  "support.returns.desc":
    "Understand how online order cancellation works today and review the publication status of our post-delivery return and exchange policy.",
  "support.sizeGuide.eyebrow": "Fit Reference",
  "support.sizeGuide.title": "Size & Fit Guide",
  "support.sizeGuide.desc":
    "Explore FitWear's sizing categories across Men, Women, Kids, and Shoes.",
  "support.faq.eyebrow": "Help Center",
  "support.faq.title": "Frequently Asked Questions",
  "support.faq.desc":
    "Clear, verified answers about FitWear orders, live shipping rates, shopping bags, accounts, and sizing.",
  "support.faq.searchPlaceholder": "Search questions...",
  "support.faq.noResults": "No matching questions found",
  "support.faq.resetSearch": "Reset Search",

  // Footer
  "footer.shop": "Shop",
  "footer.customerService": "Customer Service",
  "footer.myAccount": "My Account",
  "footer.newsletter": "Newsletter",
  "footer.newsletterEyebrow": "Stay In Touch",
  "footer.newsletterTitle": "Join the FitWear List",
  "footer.newsletterDescription":
    "Receive seasonal lookbooks and private launch invitations.",
  "footer.newsletterPlaceholder": "Enter your email address",
  "footer.subscribe": "Subscribe",
  "footer.subscribed": "Thank you — {email} has been noted locally.",
  "footer.brandDescription":
    "Modern, curated fashion for Men, Women, and Kids across clothing, shoes, bags, and accessories.",
  "footer.rights": "© {year} FitWear – Fashion Store. All rights reserved.",
  "footer.contactUs": "Contact Us",
  "footer.shipping": "Shipping & Delivery",
  "footer.returns": "Returns & Exchanges",
  "footer.sizeGuide": "Size & Fit Guide",
  "footer.faq": "FAQs",
  "footer.shoppingBag": "Shopping Bag",
  "footer.accountDashboard": "Account Dashboard",

  // Common UI & States
  "common.loading": "Loading",
  "common.preparing": "Preparing FitWear",
  "common.retry": "Try Again",
  "common.backHome": "Back to Home",
  "common.exploreShop": "Explore Shop",
  "common.goBack": "Go Back",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.reset": "Reset",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.status": "Status",
  "common.actions": "Actions",
  "common.active": "Active",
  "common.inactive": "Inactive",

  // Admin Navigation & Pages
  "admin.nav.overview": "Dashboard Overview",
  "admin.nav.products": "Products",
  "admin.nav.categories": "Categories",
  "admin.nav.orders": "Orders",
  "admin.nav.customers": "Customers",
  "admin.nav.promotions": "Promotions",
  "admin.nav.shipping": "Shipping",
  "admin.nav.settings": "Settings",
  "admin.viewStore": "View Store",
  "admin.searchPlaceholder": "Search orders, products...",
  "admin.storeOverview": "Store Overview",
  "admin.storeOverviewDesc":
    "Live operational metrics calculated from verified Backend Orders, Products, and Categories.",
  "admin.refreshData": "Refresh Data",
  "admin.addProduct": "+ Add Product",
  "admin.kpi.confirmedRevenue": "Confirmed Revenue",
  "admin.kpi.ordersInRange": "Orders in Range",
  "admin.kpi.productsStock": "Products & Stock",
  "admin.kpi.categories": "Categories",
  "admin.recentOrders": "Recent Orders",
  "admin.viewAllOrders": "View All Orders",
  "admin.topProducts": "Top Performing Products",
  "admin.lowStockAlerts": "Low & Out-of-Stock Alerts",
  "admin.unavailableAnalytics": "Unavailable Business Analytics",
  "admin.productsTitle": "Products Management",
  "admin.categoriesTitle": "Categories Management",
  "admin.ordersTitle": "Orders Management",
  "admin.shippingTitle": "Shipping Zones",
  "admin.customersTitle": "Customers Management",
  "admin.promotionsTitle": "Discounts & Promotions",

  // Admin Settings Page
  "settings.title": "Admin Settings",
  "settings.description":
    "Manage MongoDB-persisted global store defaults, Cloudinary brand logo, and your personal browser overrides.",
  "settings.localScopeBadge": "MongoDB + Cloudinary",
  "settings.localScopeNotice":
    "Global store defaults and logo are persisted in MongoDB & Cloudinary for all visitors. Personal language/theme overrides apply only to this browser.",
  "settings.tab.branding": "Brand Identity",
  "settings.tab.language": "Language & Region",
  "settings.tab.theme": "Theme Appearance",
  "settings.tab.notifications": "Notifications",
  "settings.logo.title": "Website Logo",
  "settings.logo.subtitle":
    "Upload a PNG, WebP, JPEG, or SVG logo (max 2 MB, 40–1600px). Stored on Cloudinary and applied globally for all visitors.",
  "settings.logo.currentLight": "On Light Surface",
  "settings.logo.currentDark": "On Dark Surface",
  "settings.logo.upload": "Choose Logo File",
  "settings.logo.apply": "Save Global Logo",
  "settings.logo.cancelPreview": "Cancel Preview",
  "settings.logo.restoreDefault": "Restore Default Logo",
  "settings.logo.customActive": "Global Cloudinary Logo Active",
  "settings.logo.defaultActive": "Official FitWear Logo",
  "settings.language.title": "Store Default Language (Global)",
  "settings.language.subtitle":
    "Persisted in MongoDB. New visitors automatically receive this language until they choose a personal preference.",
  "settings.language.personalTitle": "Your Personal Browser Language Override",
  "settings.language.useDefault": "Use Store Default",
  "settings.language.english": "English",
  "settings.language.englishDesc": "Left-to-Right (LTR) layout",
  "settings.language.arabic": "العربية (Arabic)",
  "settings.language.arabicDesc": "Right-to-Left (RTL) layout",
  "settings.theme.title": "Store Default Theme (Global)",
  "settings.theme.subtitle":
    "Persisted in MongoDB for new visitors. Individual visitors can override their theme locally in their browser.",
  "settings.theme.personalTitle": "Your Personal Browser Theme Override",
  "settings.theme.light": "Light Mode",
  "settings.theme.lightDesc": "Signature Off-White, Warm Beige & Gold",
  "settings.theme.dark": "Dark Mode",
  "settings.theme.darkDesc": "Refined Charcoal, Obsidian & Gold",
  "settings.theme.system": "System",
  "settings.theme.systemDesc": "Matches your device appearance automatically",
  "settings.notifications.title": "UI Notification Preferences",
  "settings.notifications.subtitle":
    "Control in-app Toast feedback categories. Critical validation and server error alerts are always displayed.",
  "settings.notifications.backendNote":
    "These preferences are persisted in MongoDB and control in-app Toast categories. Email, SMS, and web-push delivery require external providers not yet configured.",
  "settings.notifications.orders": "Order Activity Feedback",
  "settings.notifications.ordersDesc":
    "Confirmations when orders are placed, cancelled, or updated.",
  "settings.notifications.cart": "Cart & Stock Feedback",
  "settings.notifications.cartDesc":
    "Toasts when items are added, removed, cleared, or stock-adjusted.",
  "settings.notifications.account": "Account & Session Feedback",
  "settings.notifications.accountDesc":
    "Sign-in, registration, and sign-out confirmation notices.",
  "settings.notifications.admin": "Admin Action Feedback",
  "settings.notifications.adminDesc":
    "Confirmation toasts for product, category, order, and shipping updates.",
  "settings.resetAll": "Reset Personal Overrides",

  // Footer Legal & Region
  "footer.privacy": "Privacy Policy",
  "footer.terms": "Terms of Service",
  "footer.regionCurrency": "Egypt · EGP",
  "nav.pricesInEgp": "Prices in EGP · Egypt",

  // Validation Messages
  "validation.fullNameRequired": "Full name is required.",
  "validation.fullNameMin": "Full name must be at least {min} characters.",
  "validation.emailRequired": "Email address is required.",
  "validation.emailInvalid": "Please enter a valid email address.",
  "validation.phoneRequired": "Egyptian mobile phone number is required.",
  "validation.phoneInvalid":
    "Enter a valid Egyptian mobile number (e.g. 01012345678 or +201012345678).",
  "validation.passwordRequired": "Password is required.",
  "validation.passwordMin": "Password must be at least 8 characters.",
  "validation.currentPasswordRequired": "Current password is required.",
  "validation.newPasswordRequired": "New password is required.",
  "validation.newPasswordSame":
    "New password must differ from your current password.",
  "validation.confirmPasswordRequired": "Please confirm your password.",
  "validation.passwordsMismatch": "Passwords do not match.",
  "validation.termsRequired":
    "You must agree to the Terms & Conditions to continue.",
  "validation.governorateRequired": "Please select a governorate.",
  "validation.cityRequired": "City or area is required.",
  "validation.streetRequired": "Street address is required.",
  "validation.buildingRequired": "Building number is required.",
  "validation.addressLabelRequired":
    "Address label is required (e.g. Home, Office).",
  "validation.subjectMin": "Please enter a subject (at least 3 characters).",
  "validation.messageMin": "Please enter a message (at least 10 characters).",
  "validation.cancelReasonMin":
    "If provided, cancellation reason must be at least 3 characters.",
  "validation.productNameMin": "Product name must be at least 2 characters.",
  "validation.productDescMin":
    "Product description must be at least 5 characters.",
  "validation.categoryRequired": "Please select at least one category.",
  "validation.variantRequired": "At least one product variant is required.",
  "validation.variantFieldsRequired":
    "Every variant must include a size, color, non-negative stock, and positive price.",
  "validation.shippingCostInvalid": "Shipping cost must be 0 or greater.",
  "validation.estimatedDeliveryRequired":
    "Estimated delivery timeframe is required.",

  // Toast Notifications (Auth, Cart, Checkout, Account, Contact, Admin)
  "toast.signedInTitle": "Signed In",
  "toast.signedInMsg": "Welcome back, {name}.",
  "toast.signInFailed": "Unable to sign in right now. Please try again.",
  "toast.accountCreatedTitle": "Account Created",
  "toast.accountCreatedMsg":
    "Account created for {email}. Please sign in to continue.",
  "toast.registerFailed":
    "Something went wrong while creating your account. Please try again.",
  "toast.signedOutTitle": "Signed Out",
  "toast.signedOutMsg": "You have been signed out.",
  "toast.signOutFailed": "Unable to sign out right now. Please try again.",
  "toast.orderCancelledTitle": "Order Cancelled",
  "toast.orderCancelledMsg": "Order {orderNumber} has been cancelled.",
  "toast.orderPlacedTitle": "Order Confirmed",
  "toast.orderPlacedMsg": "Order {orderNumber} has been placed successfully.",
  "toast.contactIncompleteTitle": "Incomplete Form",
  "toast.contactIncompleteMsg":
    "Please review the highlighted fields before continuing.",
  "toast.contactUnavailableTitle": "Submission Unavailable",
  "toast.contactUnavailableMsg":
    "Online message submission is not yet connected to a support backend. No message was sent.",
  "toast.productDeletedTitle": "Product Deleted",
  "toast.productDeletedMsg": "Deleted product \"{name}\".",
  "toast.productSavedTitle": "Product Saved",
  "toast.productCreatedMsg": "Created product \"{name}\".",
  "toast.productUpdatedMsg": "Updated product \"{name}\".",
  "toast.categorySavedTitle": "Category Saved",
  "toast.categoryDeletedTitle": "Category Deleted",
  "toast.categoryDeletedMsg": "Deleted category \"{name}\".",
  "toast.shippingSavedTitle": "Shipping Zone Saved",
  "toast.shippingDeletedTitle": "Shipping Zone Deleted",
  "toast.shippingDeletedMsg": "Deleted shipping zone \"{name}\".",
  "toast.orderUpdatedTitle": "Order Updated",

  // Order Statuses & Descriptions
  "orderStatus.all": "All Statuses",
  "orderStatus.pending": "Pending",
  "orderStatus.approved": "Approved",
  "orderStatus.processing": "Processing",
  "orderStatus.shipped": "Shipped",
  "orderStatus.delivered": "Delivered",
  "orderStatus.cancelled": "Cancelled",
  "orderStatus.rejected": "Rejected",
  "orderStatus.desc.pending":
    "Your order has been received and is awaiting review and approval.",
  "orderStatus.desc.approved":
    "Your order has been approved and inventory has been reserved for preparation.",
  "orderStatus.desc.processing":
    "Your order is being prepared and packed for dispatch.",
  "orderStatus.desc.shipped": "Your order has been handed over for delivery.",
  "orderStatus.desc.delivered": "Your order has been marked as delivered.",
  "orderStatus.desc.cancelled": "This order has been cancelled.",
  "orderStatus.desc.rejected": "This order was rejected during review.",

  // Support: Shipping Lifecycle
  "support.shipping.step1Title": "Order Placed (Pending)",
  "support.shipping.step1Desc":
    "Your shipping governorate and live delivery rate are recorded when you confirm checkout.",
  "support.shipping.step2Title": "Review & Approval",
  "support.shipping.step2Desc":
    "Our store team approves the order and reserves your selected variant stock.",
  "support.shipping.step3Title": "Processing & Dispatch",
  "support.shipping.step3Desc":
    "Your pieces are prepared and packed, then transitioned to Shipped once handed over for delivery.",
  "support.shipping.step4Title": "Delivered",
  "support.shipping.step4Desc":
    "Track each status milestone directly in My Account → My Orders.",
  "support.shipping.liveBadge": "Live API",
  "support.shipping.noZonesTitle": "No Active Shipping Zones Available",
  "support.shipping.noZonesDesc":
    "There are currently no active delivery governorates configured in the store. Please check back shortly.",
  "support.shipping.confirmedAtCheckout": "Confirmed at checkout",
  "support.shipping.readyTitle": "Ready to Order?",
  "support.shipping.readyDesc":
    "Your exact shipping rate is calculated automatically when you select your governorate at checkout.",

  // Support: Returns Policy
  "support.returns.availableNow": "Available Online Now",
  "support.returns.cancelPendingTitle": "Cancelling a Pending Order",
  "support.returns.verifiedBadge": "Verified Store Feature",
  "support.returns.cancelPendingDesc":
    "Order cancellation before fulfillment is separate from returning a delivered order. While your order is in Pending status, you can cancel it directly from your FitWear account before it is approved and stock is reserved.",
  "support.returns.step1Title": "1. Open My Orders",
  "support.returns.step1Desc":
    "Sign in and visit My Account → My Orders to view your recent orders.",
  "support.returns.step2Title": "2. Select Pending Order",
  "support.returns.step2Desc":
    "Open the order details page. Orders in Pending status display a Cancel Order action.",
  "support.returns.step3Title": "3. After Approval",
  "support.returns.step3Desc":
    "Once Approved, Processing, Shipped, or Delivered, online customer cancellation is no longer available.",
  "support.returns.pendingBadge": "Pending Business Approval",
  "support.returns.pendingHeading":
    "Official Post-Delivery Returns & Exchanges Policy Under Review",
  "support.returns.pendingNotice":
    "FitWear's formal legal and operational terms for returning or exchanging delivered items have not yet been finalized in this release. The sections below outline the policy structure awaiting approved business terms—no unapproved return guarantees are made.",
  "support.returns.structureTitle": "Post-Delivery Policy Structure",
  "support.returns.pendingReview": "Pending Review",
  "support.returns.card1Title": "Return Eligibility Window",
  "support.returns.card1Desc":
    "The official number of days after delivery during which items may be returned is awaiting final business approval.",
  "support.returns.card2Title": "Condition of Returned Items",
  "support.returns.card2Desc":
    "Final guidelines regarding unworn condition, original tags, packaging, and hygiene exclusions are pending business approval.",
  "support.returns.card3Title": "Size & Color Exchanges",
  "support.returns.card3Desc":
    "The official exchange workflow and shipping fee responsibility for size or color swaps are pending business approval.",
  "support.returns.card4Title": "Refund Method & Processing Time",
  "support.returns.card4Desc":
    "Approved refund methods, inspection steps, and processing timelines will be published here once finalized by FitWear management.",

  // Support: Size Guide
  "support.sizeGuide.pendingBadge": "Sizing Data Pending",
  "support.sizeGuide.pendingHeading":
    "Official Garment & Footwear Measurements Awaiting Approval",
  "support.sizeGuide.pendingDesc":
    "The tables below display the size labels used across FitWear departments. Exact centimeter and inch measurements are awaiting approved production specifications.",
  "support.sizeGuide.awaitingData": "Awaiting approved sizing data",

  // Support: FAQ Categories & Items
  "support.faq.cat.all": "All Topics",
  "support.faq.cat.orders": "Orders & Lifecycle",
  "support.faq.cat.shipping": "Shipping & Delivery",
  "support.faq.cat.cart": "Shopping Bag & Stock",
  "support.faq.cat.account": "Account & Security",
  "support.faq.cat.returns-sizing": "Returns & Sizing",
  "support.faq.q.order-lifecycle":
    "How does an order move from placement to delivery?",
  "support.faq.a.order-lifecycle":
    "Once placed at checkout, your order begins in Pending status. Our team reviews and approves it (at which point variant stock is reserved), moves it into Processing for preparation, updates it to Shipped when dispatched, and marks it Delivered upon arrival.",
  "support.faq.q.cancel-order": "Can I cancel my order after placing it?",
  "support.faq.a.cancel-order":
    "You can cancel an order directly from your Account → My Orders page while its status is still Pending. Once an order has been Approved or moved further in fulfillment, online customer cancellation is no longer available.",
  "support.faq.q.track-order": "Where can I check my order status?",
  "support.faq.a.track-order":
    "Sign in and visit My Account → My Orders to view your full order history, status updates, ordered variants, shipping address, and breakdown of totals.",
  "support.faq.q.shipping-rates": "How are shipping costs calculated?",
  "support.faq.a.shipping-rates":
    "Shipping rates are determined by your selected Egyptian governorate using our live Shipping Zones configured in the store. You can view all active governorates and rates on the Shipping & Delivery page before checking out.",
  "support.faq.q.delivery-areas": "Which governorates do you deliver to?",
  "support.faq.a.delivery-areas":
    "Delivery is available for every active Egyptian governorate listed on our Shipping & Delivery page and selectable during Checkout.",
  "support.faq.q.guest-cart":
    "Can I browse and add items to my bag without an account?",
  "support.faq.a.guest-cart":
    "Yes. You can browse the catalog and add products to your local shopping bag as a guest. When you sign in, your guest bag items are automatically merged into your account bag (respecting current variant stock).",
  "support.faq.q.variant-pricing":
    "Why can prices or availability differ between sizes or colors?",
  "support.faq.a.variant-pricing":
    "Each product variant (size and color combination) has its own live price and stock count maintained by the store. Selecting a variant on the product page immediately displays its exact price and stock availability.",
  "support.faq.q.register-signin":
    "Do I need to sign in after creating a new account?",
  "support.faq.a.register-signin":
    "Yes. Creating an account registers your profile (name, email, phone number, and password). After registration succeeds, sign in on the Login page to start your authenticated session.",
  "support.faq.q.session-security": "How is my account session kept secure?",
  "support.faq.a.session-security":
    "Your session is managed using secure HttpOnly cookies issued by the server. Authentication tokens are never stored in browser localStorage.",
  "support.faq.q.returns-policy-status":
    "What is the policy for returning or exchanging a delivered order?",
  "support.faq.a.returns-policy-status":
    "Official post-delivery return and exchange terms are currently pending final business approval. Please check the Returns & Exchanges page for the latest published policy status. For Pending orders not yet approved, you can cancel directly from My Orders.",
  "support.faq.q.sizing-measurements":
    "Where can I find garment and shoe measurements?",
  "support.faq.a.sizing-measurements":
    "Visit our Size & Fit Guide to view the available size labels for Men, Women, Kids, and Shoes. Official centimeter/inch measurement charts are currently awaiting approved sizing data from our production team.",

  // Account Addresses
  "account.addresses.desc":
    "Manage your saved Egyptian delivery addresses in this browser for quicker entry.",
  "account.addresses.addNew": "+ Add Address",
  "account.addresses.emptyTitle": "No saved addresses yet",
  "account.addresses.emptyDesc":
    "Add a home or office delivery address in Egypt for faster checkout.",
  "account.addresses.defaultBadge": "Default",
  "account.addresses.setDefault": "Set as Default",
  "account.addresses.modalAddTitle": "Add New Address",
  "account.addresses.modalEditTitle": "Edit Address",
  "account.addresses.labelField": "Address Label",
  "account.addresses.makeDefault": "Set as my default delivery address",
  "account.addresses.deleteTitle": "Delete Address",
  "account.addresses.deleteConfirm":
    "Are you sure you want to remove this saved address?",

  // Admin Table Columns, Forms & Order Details
  "admin.col.product": "Product",
  "admin.col.category": "Category",
  "admin.col.price": "Price",
  "admin.col.stock": "Stock",
  "admin.col.status": "Status",
  "admin.col.actions": "Actions",
  "admin.col.slug": "Slug",
  "admin.col.parent": "Parent",
  "admin.col.sortOrder": "Sort Order",
  "admin.col.orderNumber": "Order Number",
  "admin.col.customer": "Customer",
  "admin.col.items": "Items",
  "admin.col.total": "Total",
  "admin.col.date": "Date",
  "admin.col.governorate": "Governorate",
  "admin.col.shippingCost": "Shipping Cost",
  "admin.col.estimatedDelivery": "Estimated Delivery",
  "admin.categories.addBtn": "+ Add Category",
  "admin.categories.createTitle": "Create Category",
  "admin.categories.editTitle": "Edit Category",
  "admin.categories.nameLabel": "Category Name",
  "admin.categories.descLabel": "Description",
  "admin.categories.parentLabel": "Parent Category",
  "admin.categories.parentNone": "None (Top-Level Category)",
  "admin.categories.imageLabel": "Category Image URL (Optional)",
  "admin.categories.sortLabel": "Sort Order",
  "admin.categories.deleteTitle": "Delete Category",
  "admin.shipping.addBtn": "+ Add Shipping Zone",
  "admin.shipping.createTitle": "Add Shipping Zone",
  "admin.shipping.editTitle": "Edit Shipping Zone",
  "admin.shipping.costLabel": "Shipping Cost (EGP)",
  "admin.shipping.estimateLabel": "Estimated Delivery",
  "admin.shipping.deleteTitle": "Delete Shipping Zone",
  "admin.productForm.createTitle": "Add New Product",
  "admin.productForm.editTitle": "Edit Product",
  "admin.productForm.basicInfo": "Basic Information",
  "admin.productForm.nameLabel": "Product Name",
  "admin.productForm.descLabel": "Description",
  "admin.productForm.categoriesLabel": "Categories",
  "admin.productForm.variantsTitle": "Product Variants",
  "admin.productForm.addVariant": "+ Add Variant",
  "admin.productForm.imagesTitle": "Product Images",
  "admin.productForm.saveProduct": "Save Product",
  "admin.productForm.createProduct": "Create Product",
  "admin.orderDetails.title": "Order Details",
  "admin.orderDetails.backToOrders": "Back to Orders",
  "admin.orderDetails.customerInfo": "Customer Information",
  "admin.orderDetails.shippingInfo": "Shipping Address",
  "admin.orderDetails.orderItems": "Order Items",
  "admin.orderDetails.actionsTitle": "Fulfillment Actions",
  "admin.orderDetails.approve": "Approve Order",
  "admin.orderDetails.reject": "Reject Order",
  "admin.orderDetails.process": "Start Processing",
  "admin.orderDetails.ship": "Mark as Shipped",
  "admin.orderDetails.deliver": "Mark as Delivered",
  "admin.orderDetails.noActions":
    "No further status transitions are available for this order.",

  // Announcement Bar
  "announcement.freeShipping.text":
    "Complimentary delivery across Egypt on orders over",
  "announcement.freeShipping.highlight": "2,000 EGP",
  "announcement.newSeason.text": "New Season Arrivals — Curated fashion for",
  "announcement.newSeason.highlight": "Women, Men & Kids",
  "announcement.easyReturns.text": "Shop with confidence — Easy",
  "announcement.easyReturns.highlight": "14-day returns & exchanges",
  "announcement.accessories.text":
    "Discover timeless Shoes, Bags & Accessories starting from",
  "announcement.accessories.highlight": "650 EGP",

  // Live Category & Product Empty / Error States
  "catalog.unavailableEyebrow": "Catalog Unavailable",
  "catalog.categoryLoadError": "Unable to Load Category",
  "catalog.categoryNotFoundEyebrow": "404 · Category Not Found",
  "catalog.categoryNotFoundTitle": "Collection Unavailable",
  "catalog.categoryNotFoundDesc":
    "We couldn't find an active FitWear category matching \"{slug}\". Explore our full storefront to discover available collections.",
  "catalog.shopAllCollections": "Shop All Collections",
  "catalog.productLoadError": "Unable to Load Product",
  "catalog.productNotFoundEyebrow": "404 · Product Not Found",
  "catalog.productNotFoundTitle": "Piece Unavailable",
  "catalog.productNotFoundDesc":
    "We couldn't find an active FitWear piece matching \"{slug}\". Browse our full collection to explore available styles.",

  // Wishlist (Phase 14.6)
  "wishlist.syncedAccount": "Synced to Account",
  "wishlist.savedLocally": "Saved in Browser",
  "wishlist.clearAction": "Clear Wishlist",
  "wishlist.addedToast": "Saved to your wishlist.",
  "wishlist.removedToast": "Removed from your wishlist.",
  "wishlist.clearedToast": "Your wishlist has been cleared.",
  "wishlist.loadErrorTitle": "Unable to Load Wishlist",
  "wishlist.migrationErrorTitle": "Guest Wishlist Sync Incomplete",
  "wishlist.migrationErrorMsg":
    "Some items from your guest wishlist could not be synced. Retry to finish syncing without duplicates.",
  "wishlist.retrySync": "Retry Sync",
  "wishlist.unavailableTitle": "Unavailable Saved Items",
  "wishlist.unavailableDesc":
    "These items are no longer active in our catalog. You can remove them from your wishlist.",
  "wishlist.unavailableProduct": "Unavailable Product",

  // Customer Notifications (Phase 14.8)
  "account.nav.notifications": "Notifications",
  "notifications.bell.label": "Notifications",
  "notifications.bell.unreadLabel": "Notifications, {count} unread",
  "notifications.dropdown.title": "Notifications",
  "notifications.dropdown.markAllRead": "Mark all read",
  "notifications.dropdown.viewAll": "View all notifications",
  "notifications.dropdown.emptyTitle": "You're all caught up",
  "notifications.dropdown.emptyDescription":
    "Updates about your orders and account activity will appear here.",
  "notifications.dropdown.loading": "Loading notifications…",
  "notifications.dropdown.errorTitle": "Unable to load notifications",
  "notifications.dropdown.retry": "Retry",
  "notifications.item.markRead": "Mark as read",
  "notifications.item.delete": "Delete notification",
  "notifications.item.unreadBadge": "Unread",
  "notifications.item.viewDetails": "View details",
  "notifications.page.eyebrow": "Account Updates",
  "notifications.page.title": "Notifications",
  "notifications.page.subtitle":
    "Stay updated on your orders, delivery progress, and important account updates in real time.",
  "notifications.page.unreadSummary": "{count} unread",
  "notifications.page.allReadSummary": "All caught up",
  "notifications.page.filterAll": "All",
  "notifications.page.filterUnread": "Unread",
  "notifications.page.filterRead": "Read",
  "notifications.page.loadMore": "Load More",
  "notifications.page.loadingMore": "Loading…",
  "notifications.page.clearAll": "Clear All",
  "notifications.page.clearConfirmTitle": "Clear all notifications?",
  "notifications.page.clearConfirmMessage":
    "This will permanently remove all notifications from your account inbox. This action cannot be undone.",
  "notifications.page.clearConfirmAction": "Clear All",
  "notifications.page.clearCancelAction": "Cancel",
  "notifications.page.emptyAllTitle": "No notifications yet",
  "notifications.page.emptyAllDescription":
    "When you place an order or its status changes, updates will appear here automatically.",
  "notifications.page.emptyUnreadTitle": "No unread notifications",
  "notifications.page.emptyUnreadDescription":
    "You have read all of your latest FitWear updates.",
  "notifications.page.emptyReadTitle": "No read notifications",
  "notifications.page.emptyReadDescription":
    "Notifications you have already reviewed will appear here.",
  "notifications.page.liveStatus": "Live updates connected",
  "notifications.page.offlineStatus": "Reconnecting live updates…",
  "notifications.toast.markedAllRead": "All notifications marked as read.",
  "notifications.toast.deleted": "Notification removed.",
  "notifications.toast.clearedAll": "All notifications cleared.",
  "notifications.toast.actionFailed":
    "Unable to update notifications right now. Please try again.",
  "notifications.time.justNow": "Just now",
  "notifications.time.minutesAgo": "{count}m ago",
  "notifications.time.hoursAgo": "{count}h ago",
  "notifications.time.daysAgo": "{count}d ago",
  "notifications.fallback.title": "FitWear Update",
  "notifications.fallback.message": "You have a new update on your FitWear account.",
  "notifications.orderPlaced.title": "Order Placed",
  "notifications.orderPlaced.message":
    "Your order {orderNumber} has been received and is awaiting review.",
  "notifications.orderApproved.title": "Order Approved",
  "notifications.orderApproved.message":
    "Your order {orderNumber} has been approved and stock is reserved.",
  "notifications.orderRejected.title": "Order Rejected",
  "notifications.orderRejected.message":
    "Your order {orderNumber} could not be approved.",
  "notifications.orderProcessing.title": "Order Processing",
  "notifications.orderProcessing.message":
    "Your order {orderNumber} is now being prepared for dispatch.",
  "notifications.orderShipped.title": "Order Shipped",
  "notifications.orderShipped.message":
    "Your order {orderNumber} has been handed over for delivery.",
  "notifications.orderDelivered.title": "Order Delivered",
  "notifications.orderDelivered.message":
    "Your order {orderNumber} has been delivered.",
  "notifications.orderCancelled.title": "Order Cancelled",
  "notifications.orderCancelled.message":
    "Order {orderNumber} has been cancelled.",
  "notifications.adminNewOrder.title": "New Customer Order",
  "notifications.adminNewOrder.message":
    "New order {orderNumber} placed ({totalPrice} EGP).",
  "notifications.adminOrderCancelled.title": "Customer Cancelled Order",
  "notifications.adminOrderCancelled.message":
    "Order {orderNumber} was cancelled by the customer.",
  "notifications.adminNewCustomer.title": "New Customer Registered",
  "notifications.adminNewCustomer.message":
    "{customerName} created a new FitWear customer account.",
  "notifications.adminLowStock.title": "Low Inventory Alert",
  "notifications.adminLowStock.message":
    "{productName} ({sku}) has only {stock} unit(s) remaining.",
  "notifications.adminOutOfStock.title": "Product Out of Stock",
  "notifications.adminOutOfStock.message":
    "{productName} ({sku}) is now out of stock.",

  // Admin Notifications (Phase 14.9)
  "admin.nav.notifications": "Notifications",
  "admin.notifications.title": "Admin Notifications",
  "admin.notifications.subtitle":
    "Real-time store alerts for new orders, cancellations, inventory thresholds, and new customer registrations.",
  "admin.notifications.dropdownTitle": "Store Alerts",
  "admin.notifications.viewAll": "View all admin notifications",
  "admin.notifications.emptyTitle": "No store alerts right now",
  "admin.notifications.emptyDescription":
    "New orders, cancellations, low stock alerts, and customer registrations will appear here live.",
  "admin.notifications.typeAll": "All Types",
  "admin.notifications.typeOrders": "Orders",
  "admin.notifications.typeInventory": "Inventory",
  "admin.notifications.typeCustomers": "Customers",
  "admin.notifications.badge.newOrder": "New Order",
  "admin.notifications.badge.orderCancelled": "Cancelled",
  "admin.notifications.badge.newCustomer": "New Customer",
  "admin.notifications.badge.lowStock": "Low Stock",
  "admin.notifications.badge.outOfStock": "Out of Stock",
} as const;

export type TranslationKey = keyof typeof EN_DICTIONARY;

export const AR_DICTIONARY: Record<TranslationKey, string> = {
  // Navigation & Header
  "nav.home": "الرئيسية",
  "nav.shop": "المتجر",
  "nav.men": "رجالي",
  "nav.women": "حريمي",
  "nav.kids": "أطفال",
  "nav.shoes": "أحذية",
  "nav.bags": "حقائب",
  "nav.accessories": "إكسسوارات",
  "nav.shopAll": "كل المنتجات",
  "nav.openMenu": "فتح القائمة",
  "nav.openSearch": "فتح البحث",
  "nav.accountMenu": "قائمة الحساب",
  "nav.myAccount": "حسابي",
  "nav.myOrders": "طلباتي",
  "nav.myWishlist": "المفضلة",
  "nav.adminDashboard": "لوحة التحكم",
  "nav.signIn": "تسجيل الدخول",
  "nav.createAccount": "إنشاء حساب",
  "nav.signOut": "تسجيل الخروج",
  "nav.signingOut": "جارٍ تسجيل الخروج...",
  "nav.checkingSession": "جارٍ التحقق من الجلسة...",
  "nav.searchPlaceholder": "ابحث عن ملابس، أحذية، حقائب...",
  "nav.popularSearches": "عمليات البحث الشائعة",
  "nav.searchAction": "بحث",
  "nav.close": "إغلاق",

  // Homepage
  "home.hero.eyebrow": "الموسم الجديد · إصدار 2026",
  "home.hero.headline": "أناقة متقنة لحياة عصرية",
  "home.hero.description":
    "تصاميم راقية من الكتان الطبيعي والصوف المتماسك والجلد الفاخر — مصممة للنساء والرجال والأطفال لكل مناسبة.",
  "home.hero.primaryCta": "تسوق الآن",
  "home.hero.secondaryCta": "استكشف المجموعات",
  "home.hero.caption": "مجموعة التفصيل العصري · تبدأ من 1,350 ج.م",
  "home.hero.atelier": "أتيليه فيت وير",
  "home.hero.highlight1Label": "الأقسام",
  "home.hero.highlight1Value": "حريمي · رجالي · أطفال",
  "home.hero.highlight2Label": "الفئات",
  "home.hero.highlight2Value": "ملابس · أحذية · حقائب",
  "home.hero.highlight3Label": "التوصيل",
  "home.hero.highlight3Value": "لجميع محافظات مصر",

  "home.categories.eyebrow": "أقسام مختارة",
  "home.categories.title": "تسوق حسب القسم",
  "home.categories.description":
    "استكشف مجموعاتنا المصممة بعناية لجميع أساسيات خزانتك.",
  "home.categories.shopNow": "تسوق الآن",

  "home.newArrivals.eyebrow": "وصل حديثاً",
  "home.newArrivals.title": "أحدث القطع",
  "home.newArrivals.description":
    "قطع موسمية جديدة بخامات طبيعية وقصّات نظيفة وألوان محايدة متناسقة.",
  "home.newArrivals.viewAll": "عرض الكل",
  "home.newArrivals.errorTitle": "تعذر تحميل أحدث القطع",
  "home.newArrivals.empty": "لا توجد قطع جديدة متاحة حالياً.",

  "home.promo.eyebrow": "اختيارات الموسم",
  "home.promo.headline": "طبقات أنيقة بدرجات محايدة",
  "home.promo.description":
    "اكتشف المعاطف المتقنة وقطع الكتان المريحة والإكسسوارات الجلدية المصممة للإطلالة اليومية العصرية.",
  "home.promo.cta": "تسوق المجموعة",

  "home.bestSellers.eyebrow": "الأكثر طلباً",
  "home.bestSellers.title": "الأكثر مبيعاً",
  "home.bestSellers.description":
    "قطع أساسية مميزة يفضلها عملاؤنا لجودتها وتفاصيلها الدقيقة.",

  "home.featured.eyebrow": "المجموعة المميزة",
  "home.featured.title": "محايدات الأتيليه",
  "home.featured.description":
    "تناغم هادئ بين البيج الدافئ والأبيض العاجي والفحمي العميق لتنسيقات سهلة طوال العام.",
  "home.featured.cta": "استكشف المجموعة",

  "home.why.eyebrow": "معيار فيت وير",
  "home.why.title": "لماذا فيت وير",
  "home.why.qualityTitle": "جودة عالية",
  "home.why.qualityDesc": "خامات مختارة بعناية وتفصيل دقيق يدوم طويلاً.",
  "home.why.secureTitle": "تسوق آمن",
  "home.why.secureDesc":
    "جلسات محمية بملفات تعريف ارتباط HttpOnly وتحقق شفاف من الطلبات.",
  "home.why.returnsTitle": "مرونة في الطلبات",
  "home.why.returnsDesc":
    "يمكنك إلغاء الطلبات قيد الانتظار مباشرة من حسابك قبل التجهيز.",
  "home.why.deliveryTitle": "توصيل موثوق",
  "home.why.deliveryDesc":
    "مناطق شحن مباشرة ومراحل متابعة واضحة لجميع محافظات مصر.",

  "home.newsletter.eyebrow": "دعوات خاصة",
  "home.newsletter.title": "انضم إلى نشرة فيت وير",
  "home.newsletter.description":
    "احصل على أحدث الإطلالات الموسمية ومعاينات المجموعات الجديدة ونصائح التنسيق.",

  // Product Card & Product Details
  "product.quickAdd": "إضافة سريعة",
  "product.added": "تمت الإضافة",
  "product.outOfStock": "غير متوفر",
  "product.inStock": "متوفر",
  "product.lowStock": "متبقي {count} فقط",
  "product.color": "اللون",
  "product.size": "المقاس",
  "product.quantity": "الكمية",
  "product.addToCart": "أضف إلى الحقيبة",
  "product.buyNow": "اشترِ الآن",
  "product.addToWishlist": "حفظ في المفضلة",
  "product.inWishlist": "محفوظ في المفضلة",
  "product.selectVariant": "اختر اللون والمقاس للمتابعة.",
  "product.sku": "رمز المنتج",
  "product.description": "الوصف",
  "product.details": "تفاصيل المنتج",
  "product.materialsCare": "الخامات والعناية",
  "product.shippingReturns": "الشحن والاسترجاع",
  "product.relatedTitle": "قد يعجبك أيضاً",
  "product.relatedEyebrow": "أكمل الإطلالة",

  // Shop & Filters
  "shop.eyebrow": "مجموعة فيت وير",
  "shop.title": "تسوق جميع القطع",
  "shop.description":
    "استكشف كتالوجنا الموسمي الكامل للرجال والنساء والأطفال والأحذية والحقائب والإكسسوارات.",
  "shop.searchPlaceholder": "ابحث عن المنتجات...",
  "shop.sortLabel": "ترتيب حسب",
  "shop.sortNewest": "الأحدث",
  "shop.sortOldest": "الأقدم",
  "shop.sortPriceAsc": "السعر: من الأقل للأعلى",
  "shop.sortPriceDesc": "السعر: من الأعلى للأقل",
  "shop.filters": "التصفية",
  "shop.clearFilters": "مسح جميع الفلاتر",
  "shop.applyFilters": "تطبيق الفلاتر",
  "shop.showingCount": "عرض {count} من أصل {total} قطعة",
  "shop.noResultsEyebrow": "لا توجد نتائج",
  "shop.noResultsTitle": "لم نتمكن من العثور على قطع مطابقة",
  "shop.noResultsDesc":
    "جرب تعديل كلمات البحث أو نطاق السعر أو الفلاتر المختارة لاستكشاف المزيد من مجموعة فيت وير.",
  "shop.filterCategory": "القسم",
  "shop.filterPrice": "نطاق السعر (ج.م)",
  "shop.filterSize": "المقاس",
  "shop.filterColor": "اللون",
  "shop.filterInStock": "المتوفر فقط",
  "shop.filterOnSale": "العروض فقط",

  // Cart Drawer & Cart Page
  "cart.title": "حقيبة التسوق",
  "cart.eyebrow": "اختياراتك",
  "cart.itemSingular": "قطعة",
  "cart.itemPlural": "قطع",
  "cart.emptyTitle": "حقيبة التسوق فارغة",
  "cart.emptyDescription":
    "تصفح مجموعاتنا الموسمية لإضافة قطع مميزة إلى حقيبة التسوق.",
  "cart.continueShopping": "مواصلة التسوق",
  "cart.remove": "إزالة",
  "cart.clearBag": "إفراغ الحقيبة",
  "cart.size": "المقاس {size}",
  "cart.each": "{price} للقطعة",
  "cart.savings": "التوفير",
  "cart.subtotal": "المجموع الفرعي",
  "cart.orderSummary": "ملخص الطلب",
  "cart.total": "الإجمالي",
  "cart.shippingNote": "يتم احتساب تكلفة الشحن عند إتمام الطلب حسب المحافظة.",
  "cart.checkout": "إتمام الطلب",
  "cart.proceedToCheckout": "المتابعة لإتمام الطلب",
  "cart.checkoutUnavailable": "إتمام الطلب غير متاح",
  "cart.viewCart": "عرض الحقيبة",
  "cart.added": "تمت الإضافة",
  "cart.unavailableBanner":
    "يوجد {count} منتج غير متاح حالياً. يرجى المراجعة قبل إتمام الطلب.",

  // Checkout
  "checkout.eyebrow": "إتمام الطلب",
  "checkout.title": "أكمل طلبك",
  "checkout.description":
    "راجع عنوان الشحن وتكلفة التوصيل والقطع المختارة قبل تأكيد الطلب.",
  "checkout.step1": "عنوان الشحن",
  "checkout.step2": "مراجعة الطلب",
  "checkout.step3": "التأكيد",
  "checkout.fullName": "الاسم الكامل",
  "checkout.phone": "رقم الهاتف",
  "checkout.governorate": "المحافظة",
  "checkout.cityArea": "المدينة / المنطقة",
  "checkout.street": "اسم الشارع",
  "checkout.building": "رقم المبنى",
  "checkout.apartment": "الشقة / الدور (اختياري)",
  "checkout.notes": "ملاحظات التوصيل (اختياري)",
  "checkout.back": "رجوع",
  "checkout.continue": "متابعة",
  "checkout.placeOrder": "تأكيد الطلب",
  "checkout.placingOrder": "جارٍ تأكيد الطلب...",
  "checkout.successEyebrow": "تم تأكيد الطلب",
  "checkout.successTitle": "شكراً لطلبك من فيت وير",
  "checkout.orderNumber": "رقم الطلب",
  "checkout.shippingCost": "الشحن",

  // Authentication
  "auth.loginEyebrow": "حساب فيت وير",
  "auth.loginTitle": "مرحباً بعودتك",
  "auth.loginDesc":
    "سجل دخولك للوصول إلى قائمة المفضلة وسجل طلباتك وإتمام الطلب بسرعة.",
  "auth.registerEyebrow": "انضم إلى فيت وير",
  "auth.registerTitle": "إنشاء حساب",
  "auth.registerDesc":
    "استمتع باختيارات موسمية مميزة وإتمام طلب أسرع داخل مصر وحفظ تفضيلاتك.",
  "auth.email": "البريد الإلكتروني",
  "auth.password": "كلمة المرور",
  "auth.confirmPassword": "تأكيد كلمة المرور",
  "auth.fullName": "الاسم الكامل",
  "auth.phone": "رقم الهاتف المصري",
  "auth.rememberMe": "تذكرني",
  "auth.forgotPassword": "نسيت كلمة المرور؟",
  "auth.signInBtn": "تسجيل الدخول",
  "auth.signingIn": "جارٍ تسجيل الدخول...",
  "auth.createAccountBtn": "إنشاء حساب",
  "auth.creatingAccount": "جارٍ إنشاء الحساب...",
  "auth.continueAsGuest": "المتابعة كزائر",
  "auth.or": "أو",
  "auth.noAccount": "جديد في فيت وير؟",
  "auth.haveAccount": "لديك حساب بالفعل؟",
  "auth.agreeTerms": "أوافق على الشروط والأحكام",
  "auth.forgotTitle": "استعادة كلمة المرور",
  "auth.forgotDesc":
    "أدخل البريد الإلكتروني المرتبط بحسابك في فيت وير لطلب تعليمات الاستعادة.",
  "auth.sendResetLink": "إرسال رابط الاستعادة",
  "auth.backToLogin": "العودة لتسجيل الدخول",

  // Customer Account
  "account.nav.overview": "نظرة عامة",
  "account.nav.profile": "ملفي الشخصي",
  "account.nav.orders": "طلباتي",
  "account.nav.wishlist": "المفضلة",
  "account.nav.addresses": "العناوين المحفوظة",
  "account.nav.password": "تغيير كلمة المرور",
  "account.welcome": "مرحباً بعودتك، {name}",
  "account.ordersTitle": "سجل الطلبات",
  "account.ordersEmpty": "لم تقم بإجراء أي طلبات بعد.",
  "account.cancelOrder": "إلغاء الطلب",
  "account.backToOrders": "العودة إلى طلباتي",
  "account.wishlistTitle": "قائمة المفضلة",
  "account.wishlistEmpty": "قائمة المفضلة فارغة.",
  "account.profileTitle": "ملفي الشخصي",
  "account.addressesTitle": "العناوين المحفوظة",
  "account.passwordTitle": "تغيير كلمة المرور",

  // Customer Service Pages
  "support.breadcrumb": "خدمة العملاء",
  "support.customerCare": "رعاية العملاء",
  "support.exploreRelated": "تصفح الأدلة ذات الصلة",
  "support.contact.eyebrow": "خدمة عملاء فيت وير",
  "support.contact.title": "تواصل معنا",
  "support.contact.desc":
    "هل لديك استفسار حول طلبك أو المقاسات أو التوصيل داخل مصر؟ راجع قنوات الدعم والأدلة المتاحة أدناه.",
  "support.contact.sendBtn": "إرسال الرسالة",
  "support.contact.subject": "الموضوع",
  "support.contact.message": "الرسالة",
  "support.shipping.eyebrow": "التوصيل داخل مصر",
  "support.shipping.title": "الشحن والتوصيل",
  "support.shipping.desc":
    "تعرّف على محافظات التوصيل النشطة وأسعار الشحن الفعلية بالجنيه المصري ومراحل تجهيز الطلب.",
  "support.shipping.howItWorks": "كيف يتم التوصيل",
  "support.shipping.liveRates": "المحافظات النشطة وتكاليف الشحن",
  "support.shipping.searchGov": "ابحث عن محافظة...",
  "support.shipping.colGovernorate": "المحافظة",
  "support.shipping.colCost": "تكلفة الشحن",
  "support.shipping.colEstimate": "المدة التقديرية",
  "support.returns.eyebrow": "رعاية الطلبات",
  "support.returns.title": "الاسترجاع والاستبدال",
  "support.returns.desc":
    "تعرّف على آلية إلغاء الطلبات قيد الانتظار عبر الموقع وحالة نشر سياسة الاسترجاع والاستبدال بعد التسليم.",
  "support.sizeGuide.eyebrow": "مرجع المقاسات",
  "support.sizeGuide.title": "دليل المقاسات",
  "support.sizeGuide.desc":
    "استعرض فئات مقاسات فيت وير للرجال والنساء والأطفال والأحذية.",
  "support.faq.eyebrow": "مركز المساعدة",
  "support.faq.title": "الأسئلة الشائعة",
  "support.faq.desc":
    "إجابات واضحة وموثّقة حول طلبات فيت وير وأسعار الشحن المباشرة وحقيبة التسوق والحسابات والمقاسات.",
  "support.faq.searchPlaceholder": "ابحث في الأسئلة...",
  "support.faq.noResults": "لم يتم العثور على أسئلة مطابقة",
  "support.faq.resetSearch": "إعادة ضبط البحث",

  // Footer
  "footer.shop": "التسوق",
  "footer.customerService": "خدمة العملاء",
  "footer.myAccount": "حسابي",
  "footer.newsletter": "النشرة البريدية",
  "footer.newsletterEyebrow": "ابقَ على تواصل",
  "footer.newsletterTitle": "انضم إلى قائمة فيت وير",
  "footer.newsletterDescription":
    "احصل على أحدث الإطلالات الموسمية ودعوات الإطلاق الخاصة.",
  "footer.newsletterPlaceholder": "أدخل بريدك الإلكتروني",
  "footer.subscribe": "اشتراك",
  "footer.subscribed": "شكراً لك — تم تسجيل {email} محلياً.",
  "footer.brandDescription":
    "أزياء عصرية مختارة للرجال والنساء والأطفال تشمل الملابس والأحذية والحقائب والإكسسوارات.",
  "footer.rights": "© {year} FitWear – Fashion Store. جميع الحقوق محفوظة.",
  "footer.contactUs": "تواصل معنا",
  "footer.shipping": "الشحن والتوصيل",
  "footer.returns": "الاسترجاع والاستبدال",
  "footer.sizeGuide": "دليل المقاسات",
  "footer.faq": "الأسئلة الشائعة",
  "footer.shoppingBag": "حقيبة التسوق",
  "footer.accountDashboard": "لوحة الحساب",

  // Common UI & States
  "common.loading": "جارٍ التحميل",
  "common.preparing": "جارٍ تجهيز فيت وير",
  "common.retry": "إعادة المحاولة",
  "common.backHome": "العودة للرئيسية",
  "common.exploreShop": "تصفح المتجر",
  "common.goBack": "رجوع",
  "common.save": "حفظ",
  "common.cancel": "إلغاء",
  "common.reset": "إعادة ضبط",
  "common.delete": "حذف",
  "common.edit": "تعديل",
  "common.status": "الحالة",
  "common.actions": "الإجراءات",
  "common.active": "نشط",
  "common.inactive": "غير نشط",

  // Admin Navigation & Pages
  "admin.nav.overview": "نظرة عامة",
  "admin.nav.products": "المنتجات",
  "admin.nav.categories": "التصنيفات",
  "admin.nav.orders": "الطلبات",
  "admin.nav.customers": "العملاء",
  "admin.nav.promotions": "العروض",
  "admin.nav.shipping": "الشحن",
  "admin.nav.settings": "الإعدادات",
  "admin.viewStore": "عرض المتجر",
  "admin.searchPlaceholder": "ابحث في الطلبات والمنتجات...",
  "admin.storeOverview": "نظرة عامة على المتجر",
  "admin.storeOverviewDesc":
    "مؤشرات تشغيلية مباشرة محسوبة من الطلبات والمنتجات والتصنيفات الفعلية.",
  "admin.refreshData": "تحديث البيانات",
  "admin.addProduct": "+ إضافة منتج",
  "admin.kpi.confirmedRevenue": "الإيرادات المؤكدة",
  "admin.kpi.ordersInRange": "الطلبات في الفترة",
  "admin.kpi.productsStock": "المنتجات والمخزون",
  "admin.kpi.categories": "التصنيفات",
  "admin.recentOrders": "أحدث الطلبات",
  "admin.viewAllOrders": "عرض كل الطلبات",
  "admin.topProducts": "الأكثر مبيعاً",
  "admin.lowStockAlerts": "تنبيهات المخزون المنخفض والنفاد",
  "admin.unavailableAnalytics": "تحليلات غير متاحة حالياً",
  "admin.productsTitle": "إدارة المنتجات",
  "admin.categoriesTitle": "إدارة التصنيفات",
  "admin.ordersTitle": "إدارة الطلبات",
  "admin.shippingTitle": "مناطق الشحن",
  "admin.customersTitle": "إدارة العملاء",
  "admin.promotionsTitle": "الخصومات والعروض",

  // Admin Settings Page
  "settings.title": "إعدادات الإدارة",
  "settings.description":
    "إدارة الإعدادات الافتراضية للمتجر في MongoDB وشعار الموقع على Cloudinary وتفضيلات متصفحك الشخصية.",
  "settings.localScopeBadge": "MongoDB + Cloudinary",
  "settings.localScopeNotice":
    "يتم حفظ الإعدادات الافتراضية والشعار عالمياً في MongoDB و Cloudinary لجميع الزوار، بينما تُطبق تفضيلات اللغة والمظهر الشخصية على هذا المتصفح فقط.",
  "settings.tab.branding": "الهوية والشعار",
  "settings.tab.language": "اللغة والمنطقة",
  "settings.tab.theme": "المظهر والألوان",
  "settings.tab.notifications": "الإشعارات",
  "settings.logo.title": "شعار الموقع",
  "settings.logo.subtitle":
    "ارفع شعاراً بصيغة PNG أو WebP أو JPEG أو SVG (بحد أقصى 2 ميجابايت، 40–1600 بكسل) ليُحفظ على Cloudinary ويظهر لجميع الزوار.",
  "settings.logo.currentLight": "على خلفية فاتحة",
  "settings.logo.currentDark": "على خلفية داكنة",
  "settings.logo.upload": "اختيار ملف الشعار",
  "settings.logo.apply": "حفظ الشعار العالمي",
  "settings.logo.cancelPreview": "إلغاء المعاينة",
  "settings.logo.restoreDefault": "استعادة الشعار الافتراضي",
  "settings.logo.customActive": "الشعار العالمي على Cloudinary مفعل",
  "settings.logo.defaultActive": "شعار فيت وير الرسمي",
  "settings.language.title": "اللغة الافتراضية للمتجر (عام)",
  "settings.language.subtitle":
    "محفوظة في MongoDB. يحصل الزوار الجدد تلقائياً على هذه اللغة حتى يختاروا لغتهم المفضلة.",
  "settings.language.personalTitle": "تفضيل اللغة الشخصي في هذا المتصفح",
  "settings.language.useDefault": "استخدام افتراضي المتجر",
  "settings.language.english": "English (الإنجليزية)",
  "settings.language.englishDesc": "اتجاه من اليسار إلى اليمين (LTR)",
  "settings.language.arabic": "العربية",
  "settings.language.arabicDesc": "اتجاه من اليمين إلى اليسار (RTL)",
  "settings.theme.title": "المظهر الافتراضي للمتجر (عام)",
  "settings.theme.subtitle":
    "محفوظ في MongoDB للزوار الجدد، مع إمكانية تغيير المظهر شخصياً لكل زائر في متصفحه.",
  "settings.theme.personalTitle": "تفضيل المظهر الشخصي في هذا المتصفح",
  "settings.theme.light": "الوضع الفاتح",
  "settings.theme.lightDesc": "أبيض دافئ وبيج ولمسة ذهبية",
  "settings.theme.dark": "الوضع الداكن",
  "settings.theme.darkDesc": "فحمي وأسود أنيق بلمسة ذهبية",
  "settings.theme.system": "النظام",
  "settings.theme.systemDesc": "يتطابق تلقائياً مع مظهر جهازك",
  "settings.notifications.title": "تفضيلات إشعارات الواجهة",
  "settings.notifications.subtitle":
    "تحكم في فئات التنبيهات المنبثقة داخل التطبيق. يتم دائماً عرض أخطاء التحقق والخادم الحرجة.",
  "settings.notifications.backendNote":
    "هذه التفضيلات محفوظة في MongoDB وتتحكم في تنبيهات الواجهة. إشعارات البريد والرسائل والدفع تتطلب مزودين خارجيين غير مهيئين حالياً.",
  "settings.notifications.orders": "تنبيهات نشاط الطلبات",
  "settings.notifications.ordersDesc":
    "تأكيدات عند إنشاء الطلبات أو إلغائها أو تحديث حالتها.",
  "settings.notifications.cart": "تنبيهات الحقيبة والمخزون",
  "settings.notifications.cartDesc":
    "تنبيهات عند إضافة المنتجات أو إزالتها أو الوصول لحد المخزون.",
  "settings.notifications.account": "تنبيهات الحساب والجلسة",
  "settings.notifications.accountDesc":
    "إشعارات تسجيل الدخول وإنشاء الحساب وتسجيل الخروج.",
  "settings.notifications.admin": "تنبيهات إجراءات الإدارة",
  "settings.notifications.adminDesc":
    "تأكيدات عند تعديل المنتجات أو التصنيفات أو الطلبات أو الشحن.",
  "settings.resetAll": "إعادة ضبط التفضيلات الشخصية",

  // Footer Legal & Region
  "footer.privacy": "سياسة الخصوصية",
  "footer.terms": "شروط الخدمة",
  "footer.regionCurrency": "مصر · ج.م",
  "nav.pricesInEgp": "الأسعار بالجنيه المصري · مصر",

  // Validation Messages
  "validation.fullNameRequired": "الاسم الكامل مطلوب.",
  "validation.fullNameMin": "يجب أن لا يقل الاسم الكامل عن {min} أحرف.",
  "validation.emailRequired": "البريد الإلكتروني مطلوب.",
  "validation.emailInvalid": "يرجى إدخال بريد إلكتروني صالح.",
  "validation.phoneRequired": "رقم الهاتف المصري مطلوب.",
  "validation.phoneInvalid":
    "أدخل رقم هاتف مصري صحيح (مثل 01012345678 أو +201012345678).",
  "validation.passwordRequired": "كلمة المرور مطلوبة.",
  "validation.passwordMin": "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
  "validation.currentPasswordRequired": "كلمة المرور الحالية مطلوبة.",
  "validation.newPasswordRequired": "كلمة المرور الجديدة مطلوبة.",
  "validation.newPasswordSame":
    "يجب أن تختلف كلمة المرور الجديدة عن كلمة المرور الحالية.",
  "validation.confirmPasswordRequired": "يرجى تأكيد كلمة المرور.",
  "validation.passwordsMismatch": "كلمتا المرور غير متطابقتين.",
  "validation.termsRequired": "يجب الموافقة على الشروط والأحكام للمتابعة.",
  "validation.governorateRequired": "يرجى اختيار المحافظة.",
  "validation.cityRequired": "المدينة أو المنطقة مطلوبة.",
  "validation.streetRequired": "عنوان الشارع مطلوب.",
  "validation.buildingRequired": "رقم المبنى مطلوب.",
  "validation.addressLabelRequired": "تسمية العنوان مطلوبة (مثل المنزل، العمل).",
  "validation.subjectMin": "يرجى إدخال الموضوع (3 أحرف على الأقل).",
  "validation.messageMin": "يرجى إدخال الرسالة (10 أحرف على الأقل).",
  "validation.cancelReasonMin":
    "عند إدخال سبب الإلغاء يجب ألا يقل عن 3 أحرف.",
  "validation.productNameMin": "يجب ألا يقل اسم المنتج عن حرفين.",
  "validation.productDescMin": "يجب ألا يقل وصف المنتج عن 5 أحرف.",
  "validation.categoryRequired": "يرجى اختيار تصنيف واحد على الأقل.",
  "validation.variantRequired": "يجب إضافة خيار واحد على الأقل للمنتج.",
  "validation.variantFieldsRequired":
    "يجب أن يتضمن كل خيار مقاساً ولوناً ومخزوناً غير سالب وسعراً أكبر من صفر.",
  "validation.shippingCostInvalid": "يجب أن تكون تكلفة الشحن 0 أو أكثر.",
  "validation.estimatedDeliveryRequired": "المدة التقديرية للتوصيل مطلوبة.",

  // Toast Notifications (Auth, Cart, Checkout, Account, Contact, Admin)
  "toast.signedInTitle": "تم تسجيل الدخول",
  "toast.signedInMsg": "مرحباً بعودتك، {name}.",
  "toast.signInFailed": "تعذر تسجيل الدخول حالياً. يرجى المحاولة مرة أخرى.",
  "toast.accountCreatedTitle": "تم إنشاء الحساب",
  "toast.accountCreatedMsg":
    "تم إنشاء الحساب للبريد {email}. يرجى تسجيل الدخول للمتابعة.",
  "toast.registerFailed": "حدث خطأ أثناء إنشاء حسابك. يرجى المحاولة مرة أخرى.",
  "toast.signedOutTitle": "تم تسجيل الخروج",
  "toast.signedOutMsg": "تم تسجيل خروجك بنجاح.",
  "toast.signOutFailed": "تعذر تسجيل الخروج حالياً. يرجى المحاولة مرة أخرى.",
  "toast.orderCancelledTitle": "تم إلغاء الطلب",
  "toast.orderCancelledMsg": "تم إلغاء الطلب {orderNumber}.",
  "toast.orderPlacedTitle": "تم تأكيد الطلب",
  "toast.orderPlacedMsg": "تم تسجيل الطلب {orderNumber} بنجاح.",
  "toast.contactIncompleteTitle": "نموذج غير مكتمل",
  "toast.contactIncompleteMsg": "يرجى مراجعة الحقول المحددة قبل المتابعة.",
  "toast.contactUnavailableTitle": "الإرسال غير متاح",
  "toast.contactUnavailableMsg":
    "نموذج المراسلة عبر الموقع غير متصل بخادم دعم بعد. لم يتم إرسال أي رسالة.",
  "toast.productDeletedTitle": "تم حذف المنتج",
  "toast.productDeletedMsg": "تم حذف المنتج \"{name}\".",
  "toast.productSavedTitle": "تم حفظ المنتج",
  "toast.productCreatedMsg": "تم إنشاء المنتج \"{name}\".",
  "toast.productUpdatedMsg": "تم تحديث المنتج \"{name}\".",
  "toast.categorySavedTitle": "تم حفظ التصنيف",
  "toast.categoryDeletedTitle": "تم حذف التصنيف",
  "toast.categoryDeletedMsg": "تم حذف التصنيف \"{name}\".",
  "toast.shippingSavedTitle": "تم حفظ منطقة الشحن",
  "toast.shippingDeletedTitle": "تم حذف منطقة الشحن",
  "toast.shippingDeletedMsg": "تم حذف منطقة الشحن \"{name}\".",
  "toast.orderUpdatedTitle": "تم تحديث الطلب",

  // Order Statuses & Descriptions
  "orderStatus.all": "كل الحالات",
  "orderStatus.pending": "قيد الانتظار",
  "orderStatus.approved": "تمت الموافقة",
  "orderStatus.processing": "قيد التجهيز",
  "orderStatus.shipped": "تم الشحن",
  "orderStatus.delivered": "تم التوصيل",
  "orderStatus.cancelled": "ملغي",
  "orderStatus.rejected": "مرفوض",
  "orderStatus.desc.pending": "تم استلام طلبك وهو بانتظار المراجعة والموافقة.",
  "orderStatus.desc.approved":
    "تمت الموافقة على طلبك وحجز المخزون للبدء في التجهيز.",
  "orderStatus.desc.processing": "جارٍ تجهيز طلبك وتغليفه تمهيداً للشحن.",
  "orderStatus.desc.shipped": "تم تسليم طلبك لشركة التوصيل.",
  "orderStatus.desc.delivered": "تم توصيل طلبك بنجاح.",
  "orderStatus.desc.cancelled": "تم إلغاء هذا الطلب.",
  "orderStatus.desc.rejected": "تم رفض هذا الطلب أثناء المراجعة.",

  // Support: Shipping Lifecycle
  "support.shipping.step1Title": "تسجيل الطلب (قيد الانتظار)",
  "support.shipping.step1Desc":
    "يتم تسجيل المحافظة المختارة وتكلفة الشحن المباشرة عند تأكيد إتمام الطلب.",
  "support.shipping.step2Title": "المراجعة والموافقة",
  "support.shipping.step2Desc":
    "يقوم فريق المتجر بمراجعة الطلب والموافقة عليه وحجز مخزون القطع المختارة.",
  "support.shipping.step3Title": "التجهيز والشحن",
  "support.shipping.step3Desc":
    "يتم تجهيز القطع وتغليفها، ثم تحديث الحالة إلى تم الشحن فور تسليمها للتوصيل.",
  "support.shipping.step4Title": "تم التوصيل",
  "support.shipping.step4Desc":
    "تابع كل مرحلة من مراحل طلبك مباشرة عبر حسابي ← طلباتي.",
  "support.shipping.liveBadge": "بيانات مباشرة",
  "support.shipping.noZonesTitle": "لا توجد مناطق شحن نشطة حالياً",
  "support.shipping.noZonesDesc":
    "لا توجد محافظات توصيل نشطة مهيأة في المتجر حالياً. يرجى المحاولة لاحقاً.",
  "support.shipping.confirmedAtCheckout": "تُؤكد عند إتمام الطلب",
  "support.shipping.readyTitle": "جاهز للطلب؟",
  "support.shipping.readyDesc":
    "تُحتسب تكلفة الشحن الفعلية تلقائياً فور اختيار المحافظة عند إتمام الطلب.",

  // Support: Returns Policy
  "support.returns.availableNow": "متاح عبر الموقع الآن",
  "support.returns.cancelPendingTitle": "إلغاء الطلب قيد الانتظار",
  "support.returns.verifiedBadge": "ميزة متجر مفعلة",
  "support.returns.cancelPendingDesc":
    "إلغاء الطلب قبل التجهيز يختلف عن استرجاع طلب تم توصيله. طالما أن طلبك في حالة قيد الانتظار، يمكنك إلغاؤه مباشرة من حسابك قبل الموافقة عليه وحجز المخزون.",
  "support.returns.step1Title": "1. افتح طلباتي",
  "support.returns.step1Desc":
    "سجل دخولك وانتقل إلى حسابي ← طلباتي لعرض طلباتك الأخيرة.",
  "support.returns.step2Title": "2. اختر الطلب قيد الانتظار",
  "support.returns.step2Desc":
    "افتح صفحة تفاصيل الطلب. الطلبات قيد الانتظار تعرض زر إلغاء الطلب.",
  "support.returns.step3Title": "3. بعد الموافقة",
  "support.returns.step3Desc":
    "بمجرد الموافقة أو التجهيز أو الشحن أو التوصيل، لا يعود الإلغاء الذاتي عبر الموقع متاحاً.",
  "support.returns.pendingBadge": "بانتظار الاعتماد الرسمي",
  "support.returns.pendingHeading":
    "سياسة الاسترجاع والاستبدال بعد التوصيل قيد المراجعة",
  "support.returns.pendingNotice":
    "الشروط القانونية والتشغيلية الرسمية لاسترجاع أو استبدال القطع بعد التوصيل لم تُعتمد نهائياً في هذا الإصدار. توضح الأقسام أدناه هيكل السياسة دون تقديم التزامات غير معتمدة.",
  "support.returns.structureTitle": "هيكل سياسة ما بعد التوصيل",
  "support.returns.pendingReview": "قيد المراجعة",
  "support.returns.card1Title": "مدة أهلية الاسترجاع",
  "support.returns.card1Desc":
    "عدد الأيام الرسمي بعد التوصيل الذي يُسمح خلاله بالاسترجاع بانتظار الاعتماد النهائي من الإدارة.",
  "support.returns.card2Title": "حالة القطع المسترجعة",
  "support.returns.card2Desc":
    "الإرشادات النهائية بشأن عدم الاستخدام وبطاقات السعر والتغليف الأصلي والاستثناءات الصحية قيد الاعتماد.",
  "support.returns.card3Title": "استبدال المقاس واللون",
  "support.returns.card3Desc":
    "آلية الاستبدال الرسمية وتحمل تكاليف الشحن لتغيير المقاس أو اللون بانتظار الاعتماد.",
  "support.returns.card4Title": "طريقة الاسترداد ومدة المعالجة",
  "support.returns.card4Desc":
    "طرق استرداد المبالغ وخطوات الفحص والمدد الزمنية ستُنشر هنا فور اعتمادها من إدارة فيت وير.",

  // Support: Size Guide
  "support.sizeGuide.pendingBadge": "بيانات القياسات قيد الاعتماد",
  "support.sizeGuide.pendingHeading":
    "قياسات الملابس والأحذية الرسمية بانتظار الاعتماد",
  "support.sizeGuide.pendingDesc":
    "تعرض الجداول أدناه رموز المقاسات المستخدمة في أقسام فيت وير، بينما تخضع القياسات الدقيقة بالسنتيمتر للاعتماد النهائي من فريق الإنتاج.",
  "support.sizeGuide.awaitingData": "بانتظار بيانات القياسات المعتمدة",

  // Support: FAQ Categories & Items
  "support.faq.cat.all": "كل المواضيع",
  "support.faq.cat.orders": "الطلبات ومراحلها",
  "support.faq.cat.shipping": "الشحن والتوصيل",
  "support.faq.cat.cart": "حقيبة التسوق والمخزون",
  "support.faq.cat.account": "الحساب والأمان",
  "support.faq.cat.returns-sizing": "الاسترجاع والمقاسات",
  "support.faq.q.order-lifecycle": "كيف ينتقل الطلب من التسجيل حتى التوصيل؟",
  "support.faq.a.order-lifecycle":
    "بمجرد تأكيد الطلب يبدأ بحالة قيد الانتظار. يقوم فريقنا بمراجعته والموافقة عليه (مع حجز مخزون القطعة)، ثم نقله إلى قيد التجهيز، ثم تم الشحن عند الإرسال، وأخيراً تم التوصيل عند الوصول.",
  "support.faq.q.cancel-order": "هل يمكنني إلغاء طلبي بعد تسجيله؟",
  "support.faq.a.cancel-order":
    "يمكنك إلغاء الطلب مباشرة من صفحة حسابي ← طلباتي طالما أن حالته لا تزال قيد الانتظار. بعد الموافقة على الطلب أو انتقاله للتجهيز لا يعود الإلغاء عبر الموقع متاحاً.",
  "support.faq.q.track-order": "أين يمكنني متابعة حالة طلبي؟",
  "support.faq.a.track-order":
    "سجل دخولك وانتقل إلى حسابي ← طلباتي لعرض سجل طلباتك الكامل وتحديثات الحالة والقطع المطلوبة وعنوان الشحن وتفاصيل الإجمالي.",
  "support.faq.q.shipping-rates": "كيف يتم احتساب تكلفة الشحن؟",
  "support.faq.a.shipping-rates":
    "تُحدد تكلفة الشحن حسب المحافظة المصرية المختارة من مناطق الشحن النشطة في المتجر. يمكنك الاطلاع على جميع المحافظات والأسعار المباشرة في صفحة الشحن والتوصيل قبل إتمام الطلب.",
  "support.faq.q.delivery-areas": "ما هي المحافظات التي تتوفر لها خدمة التوصيل؟",
  "support.faq.a.delivery-areas":
    "يتوفر التوصيل لجميع المحافظات المصرية النشطة المعروضة في صفحة الشحن والتوصيل والمتاحة للاختيار عند إتمام الطلب.",
  "support.faq.q.guest-cart":
    "هل يمكنني التصفح وإضافة القطع إلى الحقيبة بدون حساب؟",
  "support.faq.a.guest-cart":
    "نعم، يمكنك تصفح الكتالوج وإضافة المنتجات إلى حقيبة التسوق المحلية كزائر. وعند تسجيل الدخول تُدمج قطع حقيبة الزائر تلقائياً مع حقيبة حسابك وفقاً للمخزون المتاح.",
  "support.faq.q.variant-pricing":
    "لماذا قد يختلف السعر أو التوفر بين المقاسات أو الألوان؟",
  "support.faq.a.variant-pricing":
    "كل خيار منتج (مقاس ولون) له سعر ومخزون مباشر خاص به في المتجر. عند اختيار المقاس واللون في صفحة المنتج يظهر السعر والتوفر الدقيق فوراً.",
  "support.faq.q.register-signin":
    "هل أحتاج لتسجيل الدخول بعد إنشاء حساب جديد؟",
  "support.faq.a.register-signin":
    "نعم، إنشاء الحساب يسجل بياناتك (الاسم والبريد والهاتف وكلمة المرور). بعد نجاح التسجيل سجل دخولك عبر صفحة تسجيل الدخول لبدء جلستك.",
  "support.faq.q.session-security": "كيف تتم حماية جلسة حسابي؟",
  "support.faq.a.session-security":
    "تُدار الجلسة عبر ملفات تعريف ارتباط HttpOnly آمنة يصدرها الخادم، ولا يتم تخزين رموز المصادقة أبداً في localStorage بالمتصفح.",
  "support.faq.q.returns-policy-status":
    "ما هي سياسة استرجاع أو استبدال الطلب بعد التوصيل؟",
  "support.faq.a.returns-policy-status":
    "شروط الاسترجاع والاستبدال الرسمية بعد التوصيل بانتظار الاعتماد النهائي. راجع صفحة الاسترجاع والاستبدال لمتابعة آخر التحديثات، ويمكنك إلغاء الطلبات قيد الانتظار مباشرة من طلباتي.",
  "support.faq.q.sizing-measurements": "أين أجد قياسات الملابس والأحذية؟",
  "support.faq.a.sizing-measurements":
    "تفضل بزيارة دليل المقاسات للاطلاع على المقاسات المتاحة للرجال والنساء والأطفال والأحذية. الجداول الرقمية بالسنتيمتر بانتظار الاعتماد الرسمي من فريق الإنتاج.",

  // Account Addresses
  "account.addresses.desc":
    "أدر عناوين التوصيل المصرية المحفوظة في هذا المتصفح لتسريع إتمام الطلب.",
  "account.addresses.addNew": "+ إضافة عنوان",
  "account.addresses.emptyTitle": "لا توجد عناوين محفوظة بعد",
  "account.addresses.emptyDesc":
    "أضف عنوان المنزل أو العمل داخل مصر لإتمام طلباتك بشكل أسرع.",
  "account.addresses.defaultBadge": "افتراضي",
  "account.addresses.setDefault": "تعيين كافتراضي",
  "account.addresses.modalAddTitle": "إضافة عنوان جديد",
  "account.addresses.modalEditTitle": "تعديل العنوان",
  "account.addresses.labelField": "تسمية العنوان",
  "account.addresses.makeDefault": "تعيين كعنوان التوصيل الافتراضي",
  "account.addresses.deleteTitle": "حذف العنوان",
  "account.addresses.deleteConfirm":
    "هل أنت متأكد من إزالة هذا العنوان المحفوظ؟",

  // Admin Table Columns, Forms & Order Details
  "admin.col.product": "المنتج",
  "admin.col.category": "التصنيف",
  "admin.col.price": "السعر",
  "admin.col.stock": "المخزون",
  "admin.col.status": "الحالة",
  "admin.col.actions": "الإجراءات",
  "admin.col.slug": "الرابط",
  "admin.col.parent": "التصنيف الأب",
  "admin.col.sortOrder": "الترتيب",
  "admin.col.orderNumber": "رقم الطلب",
  "admin.col.customer": "العميل",
  "admin.col.items": "القطع",
  "admin.col.total": "الإجمالي",
  "admin.col.date": "التاريخ",
  "admin.col.governorate": "المحافظة",
  "admin.col.shippingCost": "تكلفة الشحن",
  "admin.col.estimatedDelivery": "مدة التوصيل التقديرية",
  "admin.categories.addBtn": "+ إضافة تصنيف",
  "admin.categories.createTitle": "إنشاء تصنيف",
  "admin.categories.editTitle": "تعديل التصنيف",
  "admin.categories.nameLabel": "اسم التصنيف",
  "admin.categories.descLabel": "الوصف",
  "admin.categories.parentLabel": "التصنيف الأب",
  "admin.categories.parentNone": "بدون (تصنيف رئيسي)",
  "admin.categories.imageLabel": "رابط صورة التصنيف (اختياري)",
  "admin.categories.sortLabel": "ترتيب العرض",
  "admin.categories.deleteTitle": "حذف التصنيف",
  "admin.shipping.addBtn": "+ إضافة منطقة شحن",
  "admin.shipping.createTitle": "إضافة منطقة شحن",
  "admin.shipping.editTitle": "تعديل منطقة الشحن",
  "admin.shipping.costLabel": "تكلفة الشحن (ج.م)",
  "admin.shipping.estimateLabel": "مدة التوصيل التقديرية",
  "admin.shipping.deleteTitle": "حذف منطقة الشحن",
  "admin.productForm.createTitle": "إضافة منتج جديد",
  "admin.productForm.editTitle": "تعديل المنتج",
  "admin.productForm.basicInfo": "المعلومات الأساسية",
  "admin.productForm.nameLabel": "اسم المنتج",
  "admin.productForm.descLabel": "الوصف",
  "admin.productForm.categoriesLabel": "التصنيفات",
  "admin.productForm.variantsTitle": "خيارات المنتج",
  "admin.productForm.addVariant": "+ إضافة خيار",
  "admin.productForm.imagesTitle": "صور المنتج",
  "admin.productForm.saveProduct": "حفظ التعديلات",
  "admin.productForm.createProduct": "إنشاء المنتج",
  "admin.orderDetails.title": "تفاصيل الطلب",
  "admin.orderDetails.backToOrders": "العودة للطلبات",
  "admin.orderDetails.customerInfo": "بيانات العميل",
  "admin.orderDetails.shippingInfo": "عنوان الشحن",
  "admin.orderDetails.orderItems": "قطع الطلب",
  "admin.orderDetails.actionsTitle": "إجراءات التنفيذ",
  "admin.orderDetails.approve": "الموافقة على الطلب",
  "admin.orderDetails.reject": "رفض الطلب",
  "admin.orderDetails.process": "بدء التجهيز",
  "admin.orderDetails.ship": "تحديد كمشحون",
  "admin.orderDetails.deliver": "تحديد كمُسلّم",
  "admin.orderDetails.noActions": "لا توجد انتقالات حالة إضافية متاحة لهذا الطلب.",

  // Announcement Bar
  "announcement.freeShipping.text": "توصيل مجاني لجميع محافظات مصر للطلبات فوق",
  "announcement.freeShipping.highlight": "2,000 ج.م",
  "announcement.newSeason.text": "إصدارات الموسم الجديد — أزياء مختارة لـ",
  "announcement.newSeason.highlight": "النساء والرجال والأطفال",
  "announcement.easyReturns.text": "تسوق بثقة — مرونة في",
  "announcement.easyReturns.highlight": "إلغاء الطلبات والمتابعة",
  "announcement.accessories.text":
    "اكتشف الأحذية والحقائب والإكسسوارات العصرية بدءاً من",
  "announcement.accessories.highlight": "650 ج.م",

  // Live Category & Product Empty / Error States
  "catalog.unavailableEyebrow": "الكتالوج غير متاح",
  "catalog.categoryLoadError": "تعذر تحميل القسم",
  "catalog.categoryNotFoundEyebrow": "404 · القسم غير موجود",
  "catalog.categoryNotFoundTitle": "المجموعة غير متاحة",
  "catalog.categoryNotFoundDesc":
    "لم نتمكن من العثور على قسم نشط في فيت وير يطابق \"{slug}\". استكشف المتجر بالكامل للاطلاع على المجموعات المتاحة.",
  "catalog.shopAllCollections": "تسوق جميع المجموعات",
  "catalog.productLoadError": "تعذر تحميل المنتج",
  "catalog.productNotFoundEyebrow": "404 · المنتج غير موجود",
  "catalog.productNotFoundTitle": "القطعة غير متاحة",
  "catalog.productNotFoundDesc":
    "لم نتمكن من العثور على قطعة نشطة في فيت وير تطابق \"{slug}\". تصفح مجموعتنا الكاملة لاستكشاف القطع المتوفرة.",

  // Wishlist (Phase 14.6)
  "wishlist.syncedAccount": "متزامن مع حسابك",
  "wishlist.savedLocally": "محفوظ في المتصفح",
  "wishlist.clearAction": "إفراغ المفضلة",
  "wishlist.addedToast": "تم الحفظ في قائمة المفضلة.",
  "wishlist.removedToast": "تمت الإزالة من قائمة المفضلة.",
  "wishlist.clearedToast": "تم إفراغ قائمة المفضلة.",
  "wishlist.loadErrorTitle": "تعذر تحميل قائمة المفضلة",
  "wishlist.migrationErrorTitle": "لم تكتمل مزامنة مفضلة الزائر",
  "wishlist.migrationErrorMsg":
    "تعذرت مزامنة بعض العناصر من مفضلة الزائر. أعد المحاولة لإكمال المزامنة دون تكرار.",
  "wishlist.retrySync": "إعادة المزامنة",
  "wishlist.unavailableTitle": "قطع محفوظة غير متاحة حالياً",
  "wishlist.unavailableDesc":
    "هذه القطع لم تعد نشطة في الكتالوج. يمكنك إزالتها من قائمة المفضلة.",
  "wishlist.unavailableProduct": "منتج غير متاح",

  // Customer Notifications (Phase 14.8)
  "account.nav.notifications": "الإشعارات",
  "notifications.bell.label": "الإشعارات",
  "notifications.bell.unreadLabel": "الإشعارات، {count} غير مقروءة",
  "notifications.dropdown.title": "الإشعارات",
  "notifications.dropdown.markAllRead": "تحديد الكل كمقروء",
  "notifications.dropdown.viewAll": "عرض كل الإشعارات",
  "notifications.dropdown.emptyTitle": "لا توجد إشعارات جديدة",
  "notifications.dropdown.emptyDescription":
    "ستظهر هنا تحديثات طلباتك ونشاط حسابك أولاً بأول.",
  "notifications.dropdown.loading": "جارٍ تحميل الإشعارات…",
  "notifications.dropdown.errorTitle": "تعذر تحميل الإشعارات",
  "notifications.dropdown.retry": "إعادة المحاولة",
  "notifications.item.markRead": "تحديد كمقروء",
  "notifications.item.delete": "حذف الإشعار",
  "notifications.item.unreadBadge": "جديد",
  "notifications.item.viewDetails": "عرض التفاصيل",
  "notifications.page.eyebrow": "تحديثات الحساب",
  "notifications.page.title": "الإشعارات",
  "notifications.page.subtitle":
    "تابع حالة طلباتك وتحديثات التوصيل وأهم إشعارات حسابك بشكل فوري.",
  "notifications.page.unreadSummary": "{count} غير مقروء",
  "notifications.page.allReadSummary": "جميع الإشعارات مقروءة",
  "notifications.page.filterAll": "الكل",
  "notifications.page.filterUnread": "غير مقروء",
  "notifications.page.filterRead": "مقروء",
  "notifications.page.loadMore": "تحميل المزيد",
  "notifications.page.loadingMore": "جارٍ التحميل…",
  "notifications.page.clearAll": "مسح الكل",
  "notifications.page.clearConfirmTitle": "مسح جميع الإشعارات؟",
  "notifications.page.clearConfirmMessage":
    "سيتم حذف جميع الإشعارات نهائياً من صندوق إشعارات حسابك. لا يمكن التراجع عن هذا الإجراء.",
  "notifications.page.clearConfirmAction": "مسح الكل",
  "notifications.page.clearCancelAction": "إلغاء",
  "notifications.page.emptyAllTitle": "لا توجد إشعارات حتى الآن",
  "notifications.page.emptyAllDescription":
    "عند إنشاء طلب جديد أو تحديث حالته، ستظهر الإشعارات هنا تلقائياً.",
  "notifications.page.emptyUnreadTitle": "لا توجد إشعارات غير مقروءة",
  "notifications.page.emptyUnreadDescription":
    "لقد اطلعت على جميع تحديثات FitWear الأخيرة.",
  "notifications.page.emptyReadTitle": "لا توجد إشعارات مقروءة",
  "notifications.page.emptyReadDescription":
    "ستظهر هنا الإشعارات التي قمت بمراجعتها مسبقاً.",
  "notifications.page.liveStatus": "التحديثات الفورية متصلة",
  "notifications.page.offlineStatus": "جارٍ إعادة الاتصال بالتحديثات الفورية…",
  "notifications.toast.markedAllRead": "تم تحديد جميع الإشعارات كمقروءة.",
  "notifications.toast.deleted": "تم حذف الإشعار.",
  "notifications.toast.clearedAll": "تم مسح جميع الإشعارات.",
  "notifications.toast.actionFailed":
    "تعذر تحديث الإشعارات حالياً. يرجى المحاولة مرة أخرى.",
  "notifications.time.justNow": "الآن",
  "notifications.time.minutesAgo": "منذ {count} د",
  "notifications.time.hoursAgo": "منذ {count} س",
  "notifications.time.daysAgo": "منذ {count} ي",
  "notifications.fallback.title": "تحديث من FitWear",
  "notifications.fallback.message": "لديك تحديث جديد في حسابك على FitWear.",
  "notifications.orderPlaced.title": "تم استلام الطلب",
  "notifications.orderPlaced.message":
    "تم استلام طلبك رقم {orderNumber} وهو الآن قيد المراجعة.",
  "notifications.orderApproved.title": "تمت الموافقة على الطلب",
  "notifications.orderApproved.message":
    "تمت الموافقة على طلبك رقم {orderNumber} وتم حجز المنتجات.",
  "notifications.orderRejected.title": "تم رفض الطلب",
  "notifications.orderRejected.message":
    "تعذرت الموافقة على طلبك رقم {orderNumber}.",
  "notifications.orderProcessing.title": "جارٍ تجهيز الطلب",
  "notifications.orderProcessing.message":
    "يتم الآن تجهيز طلبك رقم {orderNumber} للشحن.",
  "notifications.orderShipped.title": "تم شحن الطلب",
  "notifications.orderShipped.message":
    "تم تسليم طلبك رقم {orderNumber} لشركة التوصيل.",
  "notifications.orderDelivered.title": "تم توصيل الطلب",
  "notifications.orderDelivered.message":
    "تم توصيل طلبك رقم {orderNumber} بنجاح.",
  "notifications.orderCancelled.title": "تم إلغاء الطلب",
  "notifications.orderCancelled.message":
    "تم إلغاء الطلب رقم {orderNumber}.",
  "notifications.adminNewOrder.title": "طلب عميل جديد",
  "notifications.adminNewOrder.message":
    "تم إنشاء طلب جديد رقم {orderNumber} بقيمة {totalPrice} ج.م.",
  "notifications.adminOrderCancelled.title": "إلغاء طلب من العميل",
  "notifications.adminOrderCancelled.message":
    "قام العميل بإلغاء الطلب رقم {orderNumber}.",
  "notifications.adminNewCustomer.title": "تسجيل عميل جديد",
  "notifications.adminNewCustomer.message":
    "قام {customerName} بإنشاء حساب عميل جديد على FitWear.",
  "notifications.adminLowStock.title": "تنبيه انخفاض المخزون",
  "notifications.adminLowStock.message":
    "المنتج {productName} ({sku}) يتبقى منه {stock} قطعة فقط.",
  "notifications.adminOutOfStock.title": "نفاد مخزون المنتج",
  "notifications.adminOutOfStock.message":
    "المنتج {productName} ({sku}) نفد من المخزون حالياً.",

  // Admin Notifications (Phase 14.9)
  "admin.nav.notifications": "الإشعارات",
  "admin.notifications.title": "إشعارات الإدارة",
  "admin.notifications.subtitle":
    "تنبيهات فورية للطلبات الجديدة والإلغاءات وتنبيهات المخزون وتسجيل العملاء الجدد.",
  "admin.notifications.dropdownTitle": "تنبيهات المتجر",
  "admin.notifications.viewAll": "عرض كل إشعارات الإدارة",
  "admin.notifications.emptyTitle": "لا توجد تنبيهات للمتجر حالياً",
  "admin.notifications.emptyDescription":
    "ستظهر هنا الطلبات الجديدة والإلغاءات وتنبيهات المخزون وتسجيلات العملاء بشكل فوري.",
  "admin.notifications.typeAll": "كل الأنواع",
  "admin.notifications.typeOrders": "الطلبات",
  "admin.notifications.typeInventory": "المخزون",
  "admin.notifications.typeCustomers": "العملاء",
  "admin.notifications.badge.newOrder": "طلب جديد",
  "admin.notifications.badge.orderCancelled": "طلب ملغي",
  "admin.notifications.badge.newCustomer": "عميل جديد",
  "admin.notifications.badge.lowStock": "مخزون منخفض",
  "admin.notifications.badge.outOfStock": "نفاد المخزون",
};

const DICTIONARIES: Record<AppLanguage, Record<TranslationKey, string>> = {
  en: EN_DICTIONARY,
  ar: AR_DICTIONARY,
};

/**
 * Translates a key for the active language with optional `{param}` interpolation
 * and automatic fallback to English if a key is ever missing.
 */
export function translate(
  language: AppLanguage,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const dictionary = DICTIONARIES[language] ?? EN_DICTIONARY;
  let template = dictionary[key] ?? EN_DICTIONARY[key] ?? key;

  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      template = template.replaceAll(`{${paramKey}}`, String(paramValue));
    }
  }

  return template;
}
