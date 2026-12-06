import { useEffect, useMemo, useRef, useState } from 'react';

interface GroceryItem {
  id: number;
  name: string;
  aisle: string;
  price: number;
  calories: number;
  protein_g: number;
}

interface MealItem {
  id: number;
  title: string;
  calories: number;
  protein_g: number;
}

interface ScheduledMeal extends MealItem {
  dayLabel: string;
  isToday: boolean;
}

interface StackEntry extends GroceryItem {
  stackIndex: number;
  isTop: boolean;
}

const GROCERY_DATA: GroceryItem[] = [
  { id: 1, name: 'Palak / Spinach (250g)', aisle: 'Fresh Produce', price: 30, calories: 58, protein_g: 7.2 },
  { id: 2, name: 'Sprouted Kala Chana (250g)', aisle: 'Fresh Produce', price: 40, calories: 410, protein_g: 22.0 },
  { id: 3, name: 'Dahi / Curd (400g)', aisle: 'Dairy & Fresh', price: 42, calories: 240, protein_g: 14.0 },
  { id: 4, name: 'Banana (6 pcs)', aisle: 'Fresh Produce', price: 45, calories: 534, protein_g: 6.6 },
  { id: 5, name: 'Ragi Flour (500g)', aisle: 'Millets & Flours', price: 48, calories: 1640, protein_g: 36.5 },
  { id: 6, name: 'Soya Chunks (200g)', aisle: 'Protein & Pantry', price: 52, calories: 690, protein_g: 104.0 },
  { id: 7, name: 'Eggs (6 pcs)', aisle: 'Dairy & Fresh', price: 54, calories: 468, protein_g: 37.8 },
  { id: 8, name: 'Papaya (1 whole)', aisle: 'Fresh Produce', price: 55, calories: 180, protein_g: 2.0 },
  { id: 9, name: 'Moong Dal (500g)', aisle: 'Pulses & Grains', price: 78, calories: 1735, protein_g: 120.0 },
  { id: 10, name: 'Oats / Daliya (500g)', aisle: 'Millets & Flours', price: 85, calories: 1890, protein_g: 64.0 },
  { id: 11, name: 'Toor Dal (500g)', aisle: 'Pulses & Grains', price: 92, calories: 1675, protein_g: 110.0 },
  { id: 12, name: 'Paneer (200g)', aisle: 'Dairy & Fresh', price: 95, calories: 530, protein_g: 36.0 },
  { id: 13, name: 'Brown Rice (1kg)', aisle: 'Pulses & Grains', price: 115, calories: 3620, protein_g: 75.0 },
  { id: 14, name: 'Cold Pressed Mustard Oil (500ml)', aisle: 'Oils & Spices', price: 125, calories: 4420, protein_g: 0.0 },
  { id: 15, name: 'Makhana / Fox Nuts (100g)', aisle: 'Dry Fruits & Seeds', price: 135, calories: 347, protein_g: 9.7 },
  { id: 16, name: 'Chia & Flax Seeds Mix (200g)', aisle: 'Dry Fruits & Seeds', price: 145, calories: 972, protein_g: 34.0 },
  { id: 17, name: 'Peanut Butter Natural (340g)', aisle: 'Protein & Pantry', price: 165, calories: 2040, protein_g: 85.0 },
  { id: 18, name: 'Almonds / Badam (250g)', aisle: 'Dry Fruits & Seeds', price: 240, calories: 1445, protein_g: 52.5 },
  { id: 19, name: 'Mixed Millet Combo Pack (2kg)', aisle: 'Millets & Flours', price: 320, calories: 6840, protein_g: 198.0 },
  { id: 20, name: 'Organic Desi Ghee (500ml)', aisle: 'Dairy & Fresh', price: 420, calories: 4480, protein_g: 0.0 },
];

const MEAL_DATA: MealItem[] = [
  { id: 1, title: 'Moong Dal Chilla & Mint Chutney', calories: 420, protein_g: 22 },
  { id: 2, title: 'Palak Paneer & 2 Ragi Rotis', calories: 540, protein_g: 28 },
  { id: 3, title: 'Sprouted Kala Chana & Papaya Bowl', calories: 390, protein_g: 19 },
  { id: 4, title: 'Curd Brown Rice & Roasted Peanuts', calories: 480, protein_g: 16 },
  { id: 5, title: 'Soya Bhurji & Daliya Khichdi', calories: 510, protein_g: 34 },
  { id: 6, title: 'Masala Egg / Besan Toast & Banana', calories: 450, protein_g: 24 },
  { id: 7, title: 'Ragi Malt, Almonds & Makhana Platter', calories: 410, protein_g: 15 },
];

