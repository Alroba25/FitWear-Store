"use client";

import { useState } from "react";
import { BrandLogo } from "@/components/layout";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Container,
  FadeIn,
  HoverLift,
  ImageTransition,
  Input,
  Modal,
  ScrollReveal,
  SectionHeading,
  Select,
  Skeleton,
  SlideUp,
  Spinner,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui";

const BRAND_COLORS = [
  {
    name: "Off-White",
    hex: "#FAF9F6",
    token: "--brand-off-white",
    usage: "Primary canvas & editorial page background",
    swatchClass: "bg-brand-off-white border border-border-strong",
  },
  {
    name: "White",
    hex: "#FFFFFF",
    token: "--brand-white",
    usage: "Elevated cards, modals, and form surfaces",
    swatchClass: "bg-brand-white border border-border-strong",
  },
  {
    name: "Warm Beige",
    hex: "#E8E1D8",
    token: "--brand-warm-beige",
    usage: "Warm panels, dividers, badges, secondary buttons",
    swatchClass: "bg-brand-warm-beige border border-border-strong",
  },
  {
    name: "Charcoal",
    hex: "#222222",
    token: "--brand-charcoal",
    usage: "Primary body copy & interactive labels",
    swatchClass: "bg-brand-charcoal",
  },
  {
    name: "Black",
    hex: "#111111",
    token: "--brand-black",
    usage: "Headings, primary CTAs, high-contrast accents",
    swatchClass: "bg-brand-black",
  },
  {
    name: "Gold Accent",
    hex: "#B89B5E",
    token: "--brand-gold",
    usage: "Used sparingly for focus rings, eyebrows & luxury accents",
    swatchClass: "bg-brand-gold",
  },
] as const;

const DEPARTMENT_OPTIONS = [
  { label: "Women", value: "women" },
  { label: "Men", value: "men" },
  { label: "Kids", value: "kids" },
];

const CATEGORY_OPTIONS = [
  { label: "Clothing", value: "clothing" },
  { label: "Shoes", value: "shoes" },
  { label: "Bags", value: "bags" },
  { label: "Accessories", value: "accessories" },
];

const EDITORIAL_CARDS = [
  {
    category: "Women · Clothing",
    title: "Tailored Linen Trench",
    price: "$240",
    tag: "New Arrival",
    tone: "from-[#EDE6DC] via-[#E4DACB] to-[#D8CBB8]",
  },
  {
    category: "Men · Shoes",
    title: "Minimalist Leather Loafer",
    price: "$195",
    tag: "Bestseller",
    tone: "from-[#E6E2DC] via-[#D8D1C7] to-[#C8BFB2]",
  },
  {
    category: "Accessories · Bags",
    title: "Structured Atelier Tote",
    price: "$280",
    tag: "Limited",
    tone: "from-[#EFECE6] via-[#E3DBD0] to-[#D4C7B5]",
  },
  {
    category: "Kids · Clothing",
    title: "Organic Cotton Knit Set",
    price: "$85",
    tag: "Essentials",
    tone: "from-[#F3EFE9] via-[#E8E1D8] to-[#DDD3C5]",
  },
] as const;

