import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { Rocket, UserRound, Wand2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShieldLogo } from "@/components/logo";

const STORAGE_KEY = "ai-armory:onboarding-complete:v1";

type OnboardingCard = {
  icon: ReactNode;
  title: string;
  subtitle: string;
};

const CARDS: OnboardingCard[] = [
  {
    icon: <ShieldLogo className="w-20 h-20" />,
    title: "Welcome to AI Armory",
    subtitle: "Build, organize, and deploy AI characters across multiple platforms.",
  },
  {
    icon: <UserRound className="w-12 h-12" strokeWidth={1.75} />,
    title: "Create Consistent Characters",
    subtitle:
      "Store appearance, personality, voice, backstory, and visual DNA so your characters stay consistent everywhere.",
  },
  {
    icon: <Wand2 className="w-12 h-12" strokeWidth={1.75} />,
    title: "Generate Ready-to-Use Prompts",
    subtitle: "Instantly create prompts for music, images, video, voice, and conversations.",
  },
  {
    icon: <Rocket className="w-12 h-12" strokeWidth={1.75} />,
    title: "Bring Characters to Life",
    subtitle:
      "Use your characters with tools like ChatGPT, Suno, ElevenLabs, Kling, and more.",
  },
];

/* ── Context ─────────────────────────────────────────────────────── */
type OnboardingContextValue = {
  /** Re-open the onboarding flow (used by Settings → Replay). */
  resetOnboarding: () => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}

/* ── Provider ────────────────────────────────────────────────────── */
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  // Show only on first visit (no completion flag stored yet).
  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setOpen(true);
    } catch {
      /* localStorage unavailable — skip onboarding silently */
    }
  }, []);

  const complete = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  }, []);

  const resetOnboarding = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setOpen(true);
  }, []);

  return (
    <OnboardingContext.Provider value={{ resetOnboarding }}>
      {children}
      <OnboardingOverlay open={open} onFinish={complete} />
    </OnboardingContext.Provider>
  );
}

/* ── Overlay UI ──────────────────────────────────────────────────── */
const slideVariants = {
  enter: (dir: number) => ({ x: dir >= 0 ? 64 : -64, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir >= 0 ? -64 : 64, opacity: 0 }),
};

function OnboardingOverlay({ open, onFinish }: { open: boolean; onFinish: () => void }) {
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);

  // Reset to the first card whenever the flow is (re)opened.
  useEffect(() => {
    if (open) setState([0, 0]);
  }, [open]);

  const total = CARDS.length;
  const isLast = index === total - 1;

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next > total - 1) return;
      setState(([cur]) => [next, next > cur ? 1 : -1]);
    },
    [total],
  );

  const next = useCallback(() => {
    if (isLast) onFinish();
    else go(index + 1);
  }, [isLast, index, go, onFinish]);

  const handleDragEnd = useCallback(
    (_: unknown, info: PanInfo) => {
      const threshold = 60;
      if (info.offset.x < -threshold && index < total - 1) go(index + 1);
      else if (info.offset.x > threshold && index > 0) go(index - 1);
    },
    [index, total, go],
  );

  const card = CARDS[index];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to AI Armory"
        >
          <motion.div
            initial={{ scale: 0.96, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="relative w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl shadow-black/40 overflow-hidden"
          >
            {/* Skip */}
            <button
              type="button"
              onClick={onFinish}
              className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
              aria-label="Skip onboarding"
            >
              Skip <X className="w-3.5 h-3.5" />
            </button>

            {/* Accent glow */}
            <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />

            {/* Card content (swipeable) */}
            <div className="relative px-8 pt-14 pb-8">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={index}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={handleDragEnd}
                  className="flex flex-col items-center text-center cursor-grab active:cursor-grabbing"
                >
                  <div className="mb-6 flex h-28 w-28 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/20 text-primary">
                    {card.icon}
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">
                    {card.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground max-w-sm">
                    {card.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Progress dots */}
              <div className="mt-8 flex items-center justify-center gap-2">
                {CARDS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Go to step ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      i === index ? "w-6 bg-primary" : "w-2 bg-muted hover:bg-muted-foreground/40"
                    }`}
                  />
                ))}
              </div>

              {/* Actions */}
              <div className="mt-7 flex items-center gap-3">
                {index > 0 ? (
                  <Button variant="ghost" className="flex-1" onClick={() => go(index - 1)}>
                    Back
                  </Button>
                ) : (
                  <Button variant="ghost" className="flex-1" onClick={onFinish}>
                    Skip
                  </Button>
                )}
                <Button className="flex-1" onClick={next}>
                  {isLast ? "Get Started" : "Next"}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
