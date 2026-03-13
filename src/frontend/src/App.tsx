import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ── Types ─────────────────────────────────────────────────────────────────────

interface MenuItem {
  id: string;
  name: string;
  price: number;
  emoji: string;
  image: string;
  tag: string;
  tagColor: string;
  contents: string[];
  description: string;
}

interface CartItem {
  item: MenuItem;
  qty: number;
}

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  showMenu?: boolean;
};

type AppView = "welcome" | "chat" | "confirmation";

let msgCounter = 0;
function nextMsgId() {
  msgCounter += 1;
  return `msg-${msgCounter}`;
}

// ── Menu Data ─────────────────────────────────────────────────────────────────

const MENU: MenuItem[] = [
  {
    id: "veg-thali",
    name: "Veg Thali",
    price: 120,
    emoji: "🌿",
    image: "/assets/generated/veg-thali.dim_600x400.jpg",
    tag: "Vegetarian",
    tagColor: "bg-green-mid/10 text-green-mid border-green-mid/20",
    contents: ["Dal", "Sabzi", "Rice", "2 Rotis", "Salad", "Pickle", "Papad"],
    description:
      "A wholesome vegetarian feast with home-style dal, seasonal sabzi, fluffy rice, and fresh accompaniments.",
  },
  {
    id: "special-veg-thali",
    name: "Special Veg Thali",
    price: 180,
    emoji: "✨",
    image: "/assets/generated/special-veg-thali.dim_600x400.jpg",
    tag: "Chef's Special",
    tagColor: "bg-saffron/10 text-saffron-dark border-saffron/20",
    contents: [
      "Dal Makhani",
      "Paneer Sabzi",
      "Rice",
      "4 Rotis",
      "Raita",
      "Salad",
      "Pickle",
      "Papad",
      "Sweet",
    ],
    description:
      "Our signature thali with rich Dal Makhani, creamy Paneer Sabzi, and a sweet finish to complete your meal.",
  },
  {
    id: "non-veg-thali",
    name: "Non-Veg Thali",
    price: 220,
    emoji: "🍗",
    image: "/assets/generated/nonveg-thali.dim_600x400.jpg",
    tag: "Non-Vegetarian",
    tagColor: "bg-spice/10 text-spice border-spice/20",
    contents: [
      "Chicken Curry",
      "Dal",
      "Rice",
      "4 Rotis",
      "Raita",
      "Salad",
      "Pickle",
      "Papad",
    ],
    description:
      "A hearty non-veg spread with succulent Chicken Curry, comforting dal, rice, and all the classic sides.",
  },
];

// ── Chat Assistant Logic ───────────────────────────────────────────────────────

