"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Container, SectionHeading, Skeleton } from "@/components/ui";
import { validateShippingAddress } from "@/constants/egypt";
import { AuthGuard } from "@/features/auth";
import { CheckoutStepper } from "@/features/checkout/components/checkout-stepper";
import { CheckoutSummarySidebar } from "@/features/checkout/components/checkout-summary-sidebar";
import { ConfirmationStep } from "@/features/checkout/components/confirmation-step";
import { OrderReviewStep } from "@/features/checkout/components/order-review-step";
import { ShippingAddressStep } from "@/features/checkout/components/shipping-address-step";
import { Breadcrumb } from "@/features/shop";
import type { AdaptedShippingZone } from "@/lib/adapters/shipping.adapter";
import { EDITORIAL_EASE } from "@/lib/animations";
import {
  clearCheckoutDraft,
  getServerCheckoutDraft,
  readCheckoutDraft,
  subscribeCheckoutDraft,
  writeCheckoutDraft,
  writeLastConfirmedOrder,
} from "@/lib/checkout-storage";
import { useCart } from "@/providers/cart-provider";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import {
  CHECKOUT_FIELD_ALIASES,
  createOrder,
} from "@/services/order.service";
import {
  clearShippingZonesCache,
  findShippingZoneByGovernorate,
  getPublicShippingZones,
} from "@/services/shipping.service";
import { isApiError, isValidationError } from "@/types/api";
import type {
  CheckoutStep,
  ShippingAddress,
  ShippingAddressErrors,
} from "@/types/checkout";