const AISLE_ACCENTS: Record<string, { bar: string; text: string }> = {
  'Fresh Produce': { bar: 'bg-[#15803D]', text: 'text-[#15803D]' },
  'Dairy & Fresh': { bar: 'bg-[#0284C7]', text: 'text-[#0284C7]' },
  'Millets & Flours': { bar: 'bg-[#D97706]', text: 'text-[#B45309]' },
  'Pulses & Grains': { bar: 'bg-[#D97706]', text: 'text-[#B45309]' },
  'Protein & Pantry': { bar: 'bg-[#E11D48]', text: 'text-[#BE123C]' },
  'Dry Fruits & Seeds': { bar: 'bg-[#7C3AED]', text: 'text-[#6D28D9]' },
  'Oils & Spices': { bar: 'bg-[#EA580C]', text: 'text-[#C2410C]' },
};

const FAQ_ITEMS = [
  {
    q: 'How does prefix search find Indian groceries so fast?',
    a: 'Every item from the SQLite catalog is indexed character by character inside a Trie prefix tree on startup, so typing "pa" walks only two nodes to return Palak, Paneer, and Papaya.',
  },
  {
    q: 'How does the budget slider guarantee sorted items?',
    a: 'Groceries are stored in a Binary Search Tree ordered by rupee price. Moving the slider runs an in order traversal that prunes expensive branches and returns items from lowest to highest cost.',
  },
  {
    q: 'Why use a circular queue for weekly meal planning?',
    a: 'A fixed seven slot circular queue ensures today’s completed dish moves directly to the rear of the schedule, preventing repeated meals on back to back days and reducing food waste.',
  },
  {
    q: 'How does the undo button work in the shopping cart?',
    a: 'The cart uses a Last In, First Out stack. Adding an item pushes it to the top, and clicking Undo pops the top entry while recalculating total spend and protein.',
  },
  {
    q: 'How does NutriCart support UN SDG 3 and SDG 12?',
    a: 'It promotes Good Health and Well being (SDG 3) by surfacing protein and calorie metrics on staples, and Responsible Consumption (SDG 12) through structured budget planning and rotating zero waste meal schedules.',
  },
  {
    q: 'Can I run this locally with Python and SQLite?',
    a: 'Yes. The project ships with a lightweight Flask server, a built in sqlite3 database seeded on first launch, and pure HTML and CSS templates.',
  },
];

// 1. Trie (Prefix Tree)
class TrieNode {
  children = new Map<string, TrieNode>();
  isEnd = false;
  item: GroceryItem | null = null;
}

class GroceryTrie {
  private root = new TrieNode();

  insert(item: GroceryItem) {
    let node = this.root;
    for (const ch of item.name.toLowerCase()) {
      let next = node.children.get(ch);
      if (!next) {
        next = new TrieNode();
        node.children.set(ch, next);
      }
      node = next;
    }
    node.isEnd = true;
    node.item = item;
  }

  private collect(node: TrieNode, results: GroceryItem[]) {
    if (node.isEnd && node.item) results.push(node.item);
    for (const key of Array.from(node.children.keys()).sort()) {
      const child = node.children.get(key);
      if (child) this.collect(child, results);
    }
  }

  searchPrefix(prefix: string): GroceryItem[] {
    let node = this.root;
    for (const ch of prefix.trim().toLowerCase()) {
      const next = node.children.get(ch);
      if (!next) return [];
      node = next;
    }
    const results: GroceryItem[] = [];
    this.collect(node, results);
    return results;
  }
}

// 2. Binary Search Tree (Price ordered)
class BSTNode {
  left: BSTNode | null = null;
  right: BSTNode | null = null;
  item: GroceryItem;

  constructor(item: GroceryItem) {
    this.item = item;
  }
}

class PriceBST {
  private root: BSTNode | null = null;

  private isLess(a: GroceryItem, b: GroceryItem): boolean {
    if (a.price !== b.price) return a.price < b.price;
    return a.name.toLowerCase() < b.name.toLowerCase();
  }