export function DesignSystemPreview() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [department, setDepartment] = useState("women");
  const [category, setCategory] = useState("clothing");
  const [newsletterChecked, setNewsletterChecked] = useState(true);
  const [termsChecked, setTermsChecked] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Internal Preview Header */}
      <header className="border-b border-border bg-surface">
        <Container className="py-10 sm:py-12">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <BrandLogo surface="light" size="md" href="/" priority />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="gold" dot>
                    Internal Preview
                  </Badge>
                  <Badge variant="outline">Phase 02</Badge>
                </div>
                <h1 className="mt-2 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
                  FitWear Design System
                </h1>
                <p className="mt-1 text-sm text-muted">
                  Approved brand palette, typography scale, accessible UI
                  primitives, and motion foundation.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href="#colors"
                className="rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium tracking-wide uppercase text-muted transition-editorial hover:bg-surface-subtle hover:text-heading"
              >
                Colors
              </a>
              <a
                href="#typography"
                className="rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium tracking-wide uppercase text-muted transition-editorial hover:bg-surface-subtle hover:text-heading"
              >
                Typography
              </a>
              <a
                href="#components"
                className="rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium tracking-wide uppercase text-muted transition-editorial hover:bg-surface-subtle hover:text-heading"
              >
                Components
              </a>
              <a
                href="#animations"
                className="rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium tracking-wide uppercase text-muted transition-editorial hover:bg-surface-subtle hover:text-heading"
              >
                Motion
              </a>
              <a
                href="#responsive"
                className="rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium tracking-wide uppercase text-muted transition-editorial hover:bg-surface-subtle hover:text-heading"
              >
                Responsive
              </a>
            </div>
          </div>
        </Container>
      </header>

      <Container className="mt-14 space-y-20">
        {/* 1. Colors */}
        <section id="colors" className="scroll-mt-8 space-y-8">
          <SectionHeading
            eyebrow="01 · Brand Palette"
            title="Approved Color System"
            description="A calm, tactile neutral palette grounded in off-white, warm beige, and deep charcoal. Gold (#B89B5E) is reserved sparingly for refined accents."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_COLORS.map((color) => (
              <Card key={color.hex} padding="none" className="flex flex-col">
                <div className={`h-24 w-full ${color.swatchClass}`} />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-heading">
                      {color.name}
                    </h3>
                    <code className="text-xs font-medium text-muted">
                      {color.hex}
                    </code>
                  </div>
                  <p className="mt-2 text-xs text-muted leading-relaxed">
                    {color.usage}
                  </p>
                  <code className="mt-3 text-[11px] text-subtle">
                    var({color.token})
                  </code>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* 2. Typography */}
        <section id="typography" className="scroll-mt-8 space-y-8">
          <SectionHeading
            eyebrow="02 · Typography"
            title="Editorial & UI Type Scale"
            description="Playfair Display brings quiet editorial elegance to selected headings, paired with Plus Jakarta Sans for crisp readability across product catalogs and forms."
          />

          <Card padding="lg" className="space-y-8">
            <div className="space-y-6 divide-y divide-border">
              <div className="pb-6">
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
                  Display Large · Playfair Display
                </span>
                <p className="mt-2 font-display text-4xl font-medium tracking-tight text-heading sm:text-5xl">
                  Timeless Silhouettes for Every Season
                </p>
              </div>

              <div className="py-6">
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-muted">
                  Editorial Section Heading · Playfair Display
                </span>
                <p className="mt-2 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
                  Curated Essentials for Women, Men &amp; Kids
                </p>
              </div>

              <div className="py-6">
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-muted">
                  UI Heading · Plus Jakarta Sans Semibold
                </span>
                <p className="mt-2 text-lg font-semibold text-heading">
                  Clothing, Shoes, Bags &amp; Accessories
                </p>
              </div>

              <div className="pt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <span className="text-xs font-semibold tracking-[0.16em] uppercase text-muted">
                    Body Regular (15px)
                  </span>
                  <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-foreground">
                    Thoughtfully proportioned garments crafted with refined
                    fabrics, clean tailoring, and effortless everyday wearability.
                  </p>
                </div>
                <div>
                  <span className="text-xs font-semibold tracking-[0.16em] uppercase text-muted">
                    Caption &amp; Metadata (12px)
                  </span>
                  <p className="mt-2 text-xs tracking-wide text-muted leading-relaxed">
                    FREE EXPRESS SHIPPING ON ORDERS OVER $150 · COMPLIMENTARY
                    RETURNS WITHIN 30 DAYS
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* 3. Buttons */}
        <section id="components" className="scroll-mt-8 space-y-8">
          <SectionHeading
            eyebrow="03 · Actions"
            title="Buttons"
            description="High-contrast primary actions, warm tactile secondary buttons, and restrained gold accents with accessible focus rings."
          />

          <Card padding="lg" className="space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
                Variants
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="accent">Gold Accent</Button>
                <Button variant="danger">Remove Item</Button>
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-6">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
                Sizes &amp; States
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large CTA</Button>
                <Button isLoading loadingText="Adding...">
                  Add to Bag
                </Button>
                <Button disabled>Sold Out</Button>
              </div>
            </div>
          </Card>
        </section>

        {/* 4. Form Controls */}
        <section className="space-y-8">
          <SectionHeading
            eyebrow="04 · Form Controls"
            title="Inputs, Selects & Checkboxes"
            description="Accessible form elements with clear labels, helper messages, validation errors, and subtle gold focus rings."
          />

          <Card padding="lg">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@fitwear.store"
                helperText="We will send order updates to this address."
                required
              />

              <Input
                label="Promo Code"
                defaultValue="INVALID20"
                error="This promotional code has expired."
              />

              <Select
                label="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                options={DEPARTMENT_OPTIONS}
                helperText="Select a FitWear collection."
              />

              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={CATEGORY_OPTIONS}
                helperText="Filter across product categories."
              />

              <Input
                label="Disabled Field"
                value="Standard Shipping — Free"
                disabled
              />

              <div className="flex flex-col justify-center gap-4 pt-1">
                <Checkbox
                  label="Subscribe to seasonal lookbooks"
                  description="Receive curated Men, Women, and Kids collection previews."
                  checked={newsletterChecked}
                  onChange={(e) => setNewsletterChecked(e.target.checked)}
                />
                <Checkbox
                  label="Accept terms & privacy policy"
                  checked={termsChecked}
                  onChange={(e) => setTermsChecked(e.target.checked)}
                  error={
                    !termsChecked
                      ? "Please confirm to continue checkout."
                      : undefined
                  }
                />
              </div>
            </div>
          </Card>
        </section>

        {/* 5. Badges */}
        <section className="space-y-8">
          <SectionHeading
            eyebrow="05 · Status & Labels"
            title="Badges"
            description="Compact labels for new arrivals, inventory status, and limited-edition pieces."
          />

          <Card padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="default">New Season</Badge>
              <Badge variant="dark">Bestseller</Badge>
              <Badge variant="outline">Clothing</Badge>
              <Badge variant="gold" dot>
                Atelier Edition
              </Badge>
              <Badge variant="success" dot>
                In Stock
              </Badge>
              <Badge variant="warning" dot>
                Low Stock
              </Badge>
              <Badge variant="danger">Sold Out</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <Badge size="sm" variant="outline">
                Small Badge
              </Badge>
              <Badge size="md" variant="default">
                Medium Badge
              </Badge>
              <Badge size="md" variant="gold">
                Gold Accent
              </Badge>
            </div>
          </Card>
        </section>

        {/* 6. Cards */}
        <section className="space-y-8">
          <SectionHeading
            eyebrow="06 · Surfaces"
            title="Cards & Editorial Tiles"
            description="Flexible card variants for product listings, lookbook highlights, and warm editorial callouts."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card variant="default">
              <CardHeader>
                <Badge variant="outline" className="w-fit">
                  Default Card
                </Badge>
                <CardTitle className="mt-2">Clean White Surface</CardTitle>
                <CardDescription>
                  Crisp white background with subtle warm beige border for
                  structured storefront sections.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <span className="text-xs text-muted">Bordered</span>
                <Button size="sm" variant="ghost">
                  Explore
                </Button>
              </CardFooter>
            </Card>

            <Card variant="elevated" interactive>
              <CardHeader>
                <Badge variant="dark" className="w-fit">
                  Elevated · Interactive
                </Badge>
                <CardTitle className="mt-2">Hover Lift Card</CardTitle>
                <CardDescription>
                  Subtle elevation and smooth editorial hover lift for clickable
                  editorial features.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <span className="text-xs text-muted">Hover to preview</span>
                <Button size="sm" variant="outline">
                  View Details
                </Button>
              </CardFooter>
            </Card>

            <Card variant="warm">
              <CardHeader>
                <Badge variant="gold" className="w-fit">
                  Warm Beige Surface
                </Badge>
                <CardTitle className="mt-2">Editorial Highlight</CardTitle>
                <CardDescription>
                  Grounded in #E8E1D8 warm beige for seasonal announcements,
                  sizing guides, or gift services.
                </CardDescription>
              </CardHeader>
              <CardFooter className="border-border-strong">
                <span className="text-xs text-muted">Warm Surface</span>
                <Button size="sm" variant="primary">
                  Learn More
                </Button>
              </CardFooter>
            </Card>
          </div>
        </section>

        {/* 7. Feedback: Modal, Skeleton, Spinner */}
        <section className="space-y-8">
          <SectionHeading
            eyebrow="07 · Feedback & Overlays"
            title="Modal, Skeleton & Spinner"
            description="Smooth loading placeholders, accessible status spinners, and keyboard-accessible modal dialogs."
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Modal Trigger */}
            <Card className="flex flex-col justify-between">
              <CardHeader>
                <CardTitle>Accessible Modal</CardTitle>
                <CardDescription>
                  Animated backdrop &amp; dialog transition, Escape key close,
                  body scroll lock, and focus restoration.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => setIsModalOpen(true)}>
                  Open Preview Modal
                </Button>
              </CardContent>
            </Card>

            {/* Skeleton */}
            <Card>
              <CardHeader>
                <CardTitle>Skeleton Loaders</CardTitle>
                <CardDescription>
                  Soft warm-beige shimmer that respects prefers-reduced-motion.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-28 w-full" />
                <Skeleton variant="text" className="w-3/4" />
                <Skeleton variant="text" className="w-1/2" />
              </CardContent>
            </Card>

            {/* Spinners */}
            <Card>
              <CardHeader>
                <CardTitle>Spinners</CardTitle>
                <CardDescription>
                  Three sizes and brand-aligned tones for inline and page-level
                  loading states.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-6 pt-2">
                <Spinner size="sm" tone="dark" />
                <Spinner size="md" tone="dark" />
                <Spinner size="lg" tone="gold" />
                <div className="inline-flex items-center justify-center rounded-[var(--radius-sm)] bg-brand-black p-3">
                  <Spinner size="md" tone="light" />
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 8. Animation System */}
        <section id="animations" className="scroll-mt-8 space-y-8">
          <SectionHeading
            eyebrow="08 · Motion System"
            title="Smooth Editorial Animations"
            description="Powered by Framer Motion with global prefers-reduced-motion support via MotionConfig. Subtle, purposeful, and performant."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAnimationKey((k) => k + 1)}
              >
                Replay Entrance
              </Button>
            }
          />

          <div
            key={animationKey}
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            <FadeIn>
              <Card className="h-full">
                <Badge variant="outline">FadeIn</Badge>
                <CardTitle className="mt-3">Soft Opacity Entrance</CardTitle>
                <CardDescription className="mt-1">
                  Clean, distraction-free reveal suited for editorial copy and
                  metadata blocks.
                </CardDescription>
              </Card>
            </FadeIn>

            <SlideUp delay={0.08}>
              <Card className="h-full">
                <Badge variant="outline">SlideUp</Badge>
                <CardTitle className="mt-3">Editorial Slide Up</CardTitle>
                <CardDescription className="mt-1">
                  18px vertical glide using our custom editorial cubic-bezier
                  curve for headlines and cards.
                </CardDescription>
              </Card>
            </SlideUp>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
              Staggered Children + HoverLift + ImageTransition (Scroll Reveal)
            </p>
            <StaggerContainer
              key={`stagger-${animationKey}`}
              inView={false}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {EDITORIAL_CARDS.map((item) => (
                <StaggerItem key={item.title}>
                  <HoverLift>
                    <Card padding="none" className="h-full">
                      <ImageTransition className="aspect-[4/5] w-full">
                        <div
                          className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${item.tone} p-4`}
                        >
                          <div className="flex justify-end">
                            <Badge variant="outline">{item.tag}</Badge>
                          </div>
                          <div className="flex items-end justify-between">
                            <span className="font-display text-xs tracking-[0.2em] uppercase text-brand-charcoal/70">
                              FitWear
                            </span>
                            <span className="text-[11px] text-brand-charcoal/60">
                              Hover zoom
                            </span>
                          </div>
                        </div>
                      </ImageTransition>
                      <div className="p-4">
                        <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-muted">
                          {item.category}
                        </p>
                        <div className="mt-1 flex items-baseline justify-between gap-2">
                          <h3 className="font-display text-base font-medium text-heading">
                            {item.title}
                          </h3>
                          <span className="text-sm font-semibold text-brand-black">
                            {item.price}
                          </span>
                        </div>
                      </div>
                    </Card>
                  </HoverLift>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>

          <ScrollReveal>
            <Card variant="warm" padding="lg">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Badge variant="gold" dot>
                    ScrollReveal
                  </Badge>
                  <h3 className="mt-2 font-display text-xl font-medium text-heading">
                    Viewport-Triggered Reveal
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    Reveals once when scrolled into view (`viewport.once = true`)
                    to keep scrolling crisp and avoid repetitive motion.
                  </p>
                </div>
                <Badge variant="outline">prefers-reduced-motion safe</Badge>
              </div>
            </Card>
          </ScrollReveal>
        </section>

        {/* 9. Responsive Foundation */}
        <section id="responsive" className="scroll-mt-8 space-y-8">
          <SectionHeading
            eyebrow="09 · Responsive Foundation"
            title="Mobile-First Breakpoints"
            description="Designed mobile-first and scaled across Tablet (md: 768px) and Desktop (lg: 1024px, xl: 1280px). Resize the viewport to observe the active tier."
          />

          <Card padding="lg" className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
                Active Viewport:
              </span>
              <Badge variant="dark" className="sm:hidden">
                Mobile (&lt; 640px)
              </Badge>
              <Badge variant="dark" className="hidden sm:inline-flex md:hidden">
                Large Mobile (sm · ≥ 640px)
              </Badge>
              <Badge variant="dark" className="hidden md:inline-flex lg:hidden">
                Tablet (md · ≥ 768px)
              </Badge>
              <Badge variant="dark" className="hidden lg:inline-flex xl:hidden">
                Desktop (lg · ≥ 1024px)
              </Badge>
              <Badge variant="gold" className="hidden xl:inline-flex">
                Wide Desktop (xl · ≥ 1280px)
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {["1 Col · Mobile", "2 Cols · sm/md", "4 Cols · lg+", "Container · 1280px"].map(
                (label, index) => (
                  <div
                    key={label}
                    className="rounded-[var(--radius-md)] border border-border bg-background p-4 text-center"
                  >
                    <p className="text-xs font-semibold tracking-[0.12em] uppercase text-brand-gold">
                      Slot 0{index + 1}
                    </p>
                    <p className="mt-1 text-sm font-medium text-heading">
                      {label}
                    </p>
                  </div>
                ),
              )}
            </div>
          </Card>
        </section>
      </Container>

      {/* Interactive Modal Demo */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="FitWear Size & Fit Guide"
        description="A preview of the accessible Modal component with smooth Framer Motion transitions."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsModalOpen(false)}>
              Confirm Selection
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-sm text-foreground">
          <p className="leading-relaxed">
            Our garments are tailored for a modern, relaxed silhouette across
            Women, Men, and Kids collections. Press{" "}
            <kbd className="rounded border border-border-strong bg-background px-1.5 py-0.5 text-xs font-medium text-heading">
              Esc
            </kbd>{" "}
            or click the backdrop to dismiss this dialog.
          </p>
          <div className="rounded-[var(--radius-md)] bg-surface-subtle p-4 text-xs text-muted">
            Tip: Focus automatically returns to the triggering button when the
            modal closes.
          </div>
        </div>
      </Modal>
    </div>
  );
}