function CheckoutFlowContent() {
  const router = useRouter();
  const { t } = useTranslation();
  const toast = useToast();
  const {
    items,
    isHydrated,
    isLoading: isCartLoading,
    itemCount,
    originalSubtotalEgp,
    subtotalEgp,
    discountEgp,
    unavailableItemCount,
    refreshCart,
  } = useCart();

  const draft = useSyncExternalStore(
    subscribeCheckoutDraft,
    readCheckoutDraft,
    getServerCheckoutDraft,
  );

  // Live shipping zones from GET /shipping
  const [zonesRetryToken, setZonesRetryToken] = useState(0);
  const zonesKey = `zones::${zonesRetryToken}`;
  const [zonesState, setZonesState] = useState<{
    key: string;
    zones: AdaptedShippingZone[];
    error: string | null;
  }>({ key: "", zones: [], error: null });

  const [errors, setErrors] = useState<ShippingAddressErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    getPublicShippingZones({
      forceRefresh: zonesRetryToken > 0,
      signal: controller.signal,
    })
      .then((zones) => {
        setZonesState({ key: zonesKey, zones, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setZonesState({
          key: zonesKey,
          zones: [],
          error: isApiError(error)
            ? error.message
            : "Unable to load available shipping zones. Please retry.",
        });
      });

    return () => controller.abort();
  }, [zonesKey, zonesRetryToken]);

  const isLoadingZones = zonesState.key !== zonesKey;
  const shippingZones = zonesState.zones;
  const zonesError = zonesState.key === zonesKey ? zonesState.error : null;

  const selectedZone = useMemo(
    () => findShippingZoneByGovernorate(shippingZones, draft.address.governorate),
    [shippingZones, draft.address.governorate],
  );

  const shippingCostEgp = selectedZone?.costEgp ?? 0;
  const totalEgp = subtotalEgp + shippingCostEgp;

  // Redirect to /cart if authenticated cart is empty after hydration (unless order just succeeded)
  useEffect(() => {
    if (isHydrated && !isCartLoading && items.length === 0 && !isOrderCompleted) {
      router.replace("/cart");
    }
  }, [isHydrated, isCartLoading, items.length, isOrderCompleted, router]);

  const handleFieldChange = (field: keyof ShippingAddress, value: string) => {
    const nextAddress: ShippingAddress = {
      ...draft.address,
      [field]: value,
    };
    writeCheckoutDraft({ ...draft, address: nextAddress });

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const goToStep = (step: CheckoutStep) => {
    writeCheckoutDraft({ ...draft, step });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddressContinue = () => {
    const validation = validateShippingAddress(draft.address);
    const nextErrors: ShippingAddressErrors = { ...validation.errors };
    const matchedZone = findShippingZoneByGovernorate(
      shippingZones,
      draft.address.governorate,
    );

    if (matchedZone) {
      delete nextErrors.governorate;
    } else {
      nextErrors.governorate =
        "Please select an active delivery governorate from the list.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    goToStep(2);
  };

  const handleConfirmOrder = async () => {
    if (submittingRef.current) return;

    const validation = validateShippingAddress(draft.address);
    const nextErrors: ShippingAddressErrors = { ...validation.errors };
    if (selectedZone) {
      delete nextErrors.governorate;
    } else {
      nextErrors.governorate =
        "Selected shipping zone is unavailable. Please choose an active governorate.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      goToStep(1);
      return;
    }

    if (unavailableItemCount > 0) {
      setSubmitError(
        "One or more items in your bag are unavailable. Please return to your bag and remove them before placing your order.",
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const confirmedOrder = await createOrder({
        shippingZoneId: selectedZone!.id,
        shippingAddress: draft.address,
      });

      setIsOrderCompleted(true);
      writeLastConfirmedOrder(confirmedOrder);
      clearCheckoutDraft();

      // Backend transaction already cleared the authenticated cart; refresh CartProvider now
      await refreshCart();

      toast.success(
        `Order ${confirmedOrder.orderNumber} has been placed successfully.`,
        {
          title: "Order Confirmed",
          dedupeKey: `checkout-success-${confirmedOrder.id}`,
        },
      );

      router.replace(
        `/checkout/success?orderId=${encodeURIComponent(confirmedOrder.id)}`,
      );
    } catch (error) {
      // Preserve cart & draft on failure; map Backend Zod field errors back to Step 1
      if (isValidationError(error)) {
        const mapped = error.toFieldErrors(CHECKOUT_FIELD_ALIASES);
        if (Object.keys(mapped).length > 0) {
          setErrors(mapped as ShippingAddressErrors);
          goToStep(1);
        }
      }

      toast.apiError(
        error,
        "Unable to place your order right now. Your shopping bag has been preserved — please try again.",
        { dedupeKey: "checkout-submit-error" },
      );

      setSubmitError(
        isApiError(error)
          ? error.message
          : "Unable to place your order right now. Your shopping bag has been preserved — please try again.",
      );
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (!isHydrated || isCartLoading || (items.length === 0 && !isOrderCompleted)) {
    return (
      <main className="flex-1 bg-background">
        <Container className="py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Skeleton className="h-[460px] w-full" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-80 w-full" />
            </div>
          </div>
        </Container>
      </main>
    );
  }

  // Guard against stale step 2/3 draft if selectedZone is missing or address is invalid
  const draftValidation = validateShippingAddress(draft.address);
  const draftErrorsWithoutGov = { ...draftValidation.errors };
  if (selectedZone) delete draftErrorsWithoutGov.governorate;
  const effectiveStep: CheckoutStep =
    draft.step > 1 &&
    (!selectedZone || Object.keys(draftErrorsWithoutGov).length > 0)
      ? 1
      : draft.step;

  return (
    <main className="flex-1 bg-background">
      {/* Editorial Checkout Header */}
      <section className="border-b border-border bg-surface-subtle/70">
        <Container className="py-7 sm:py-9 lg:py-11">
          <Breadcrumb
            items={[
              { label: t("nav.home"), href: "/" },
              { label: t("cart.title"), href: "/cart" },
              { label: t("cart.checkout") },
            ]}
            className="mb-4"
          />
          <SectionHeading
            as="h1"
            eyebrow={t("checkout.eyebrow")}
            title={t("checkout.title")}
            description={t("checkout.description")}
            size="md"
          />

          <div className="mt-6 max-w-2xl">
            <CheckoutStepper
              currentStep={effectiveStep}
              onStepSelect={(target) => {
                if (target < effectiveStep) goToStep(target);
              }}
            />
          </div>
        </Container>
      </section>

      <Container className="py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Multi-step Checkout Form */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={effectiveStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              >
                {effectiveStep === 1 ? (
                  <ShippingAddressStep
                    address={draft.address}
                    errors={errors}
                    shippingZones={shippingZones}
                    selectedZone={selectedZone}
                    isLoadingZones={isLoadingZones}
                    zonesError={zonesError}
                    onRetryZones={() => {
                      clearShippingZonesCache();
                      setZonesRetryToken((t) => t + 1);
                    }}
                    onChange={handleFieldChange}
                    onNext={handleAddressContinue}
                  />
                ) : effectiveStep === 2 && selectedZone ? (
                  <OrderReviewStep
                    address={draft.address}
                    selectedZone={selectedZone}
                    items={items}
                    originalSubtotalEgp={originalSubtotalEgp}
                    subtotalEgp={subtotalEgp}
                    discountEgp={discountEgp}
                    shippingCostEgp={shippingCostEgp}
                    totalEgp={totalEgp}
                    onEditAddress={() => goToStep(1)}
                    onNext={() => goToStep(3)}
                  />
                ) : selectedZone ? (
                  <ConfirmationStep
                    address={draft.address}
                    selectedZone={selectedZone}
                    itemCount={itemCount}
                    originalSubtotalEgp={originalSubtotalEgp}
                    subtotalEgp={subtotalEgp}
                    discountEgp={discountEgp}
                    shippingCostEgp={shippingCostEgp}
                    totalEgp={totalEgp}
                    isSubmitting={isSubmitting}
                    submitError={submitError}
                    onBack={() => goToStep(2)}
                    onConfirmOrder={() => void handleConfirmOrder()}
                  />
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Sticky Summary Sidebar */}
          <div className="lg:sticky lg:top-28 lg:col-span-4">
            <CheckoutSummarySidebar
              items={items}
              itemCount={itemCount}
              originalSubtotalEgp={originalSubtotalEgp}
              subtotalEgp={subtotalEgp}
              discountEgp={discountEgp}
              selectedZone={selectedZone}
              totalEgp={totalEgp}
            />
          </div>
        </div>
      </Container>
    </main>
  );
}

export function CheckoutFlow() {
  return (
    <AuthGuard>
      <CheckoutFlowContent />
    </AuthGuard>
  );
}