  insert(item: GroceryItem) {
    if (!this.root) {
      this.root = new BSTNode(item);
      return;
    }
    let current = this.root;
    while (true) {
      if (this.isLess(item, current.item)) {
        if (!current.left) {
          current.left = new BSTNode(item);
          return;
        }
        current = current.left;
      } else {
        if (!current.right) {
          current.right = new BSTNode(item);
          return;
        }
        current = current.right;
      }
    }
  }

  itemsUnderBudget(maxBudget: number): GroceryItem[] {
    const results: GroceryItem[] = [];
    this.inorder(this.root, maxBudget, results);
    return results;
  }

  private inorder(node: BSTNode | null, maxBudget: number, results: GroceryItem[]) {
    if (!node) return;
    this.inorder(node.left, maxBudget, results);
    if (node.item.price <= maxBudget) {
      results.push(node.item);
      this.inorder(node.right, maxBudget, results);
    }
  }
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function PhosphorSearchIcon() {
  return (
    <svg className="h-4 w-4 text-zinc-400" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z" />
    </svg>
  );
}

function PhosphorLeafIcon() {
  return (
    <svg className="h-5 w-5 text-[#15803D]" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49c.57,15.92,5.21,32,13.79,47.85l-19.51,19.5a8,8,0,0,0,11.32,11.32l19.5-19.51C81,210.73,97.09,215.37,113,215.94q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.92,116.2,223.45,40.07ZM153.75,189.5c-22.75,13.78-49.68,14-76.71.77l88.63-88.62a8,8,0,0,0-11.32-11.32L65.73,179c-13.19-27-13-54,.77-76.71,22-36.37,74.8-56.25,143.16-54.12C211.79,116.53,191.91,169.36,153.75,189.5Z" />
    </svg>
  );
}

function PhosphorCaretIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-4 w-4 text-zinc-500 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        open ? 'rotate-180' : ''
      }`}
      viewBox="0 0 256 256"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z" />
    </svg>
  );
}

function Visual3DCard({
  src,
  alt,
  bgClass,
  aspectClass,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  bgClass: string;
  aspectClass: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`overflow-hidden rounded-xl border border-zinc-200 ${bgClass} ${aspectClass}`}>
      {failed ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
          <PhosphorLeafIcon />
          <span className="title-4 text-zinc-700">{fallbackTitle}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
        />
      )}
    </div>
  );
}

function RevealSection({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      className={`reveal-section ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </section>
  );
}

function TaglineRevealSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeCount, setActiveCount] = useState(0);

  const line1 = 'Better daily nutrition starts with'.split(' ');
  const line2 = 'what enters your kitchen basket.'.split(' ');
  const totalWords = line1.length + line2.length;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveCount(totalWords);
      return;
    }

    let rafId = 0;
    const updateWords = () => {
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const start = viewportH * 0.85;
      const end = viewportH * 0.35;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      setActiveCount(Math.round(progress * totalWords));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateWords);
    };

    updateWords();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [totalWords]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-label="Core benefit statement">
      <div ref={containerRef} className="mx-auto max-w-[680px] text-center">
        <p className="heading-3 text-zinc-900">
          <span className="block">
            {line1.map((word, idx) => (
              <span
                key={`l1-${idx}`}
                className={`tagline-word inline-block mr-2 ${idx < activeCount ? 'is-active' : ''}`}
              >
                {word}
              </span>
            ))}
          </span>
          <span className="block mt-2">
            {line2.map((word, idx) => {
              const globalIdx = line1.length + idx;
              return (
                <span
                  key={`l2-${idx}`}
                  className={`tagline-word inline-block mr-2 ${globalIdx < activeCount ? 'is-active' : ''}`}
                >
                  {word}
                </span>
              );
            })}
          </span>
        </p>
      </div>
    </section>
  );
}