function getAssistantReply(input: string): {
  text: string;
  showMenu?: boolean;
} {
  const msg = input.toLowerCase().trim();

  if (
    msg.includes("hello") ||
    msg.includes("hi") ||
    msg.includes("hey") ||
    msg.includes("namaste")
  ) {
    return {
      text: "🙏 Namaste! Welcome to THALIWALA! I'm delighted to assist you today. Would you like to explore our menu, place an order, or learn about us?",
    };
  }

  if (
    msg.includes("menu") ||
    msg.includes("what do you have") ||
    msg.includes("food") ||
    msg.includes("what's available") ||
    msg.includes("show menu")
  ) {
    return {
      text: "🍽️ Here's our delicious menu! We serve authentic Indian thalis made fresh every day:",
      showMenu: true,
    };
  }

  if (
    msg.includes("order") ||
    msg.includes("want") ||
    msg.includes("buy") ||
    msg.includes("get")
  ) {
    return {
      text: "🛒 Wonderful! Please browse our menu and click \"Add to Order\" on the thali(s) you'd like. I'll help you confirm everything!",
      showMenu: true,
    };
  }

  if (msg.includes("veg thali") && !msg.includes("special")) {
    return {
      text: "🌿 Our Veg Thali is ₹120 and includes: Dal, Sabzi, Rice, 2 Rotis, Salad, Pickle & Papad. It's our most popular everyday meal — filling, nutritious, and full of homestyle flavour!",
    };
  }

  if (msg.includes("special")) {
    return {
      text: "✨ Our Special Veg Thali at ₹180 is truly a royal spread! It includes Dal Makhani, Paneer Sabzi, Rice, 4 Rotis, Raita, Salad, Pickle, Papad, and a Sweet dessert. Perfect for a celebratory meal!",
    };
  }

  if (
    msg.includes("non-veg") ||
    msg.includes("nonveg") ||
    msg.includes("chicken") ||
    msg.includes("non veg")
  ) {
    return {
      text: "🍗 Our Non-Veg Thali at ₹220 features tender Chicken Curry, Dal, Rice, 4 Rotis, Raita, Salad, Pickle & Papad. Rich, hearty, and deeply satisfying!",
    };
  }

  if (
    msg.includes("price") ||
    msg.includes("cost") ||
    msg.includes("how much") ||
    msg.includes("rate") ||
    msg.includes("₹")
  ) {
    return {
      text: "💰 Our thali prices:\n\n🌿 Veg Thali — ₹120\n✨ Special Veg Thali — ₹180\n🍗 Non-Veg Thali — ₹220\n\nAll thalis are freshly prepared and served with love! Would you like to place an order?",
    };
  }

  if (
    msg.includes("thank") ||
    msg.includes("thanks") ||
    msg.includes("shukriya")
  ) {
    return {
      text: "🙏 It's our pleasure to serve you! At THALIWALA, every meal is prepared with love and tradition. Come back anytime!",
    };
  }

  if (msg.includes("about") || msg.includes("thaliwala")) {
    return {
      text: "🏮 THALIWALA is your go-to destination for authentic Indian thali meals. We believe every meal should feel like a feast — wholesome, flavourful, and made with heart. Our recipes are inspired by traditional Indian home cooking, served fresh daily.",
    };
  }

  if (
    msg.includes("delivery") ||
    msg.includes("pickup") ||
    msg.includes("takeaway")
  ) {
    return {
      text: "🚴 We offer both home delivery and in-store pickup! Simply place your order and we'll ask for your preference before confirming.",
    };
  }

  if (
    msg.includes("time") ||
    msg.includes("how long") ||
    msg.includes("wait")
  ) {
    return {
      text: "⏱️ Our thalis are freshly prepared in about 15–20 minutes. Delivery typically takes 30–45 minutes depending on your location. Pickup is ready in 15 minutes!",
    };
  }

  return {
    text: "😊 I'm here to help you with our menu and orders! Type 'menu' to see our thalis, 'price' for costs, or just tell me what you'd like to eat!",
  };
}

// ── Menu Card ─────────────────────────────────────────────────────────────────

function MenuCard({
  item,
  index,
  onAdd,
  inCart,
}: {
  item: MenuItem;
  index: number;
  onAdd: (item: MenuItem) => void;
  inCart: boolean;
}) {
  return (
    <motion.div
      data-ocid={`menu.item.${index + 1}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4, ease: "easeOut" }}
      className="thali-card flex flex-col"
    >
      {/* Food image */}
      <div className="relative overflow-hidden rounded-t-2xl h-44">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute bottom-3 left-3">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full border backdrop-blur-sm bg-white/80 ${item.tagColor}`}
          >
            {item.tag}
          </span>
        </div>
        <div className="absolute top-3 right-3 text-2xl">{item.emoji}</div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-lg text-foreground leading-tight">
            {item.name}
          </h3>
          <span className="price-badge shrink-0">₹{item.price}</span>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {item.description}
        </p>

        {/* Contents list */}
        <div className="flex flex-wrap gap-1.5">
          {item.contents.map((c) => (
            <span
              key={c}
              className="text-xs px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-medium"
            >
              {c}
            </span>
          ))}
        </div>

        <button
          type="button"
          data-ocid={`menu.add_button.${index + 1}`}
          onClick={() => onAdd(item)}
          className="add-to-order-btn mt-auto"
        >
          {inCart ? "✓ Add Another" : "+ Add to Order"}
        </button>
      </div>
    </motion.div>
  );
}