export default function App() {
  const [prefix, setPrefix] = useState('');
  const [budget, setBudget] = useState(120);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [legalNote, setLegalNote] = useState<'privacy' | 'terms' | null>(null);

  const [queueState, setQueueState] = useState(() => ({
    slots: [...MEAL_DATA] as (MealItem | null)[],
    front: 0,
    rear: 6,
    size: 7,
    completedDays: 0,
  }));

  const [cartStack, setCartStack] = useState<GroceryItem[]>([]);

  const groceryTrie = useMemo(() => {
    const trie = new GroceryTrie();
    GROCERY_DATA.forEach((item) => trie.insert(item));
    return trie;
  }, []);

  const priceBst = useMemo(() => {
    const bst = new PriceBST();
    GROCERY_DATA.forEach((item) => bst.insert(item));
    return bst;
  }, []);

  const trieResults = useMemo(() => groceryTrie.searchPrefix(prefix), [groceryTrie, prefix]);
  const bstResults = useMemo(() => priceBst.itemsUnderBudget(budget), [priceBst, budget]);

  const scheduledMeals: ScheduledMeal[] = useMemo(() => {
    const list: ScheduledMeal[] = [];
    for (let offset = 0; offset < queueState.size; offset += 1) {
      const slotIndex = (queueState.front + offset) % 7;
      const meal = queueState.slots[slotIndex];
      if (meal) {
        const dayName = DAY_NAMES[(queueState.completedDays + offset) % 7];
        list.push({
          ...meal,
          dayLabel: offset === 0 ? 'Today' : dayName,
          isToday: offset === 0,
        });
      }
    }
    return list;
  }, [queueState]);

  const stackSummary = useMemo(() => {
    const totalCost = cartStack.reduce((sum, item) => sum + item.price, 0);
    const totalProtein = cartStack.reduce((sum, item) => sum + item.protein_g, 0);
    const totalCalories = cartStack.reduce((sum, item) => sum + item.calories, 0);
    const items: StackEntry[] = [...cartStack]
      .reverse()
      .map((item, idx) => ({
        ...item,
        stackIndex: cartStack.length - 1 - idx,
        isTop: idx === 0,
      }));
    return { itemCount: cartStack.length, totalCost, totalProtein, totalCalories, items };
  }, [cartStack]);

  const handlePushToCart = (item: GroceryItem) => {
    setCartStack((prev) => [...prev, item]);
  };

  const handlePopFromCart = () => {
    setCartStack((prev) => (prev.length === 0 ? prev : prev.slice(0, -1)));
  };

  const handleRotateMealDay = () => {
    setQueueState((prev) => {
      if (prev.size === 0) return prev;
      const nextSlots = [...prev.slots];
      const completedMeal = nextSlots[prev.front];
      nextSlots[prev.front] = null;
      const nextFront = (prev.front + 1) % 7;
      const nextRear = (prev.rear + 1) % 7;
      nextSlots[nextRear] = completedMeal;
      return {
        slots: nextSlots,
        front: nextFront,
        rear: nextRear,
        size: prev.size,
        completedDays: prev.completedDays + 1,
      };
    });
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <a
        href="#workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#1D1D1F] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* FLOATING TRANSLUCENT NAVIGATION BAR */}
      <header className="sticky top-4 z-40 px-4">
        <nav
          aria-label="Primary"
          className="mx-auto flex w-fit max-w-full items-center gap-6 rounded-full border border-zinc-200/80 bg-white/80 px-5 py-2 backdrop-blur-xl"
        >
          <a
            href="#top"
            className="flex items-center gap-2 rounded-lg px-1 text-[#1D1D1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
          >
            <PhosphorLeafIcon />
            <span className="title-3 font-semibold tracking-tight">NutriCart</span>
          </a>

          <div className="hidden items-center gap-6 md:flex">
            <a
              href="#workspace"
              className="title-4 rounded px-1 text-[#6E6E73] transition-colors duration-300 hover:text-[#1D1D1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              Workspace
            </a>
            <a
              href="#benefits"
              className="title-4 rounded px-1 text-[#6E6E73] transition-colors duration-300 hover:text-[#1D1D1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              Benefits
            </a>
            <a
              href="#how"
              className="title-4 rounded px-1 text-[#6E6E73] transition-colors duration-300 hover:text-[#1D1D1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              How it works
            </a>
            <a
              href="#faq"
              className="title-4 rounded px-1 text-[#6E6E73] transition-colors duration-300 hover:text-[#1D1D1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              FAQ
            </a>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('workspace')}
            className="hidden cursor-pointer rounded-full bg-[#15803D] px-4 py-1.5 button-sm text-white transition-all duration-300 hover:bg-[#166534] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 md:inline-flex"
          >
            Plan your cart
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
          >
            <span
              className={`h-0.5 w-4 bg-[#1D1D1F] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileMenuOpen ? 'translate-y-1 rotate-45' : ''
              }`}
            />
            <span
              className={`h-0.5 w-4 bg-[#1D1D1F] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileMenuOpen ? '-translate-y-1 -rotate-45' : ''
              }`}
            />
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-30 flex flex-col justify-between bg-white/95 p-8 pt-24 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-6">
              {[
                { label: 'Workspace', id: 'workspace', delay: '0ms' },
                { label: 'Benefits', id: 'benefits', delay: '60ms' },
                { label: 'How it works', id: 'how', delay: '120ms' },
                { label: 'FAQ', id: 'faq', delay: '180ms' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  style={{ animationDelay: link.delay }}
                  className="heading-4 cursor-pointer text-left text-[#1D1D1F] transition-opacity duration-300 hover:opacity-75"
                >
                  {link.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('workspace')}
              className="w-full cursor-pointer rounded-full bg-[#15803D] px-4 py-3 button-md text-white"
            >
              Plan your cart
            </button>
          </div>
        )}
      </header>

      <main id="top">
        {/* 1. HERO SECTION WITH 3D NUTRITION SHOWCASE */}
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center gap-3 caption-3">
                <span className="text-[#15803D]">UN SDG 3 Good Health</span>
                <span className="text-zinc-300">·</span>
                <span className="text-[#D97706]">UN SDG 12 Responsible Consumption</span>
              </div>
              <h1 className="heading-1 max-w-[680px] bg-gradient-to-r from-[#1D1D1F] to-[#6E6E73] bg-clip-text text-transparent">
                Plan nutritious Indian groceries
                <br />
                within your weekly budget.
              </h1>
              <p className="body-3 mt-6 max-w-[680px] text-[#6E6E73]">
                Search fresh fruits, vegetables, and protein staples by prefix, filter prices in real time, rotate balanced meals across seven days, and undo cart changes in one click.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('workspace')}
                  className="cursor-pointer rounded-full bg-[#15803D] px-6 py-3 button-md text-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#166534] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                >
                  Open live planner
                </button>
                <span className="caption-2 text-[#6E6E73]">
                  20 staples · 7 balanced meals
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-zinc-200 bg-white p-3">
                <Visual3DCard
                  src="/src/assets/images/hero_nutrition_3d_1796566450626.jpg"
                  alt="3D studio render of fresh papaya, spinach leaves, paneer cubes, and almonds"
                  bgClass="bg-[#FAFAFA]"
                  aspectClass="aspect-[4/3]"
                  fallbackTitle="Fresh Indian produce and protein staples"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE PRODUCT WORKSPACE */}
        <section id="workspace" className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-6">
            {/* Live Workspace Top Bar with Colorful Macro Summary */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
              <div>
                <h2 className="heading-5 text-zinc-900">Interactive planner workspace</h2>
                <p className="caption-2 text-zinc-500">
                  Color coded nutrition metrics across Trie, BST, Circular Queue, and Stack
                </p>
              </div>
              <div className="font-mono-tabular flex flex-wrap items-center gap-3 text-sm" aria-label="Live cart summary">
                <div className="rounded-lg border border-amber-200 bg-[#FFFBEB] px-3 py-2 text-[#B45309]">
                  Energy <strong>{stackSummary.totalCalories} kcal</strong>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-[#F0FDF4] px-3 py-2 text-[#15803D]">
                  Protein <strong>{stackSummary.totalProtein.toFixed(1)}g</strong>
                </div>
                <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] px-3 py-2 text-zinc-900">
                  Total <strong>₹{stackSummary.totalCost.toFixed(0)}</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Module 1: Trie Search */}
              <div className="rounded-xl border border-emerald-200 bg-[#F0FDF4] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="title-3 text-zinc-900">Grocery search</h3>
                  <span className="caption-4 text-[#15803D]">Trie prefix tree</span>
                </div>

                <div className="relative mb-3">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
                    <PhosphorSearchIcon />
                  </span>
                  <input
                    id="trie-input"
                    type="text"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    placeholder='Type prefix e.g. "pa" for Paneer'
                    aria-label="Search groceries by prefix"
                    className="h-10 w-full rounded-lg border border-emerald-200 bg-white pr-3 pl-9 text-sm text-zinc-900 outline-none transition-colors duration-300 focus:border-[#15803D]"
                  />
                </div>

                <div className="max-h-[248px] overflow-y-auto rounded-lg border border-zinc-200 bg-white">
                  {trieResults.length === 0 ? (
                    <div className="p-6 text-center body-6 text-zinc-500">
                      No staples match that prefix. Try &quot;pa&quot; or clear the input.
                    </div>
                  ) : (
                    <ul>
                      {trieResults.map((item) => {
                        const accent = AISLE_ACCENTS[item.aisle] ?? { bar: 'bg-[#15803D]', text: 'text-[#15803D]' };
                        return (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 border-b border-zinc-100 px-3 py-2.5 last:border-b-0"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${accent.bar}`} aria-hidden="true" />
                              <div className="min-w-0">
                                <div className="body-5 truncate text-zinc-900">{item.name}</div>
                                <div className="caption-5 text-zinc-500">
                                  <span className={accent.text}>{item.aisle}</span> · {item.protein_g.toFixed(0)}g protein
                                </div>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                              <span className="font-mono-tabular body-5 text-zinc-900">
                                ₹{item.price.toFixed(0)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handlePushToCart(item)}
                                className="cursor-pointer rounded-lg border border-emerald-200 bg-[#F0FDF4] px-2.5 py-1.5 button-Xsm text-[#15803D] transition-all duration-300 hover:border-[#15803D] hover:bg-[#15803D] hover:text-white active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                              >
                                Add
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              {/* Module 2: BST Budget Optimizer */}
              <div className="rounded-xl border border-amber-200 bg-[#FFFBEB] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="title-3 text-zinc-900">Budget optimizer</h3>
                  <span className="font-mono-tabular title-4 text-[#B45309]">
                    Under ₹{budget}
                  </span>
                </div>

                <div className="mb-3 flex h-10 items-center rounded-lg border border-amber-200 bg-white px-3">
                  <input
                    id="budget-slider"
                    type="range"
                    min={20}
                    max={500}
                    step={5}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    aria-label="Maximum item budget in rupees"
                    className="w-full cursor-pointer accent-[#D97706]"
                  />
                </div>

                <div className="max-h-[248px] overflow-y-auto rounded-lg border border-zinc-200 bg-white">
                  {bstResults.length === 0 ? (
                    <div className="p-6 text-center body-6 text-zinc-500">
                      No items under ₹{budget}. Move the slider right to expand results.
                    </div>
                  ) : (
                    <ul>
                      {bstResults.map((item) => {
                        const accent = AISLE_ACCENTS[item.aisle] ?? { bar: 'bg-[#D97706]', text: 'text-[#B45309]' };
                        return (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 border-b border-zinc-100 px-3 py-2.5 last:border-b-0"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${accent.bar}`} aria-hidden="true" />
                              <div className="min-w-0">
                                <div className="body-5 truncate text-zinc-900">{item.name}</div>
                                <div className="caption-5 text-zinc-500">
                                  <span className={accent.text}>{item.aisle}</span> · {item.calories} kcal
                                </div>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                              <span className="font-mono-tabular body-5 text-zinc-900">
                                ₹{item.price.toFixed(0)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handlePushToCart(item)}
                                className="cursor-pointer rounded-lg border border-amber-200 bg-[#FFFBEB] px-2.5 py-1.5 button-Xsm text-[#B45309] transition-all duration-300 hover:border-[#D97706] hover:bg-[#D97706] hover:text-white active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                              >
                                Add
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              {/* Module 3: Circular Queue Meal Planner */}
              <div className="rounded-xl border border-rose-200 bg-[#FFF1F2] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="title-3 text-zinc-900">Weekly meal rotation</h3>
                    <p className="caption-5 text-[#BE123C]">Seven day circular queue</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRotateMealDay}
                    className="cursor-pointer rounded-lg bg-[#E11D48] px-3 py-2 button-sm text-white transition-all duration-300 hover:bg-[#BE123C] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48]"
                  >
                    Rotate day
                  </button>
                </div>

                <ol className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
                  {scheduledMeals.map((meal) => (
                    <li
                      key={meal.id}
                      className={`grid grid-cols-[56px_1fr_auto] items-center gap-3 border-b border-zinc-100 px-3 py-2.5 last:border-b-0 ${
                        meal.isToday ? 'bg-[#FFF1F2]' : ''
                      }`}
                    >
                      <span
                        className={`caption-3 ${
                          meal.isToday ? 'text-[#E11D48]' : 'text-zinc-500'
                        }`}
                      >
                        {meal.dayLabel}
                      </span>
                      <span className="body-5 truncate text-zinc-900">{meal.title}</span>
                      <span className="font-mono-tabular caption-4 text-[#15803D]">
                        {meal.protein_g.toFixed(0)}g
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Module 4: LIFO Cart Stack */}
              <div className="rounded-xl border border-sky-200 bg-[#F0F9FF] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="title-3 text-zinc-900">Shopping cart stack</h3>
                    <p className="caption-5 text-[#0369A1]">Last in, first out undo</p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePopFromCart}
                    disabled={stackSummary.itemCount === 0}
                    className="cursor-pointer rounded-lg border border-sky-200 bg-white px-3 py-2 button-sm text-[#0369A1] transition-all duration-300 hover:bg-[#0284C7] hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                  >
                    Undo last
                  </button>
                </div>

                <div className="max-h-[280px] overflow-y-auto rounded-lg border border-zinc-200 bg-white">
                  {stackSummary.items.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="body-5 text-zinc-700">Your cart stack is empty</p>
                      <p className="caption-2 mt-1 text-zinc-500">
                        Click Add on any fruit, vegetable, or staple to push it onto the stack.
                      </p>
                    </div>
                  ) : (
                    <ul>
                      {stackSummary.items.map((item, idx) => (
                        <li
                          key={`${item.id}-${item.stackIndex}-${idx}`}
                          className={`flex items-center justify-between gap-3 border-b border-zinc-100 px-3 py-2.5 last:border-b-0 ${
                            item.isTop ? 'bg-[#F0F9FF]' : ''
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            {item.isTop && (
                              <span className="font-mono-tabular shrink-0 rounded bg-[#0284C7] px-1.5 py-0.5 text-xs font-semibold text-white">
                                TOP
                              </span>
                            )}
                            <span className="body-5 truncate text-zinc-900">{item.name}</span>
                          </div>
                          <span className="font-mono-tabular body-5 shrink-0 text-zinc-900">
                            ₹{item.price.toFixed(0)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. MANDATORY WORD BY WORD TAGLINE REVEAL */}
        <TaglineRevealSection />

        {/* 4. BENEFITS SECTION WITH 3D VISUAL ASSETS */}
        <RevealSection id="benefits" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-10 max-w-[680px]">
            <h2 className="heading-3 text-zinc-900">Visual nutrition for everyday kitchens</h2>
            <p className="body-3 mt-3 text-zinc-600">
              Every module pairs fast grocery lookup with balanced fruits, grains, and protein goals.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <article className="rounded-2xl border border-zinc-200 bg-white p-4">
              <Visual3DCard
                src="/src/assets/images/fruit_produce_3d_1796566451196.jpg"
                alt="3D render of banana, ruby pomegranate, and spinach leaf"
                bgClass="bg-[#F0FDF4]"
                aspectClass="aspect-square"
                fallbackTitle="Fresh fruits and leafy vegetables"
              />
              <div className="p-2 pt-4">
                <span className="font-mono-tabular caption-3 text-[#15803D]">01</span>
                <h3 className="heading-6 mt-2 text-zinc-900">Instant produce lookup</h3>
                <p className="body-6 mt-2 text-zinc-600">
                  <strong className="font-semibold text-zinc-900">Sub millisecond prefix filtering</strong> locates fresh fruits, greens, and staples by supermarket aisle.
                </p>
              </div>
            </article>

            <article className="rounded-2xl border border-zinc-200 bg-white p-4">
              <Visual3DCard
                src="/src/assets/images/protein_grains_3d_1796566451812.jpg"
                alt="3D render of moong dal lentils, chickpeas, and almonds"
                bgClass="bg-[#FFFBEB]"
                aspectClass="aspect-square"
                fallbackTitle="Whole pulses, grains, and protein"
              />
              <div className="p-2 pt-4">
                <span className="font-mono-tabular caption-3 text-[#D97706]">02</span>
                <h3 className="heading-6 mt-2 text-zinc-900">Ordered rupee budgets</h3>
                <p className="body-6 mt-2 text-zinc-600">
                  <strong className="font-semibold text-zinc-900">Sorted price traversal</strong> surfaces protein rich pulses and grains under your rupee cap.
                </p>
              </div>
            </article>

            <article className="rounded-2xl border border-zinc-200 bg-white p-4">
              <Visual3DCard
                src="/src/assets/images/balanced_meal_3d_1796566452943.jpg"
                alt="3D render of balanced Indian meal bowl with spinach, lentils, and vegetables"
                bgClass="bg-[#FFF1F2]"
                aspectClass="aspect-square"
                fallbackTitle="Balanced seven day meal bowls"
              />
              <div className="p-2 pt-4">
                <span className="font-mono-tabular caption-3 text-[#E11D48]">03</span>
                <h3 className="heading-6 mt-2 text-zinc-900">Zero repeat meal rotation</h3>
                <p className="body-6 mt-2 text-zinc-600">
                  <strong className="font-semibold text-zinc-900">Seven day circular queue</strong> cycles finished dishes to the rear to keep nutrition varied and cut waste.
                </p>
              </div>
            </article>
          </div>
        </RevealSection>

        {/* 5. HOW IT WORKS */}
        <RevealSection id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-10">
            <div className="mb-8 max-w-[680px]">
              <h2 className="heading-3 text-zinc-900">How NutriCart works</h2>
              <p className="body-3 mt-3 text-zinc-600">
                Three clear steps powered directly by Python data structures and SQLite persistence.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div>
                <div className="font-mono-tabular caption-3 text-[#15803D]">Step 01</div>
                <h3 className="title-2 mt-2 text-zinc-900">Search or cap your budget</h3>
                <p className="body-6 mt-2 text-zinc-600">
                  Type any prefix into the Trie search bar or slide the Binary Search Tree budget filter from ₹20 to ₹500.
                </p>
              </div>
              <div>
                <div className="font-mono-tabular caption-3 text-[#D97706]">Step 02</div>
                <h3 className="title-2 mt-2 text-zinc-900">Build your cart stack</h3>
                <p className="body-6 mt-2 text-zinc-600">
                  Add groceries onto the LIFO stack to track total protein grams and spend, or pop the top item with Undo.
                </p>
              </div>
              <div>
                <div className="font-mono-tabular caption-3 text-[#E11D48]">Step 03</div>
                <h3 className="title-2 mt-2 text-zinc-900">Complete and rotate meals</h3>
                <p className="body-6 mt-2 text-zinc-600">
                  Advance the circular meal queue after dinner so tomorrow always starts with a fresh, balanced Indian dish.
                </p>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* 6. FAQ */}
        <RevealSection id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <div className="mb-8 text-center">
            <h2 className="heading-3 text-zinc-900">Frequently asked questions</h2>
          </div>

          <div className="flex flex-col gap-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-xl border border-zinc-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  >
                    <span className="title-3 text-zinc-900">{item.q}</span>
                    <PhosphorCaretIcon open={isOpen} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 body-6 text-zinc-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </RevealSection>

        {/* 7. FINAL CTA */}
        <RevealSection className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-emerald-200 bg-[#F0FDF4] p-8 text-center sm:p-12">
            <h2 className="heading-3 mx-auto max-w-[680px] text-zinc-900">
              Start organizing your kitchen budget today
            </h2>
            <p className="body-3 mx-auto mt-3 max-w-[680px] text-zinc-600">
              Free local SQLite storage with zero external accounts required.
            </p>
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => scrollToSection('workspace')}
                className="cursor-pointer rounded-xl bg-[#15803D] px-4 py-2.5 button-md text-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#166534] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                Open live planner
              </button>
            </div>
          </div>
        </RevealSection>
      </main>

      {/* QUIET FOOTER */}
      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <div className="flex items-center gap-2">
            <PhosphorLeafIcon />
            <span className="title-4 text-zinc-900">NutriCart</span>
            <span className="caption-2 text-zinc-500">· UN SDG 3 and SDG 12</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalNote(legalNote === 'privacy' ? null : 'privacy')}
              className="caption-2 cursor-pointer text-zinc-600 hover:text-zinc-900"
            >
              Privacy policy
            </button>
            <button
              type="button"
              onClick={() => setLegalNote(legalNote === 'terms' ? null : 'terms')}
              className="caption-2 cursor-pointer text-zinc-600 hover:text-zinc-900"
            >
              Terms
            </button>
          </div>
        </div>
        {legalNote && (
          <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
            <div className="rounded-xl border border-zinc-200 bg-[#FAFAFA] p-4 caption-2 text-zinc-600">
              {legalNote === 'privacy'
                ? 'NutriCart stores grocery and meal records strictly in your local SQLite database with zero third party tracking.'
                : 'NutriCart is provided as an educational nutrition and grocery budgeting planner aligned with UN SDG 3 and SDG 12.'}
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