// ── Cart Panel ────────────────────────────────────────────────────────────────

function CartPanel({
  cart,
  onQtyChange,
  onConfirm,
}: {
  cart: CartItem[];
  onQtyChange: (id: string, delta: number) => void;
  onConfirm: () => void;
}) {
  const total = cart.reduce((sum, c) => sum + c.item.price * c.qty, 0);

  return (
    <motion.div
      data-ocid="cart.panel"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="bg-card border border-border rounded-2xl overflow-hidden shadow-warm"
    >
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center gap-2"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.28 0.08 145), oklch(0.38 0.10 145))",
        }}
      >
        <span className="text-xl">🛒</span>
        <h3 className="font-display font-bold text-white text-base">
          Your Order
        </h3>
        <span className="ml-auto text-white/80 text-sm">
          {cart.reduce((s, c) => s + c.qty, 0)} item
          {cart.reduce((s, c) => s + c.qty, 0) !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Items */}
      <div className="p-4 space-y-3">
        {cart.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">
            No items yet. Browse the menu!
          </p>
        ) : (
          cart.map((c) => (
            <div key={c.item.id} className="flex items-center gap-3">
              <span className="text-lg">{c.item.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {c.item.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  ₹{c.item.price} × {c.qty} ={" "}
                  <span className="font-semibold text-saffron-dark">
                    ₹{c.item.price * c.qty}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => onQtyChange(c.item.id, -1)}
                  aria-label={`Remove one ${c.item.name}`}
                >
                  −
                </button>
                <span className="w-6 text-center font-bold text-sm">
                  {c.qty}
                </span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => onQtyChange(c.item.id, 1)}
                  aria-label={`Add one ${c.item.name}`}
                >
                  +
                </button>
              </div>
            </div>
          ))
        )}

        {cart.length > 0 && (
          <>
            <Separator className="my-1" />
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Total</span>
              <span className="font-display font-bold text-xl text-saffron-dark">
                ₹{total}
              </span>
            </div>

            <button
              type="button"
              data-ocid="cart.confirm_button"
              onClick={onConfirm}
              className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all duration-200 animate-pulse-warm"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.28 0.08 145), oklch(0.38 0.10 145))",
              }}
            >
              Confirm Order →
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<AppView>("welcome");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: nextMsgId(),
      role: "assistant",
      text: "🙏 Namaste! Welcome to THALIWALA! I'm your personal food assistant. I'm here to help you explore our menu, answer questions, and place your order. How can I help you today?",
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [orderType, setOrderType] = useState<"delivery" | "pickup" | null>(
    null,
  );
  const [confirmStep, setConfirmStep] = useState<"choose" | "done">("choose");
  const scrollRef = useRef<HTMLDivElement>(null);
  const msgCountRef = useRef(messages.length);

  // Auto-scroll chat to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current && messages.length !== msgCountRef.current) {
      msgCountRef.current = messages.length;
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: nextMsgId(), role: "user", text };
    const reply = getAssistantReply(text);
    const assistantMsg: ChatMessage = {
      id: nextMsgId(),
      role: "assistant",
      text: reply.text,
      showMenu: reply.showMenu,
    };
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInputVal("");
  };

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c,
        );
      }
      return [...prev, { item, qty: 1 }];
    });
    setShowCart(true);
    toast.success(`${item.emoji} ${item.name} added to order!`, {
      duration: 2000,
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart((prev) => {
      const updated = prev
        .map((c) => (c.item.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
      if (updated.length === 0) setShowCart(false);
      return updated;
    });
  };

  const handleConfirmOrder = () => {
    setView("confirmation");
    setConfirmStep("choose");
  };

  const handleOrderType = (type: "delivery" | "pickup") => {
    setOrderType(type);
    setConfirmStep("done");
  };

  const total = cart.reduce((s, c) => s + c.item.price * c.qty, 0);
  const cartCount = cart.reduce((s, c) => s + c.qty, 0);

  // ── Welcome Screen ─────────────────────────────────────────────────────────
  if (view === "welcome") {
    return (
      <div className="min-h-screen flex flex-col">
        {/* Decorative background circles */}
        <div
          className="fixed inset-0 pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, oklch(0.72 0.18 55) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full opacity-15"
            style={{
              background:
                "radial-gradient(circle, oklch(0.42 0.11 145) 0%, transparent 70%)",
            }}
          />
        </div>

        <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 relative z-10">
          {/* Logo area */}
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-center mb-10"
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
              className="text-7xl mb-4 select-none"
            >
              🍛
            </motion.div>
            <h1 className="font-display font-bold text-5xl sm:text-7xl tracking-tight mb-2 leading-none">
              <span
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.65 0.18 48), oklch(0.50 0.16 40))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                THALIWALA
              </span>
            </h1>
            <p className="font-heading text-muted-foreground text-lg sm:text-xl italic mt-2">
              Authentic Indian Thalis · Made with Love
            </p>

            <div
              className="mx-auto mt-4 h-px w-32"
              style={{
                background:
                  "linear-gradient(90deg, transparent, oklch(0.65 0.18 48), transparent)",
              }}
            />
          </motion.div>

          {/* Assistant greeting card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="bg-card border border-border rounded-3xl p-6 max-w-md w-full mb-8 shadow-warm"
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.72 0.18 55), oklch(0.60 0.16 45))",
                }}
              >
                🤖
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm mb-1">
                  THALIWALA Assistant
                </p>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  🙏 Namaste! Welcome to THALIWALA! I&apos;m here to help you
                  explore our menu, answer your questions, and place your order.
                  What would you like to do today?
                </p>
              </div>
            </div>
          </motion.div>

          {/* Quick action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-md"
          >
            <button
              type="button"
              data-ocid="nav.menu_button"
              onClick={() => {
                setView("chat");
                setTimeout(() => {
                  sendMessage("show menu");
                }, 100);
              }}
              className="flex flex-col items-center gap-2 p-5 rounded-2xl border-2 border-border bg-card hover:border-saffron hover:shadow-warm transition-all duration-200 group"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">
                🍽️
              </span>
              <span className="font-semibold text-sm text-foreground">
                See Menu
              </span>
              <span className="text-xs text-muted-foreground text-center">
                View all thalis
              </span>
            </button>

            <button
              type="button"
              data-ocid="nav.order_button"
              onClick={() => {
                setView("chat");
                setTimeout(() => {
                  sendMessage("I want to order");
                }, 100);
              }}
              className="flex flex-col items-center gap-2 p-5 rounded-2xl border-2 text-white transition-all duration-200 group"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.65 0.18 48), oklch(0.55 0.16 40))",
                borderColor: "oklch(0.55 0.16 40)",
              }}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">
                🛒
              </span>
              <span className="font-semibold text-sm">Place Order</span>
              <span className="text-xs text-white/80 text-center">
                Order your thali
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setView("chat");
                setTimeout(() => {
                  sendMessage("Tell me about Thaliwala");
                }, 100);
              }}
              className="flex flex-col items-center gap-2 p-5 rounded-2xl border-2 border-border bg-card hover:border-green-mid hover:shadow-warm transition-all duration-200 group"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">
                🏮
              </span>
              <span className="font-semibold text-sm text-foreground">
                About Us
              </span>
              <span className="text-xs text-muted-foreground text-center">
                Our story
              </span>
            </button>
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="text-center py-5 px-4 text-xs text-muted-foreground">
          <div className="flex items-center justify-center gap-1 flex-wrap">
            <span>
              © {new Date().getFullYear()} THALIWALA. Built with ❤️ using
            </span>
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-saffron hover:text-saffron-dark font-semibold transition-colors"
            >
              caffeine.ai
            </a>
          </div>
        </footer>

        <Toaster position="top-center" />
      </div>
    );
  }

  // ── Order Confirmation Screen ───────────────────────────────────────────────
  if (view === "confirmation") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: "spring", bounce: 0.3 }}
          className="max-w-md w-full"
        >
          {confirmStep === "choose" ? (
            <div className="bg-card border border-border rounded-3xl p-8 shadow-warm-lg text-center">
              <div className="text-5xl mb-4">📦</div>
              <h2 className="font-display font-bold text-2xl text-foreground mb-2">
                Almost there!
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                How would you like to receive your order?
              </p>

              {/* Order summary */}
              <div className="bg-accent/30 rounded-2xl p-4 mb-6 text-left">
                {cart.map((c) => (
                  <div
                    key={c.item.id}
                    className="flex justify-between text-sm py-1"
                  >
                    <span className="text-foreground">
                      {c.item.emoji} {c.item.name} × {c.qty}
                    </span>
                    <span className="font-semibold text-foreground">
                      ₹{c.item.price * c.qty}
                    </span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-saffron-dark">₹{total}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  data-ocid="order.delivery_button"
                  onClick={() => handleOrderType("delivery")}
                  className="flex flex-col items-center gap-2 p-5 rounded-2xl border-2 border-border bg-card hover:border-saffron hover:shadow-warm transition-all duration-200"
                >
                  <span className="text-3xl">🚴</span>
                  <span className="font-bold text-sm">Delivery</span>
                  <span className="text-xs text-muted-foreground">
                    30–45 mins
                  </span>
                </button>
                <button
                  type="button"
                  data-ocid="order.pickup_button"
                  onClick={() => handleOrderType("pickup")}
                  className="flex flex-col items-center gap-2 p-5 rounded-2xl border-2 border-border bg-card hover:border-green-mid hover:shadow-warm transition-all duration-200"
                >
                  <span className="text-3xl">🏪</span>
                  <span className="font-bold text-sm">Pickup</span>
                  <span className="text-xs text-muted-foreground">
                    Ready in 15 mins
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-3xl p-8 shadow-warm-lg text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="text-7xl mb-4"
              >
                🎉
              </motion.div>
              <h2 className="font-display font-bold text-2xl text-foreground mb-2">
                Order Confirmed!
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                {orderType === "delivery"
                  ? "Your thali is being prepared and will be on its way shortly!"
                  : "Your thali is being prepared. Please pick it up in about 15 minutes!"}
              </p>

              {/* Summary */}
              <div
                className="rounded-2xl p-4 mb-6 text-left"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.96 0.03 80), oklch(0.93 0.04 70))",
                }}
              >
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Order Summary
                </p>
                {cart.map((c) => (
                  <div
                    key={c.item.id}
                    className="flex justify-between text-sm py-1"
                  >
                    <span>
                      {c.item.emoji} {c.item.name} × {c.qty}
                    </span>
                    <span className="font-semibold">
                      ₹{c.item.price * c.qty}
                    </span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex justify-between font-bold">
                  <span>Grand Total</span>
                  <span className="text-saffron-dark text-lg">₹{total}</span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span>{orderType === "delivery" ? "🚴" : "🏪"}</span>
                  <span className="font-semibold capitalize">{orderType}</span>
                  <span className="text-muted-foreground">
                    ·{" "}
                    {orderType === "delivery"
                      ? "30–45 mins"
                      : "Ready in ~15 mins"}
                  </span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-6 italic">
                🙏 Thank you for choosing THALIWALA! Every thali is made with
                love and tradition. Enjoy your meal!
              </p>

              <button
                type="button"
                onClick={() => {
                  setCart([]);
                  setShowCart(false);
                  setView("welcome");
                  setOrderType(null);
                }}
                className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.65 0.18 48), oklch(0.55 0.16 40))",
                }}
              >
                Back to Home
              </button>
            </div>
          )}
        </motion.div>

        <Toaster position="top-center" />
      </div>
    );
  }

  // ── Chat View ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setView("welcome")}
            className="p-2 rounded-xl hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Back to home"
          >
            ←
          </button>

          <div className="flex items-center gap-2">
            <span className="text-2xl">🍛</span>
            <div>
              <h1 className="font-display font-bold text-lg leading-none text-foreground">
                THALIWALA
              </h1>
              <p className="text-xs text-muted-foreground">Food Assistant</p>
            </div>
          </div>

          {/* Cart button */}
          <button
            type="button"
            onClick={() => setShowCart((v) => !v)}
            className="ml-auto relative flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-200 text-white"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.65 0.18 48), oklch(0.55 0.16 40))",
            }}
          >
            🛒<span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center text-white"
                style={{ background: "oklch(0.28 0.08 145)" }}
              >
                {cartCount}
              </motion.span>
            )}
          </button>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-4 flex gap-4">
        {/* Chat area */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto space-y-4 pb-4 pr-1"
            style={{ maxHeight: "calc(100vh - 200px)" }}
          >
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex items-end gap-2 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 mb-1"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.72 0.18 55), oklch(0.60 0.16 45))",
                      }}
                    >
                      🤖
                    </div>
                  )}

                  <div
                    className={`${
                      msg.role === "assistant"
                        ? "chat-bubble-assistant"
                        : "chat-bubble-user"
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-line">
                      {msg.text}
                    </p>

                    {/* Inline menu cards */}
                    {msg.showMenu && (
                      <div className="mt-4 grid grid-cols-1 gap-3">
                        {MENU.map((item, idx) => (
                          <MenuCard
                            key={item.id}
                            item={item}
                            index={idx}
                            onAdd={addToCart}
                            inCart={cart.some((c) => c.item.id === item.id)}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 mb-1"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.28 0.08 145), oklch(0.38 0.10 145))",
                      }}
                    >
                      👤
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Quick reply chips */}
          <div className="flex gap-2 flex-wrap mb-3">
            {[
              { label: "📋 See Menu", msg: "show menu" },
              { label: "💰 Prices", msg: "what are the prices" },
              { label: "🍗 Non-Veg", msg: "tell me about non-veg thali" },
              { label: "✨ Special", msg: "what's in the special thali" },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => sendMessage(chip.msg)}
                className="text-xs px-3 py-1.5 rounded-full border border-border bg-card hover:bg-accent hover:border-saffron transition-all duration-150 font-medium text-foreground"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Input area */}
          <div className="flex gap-2">
            <input
              type="text"
              data-ocid="chat.input"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(inputVal)}
              placeholder="Ask about our menu, prices, or place an order..."
              className="flex-1 px-4 py-3 rounded-2xl border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-saffron/40 focus:border-saffron transition-all text-foreground placeholder:text-muted-foreground"
            />
            <button
              type="button"
              data-ocid="chat.submit_button"
              onClick={() => sendMessage(inputVal)}
              disabled={!inputVal.trim()}
              className="px-5 py-3 rounded-2xl font-bold text-sm text-white transition-all duration-200 disabled:opacity-40"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.65 0.18 48), oklch(0.55 0.16 40))",
              }}
            >
              Send
            </button>
          </div>
        </div>

        {/* Cart sidebar — desktop */}
        <AnimatePresence>
          {showCart && (
            <div className="hidden lg:block w-72 shrink-0">
              <div className="sticky top-20">
                <CartPanel
                  cart={cart}
                  onQtyChange={changeQty}
                  onConfirm={handleConfirmOrder}
                />
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Cart bottom sheet — mobile */}
      <AnimatePresence>
        {showCart && cart.length > 0 && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
            className="fixed bottom-0 left-0 right-0 z-50 lg:hidden rounded-t-3xl shadow-warm-lg overflow-hidden"
            style={{ maxHeight: "60vh" }}
          >
            <ScrollArea className="h-full">
              <CartPanel
                cart={cart}
                onQtyChange={changeQty}
                onConfirm={handleConfirmOrder}
              />
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="text-center py-4 px-4 text-xs text-muted-foreground border-t border-border">
        <div className="flex items-center justify-center gap-1 flex-wrap">
          <span>
            © {new Date().getFullYear()} THALIWALA. Built with ❤️ using
          </span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-saffron hover:text-saffron-dark font-semibold transition-colors"
          >
            caffeine.ai
          </a>
        </div>
      </footer>

      <Toaster position="top-center" />
    </div>
  );
}
