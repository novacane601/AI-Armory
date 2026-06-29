import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  Search,
  Sparkles,
  Wand2,
  ScrollText,
  Images,
  Globe2,
  Wrench,
  HelpCircle,
  HeartPulse,
  Lightbulb,
  Quote,
  ArrowRight,
  MessageSquareHeart,
} from "lucide-react";
import { FeedbackDialog } from "@/components/feedback-dialog";

/* ── Help content ──────────────────────────────────────────────────── */

interface Article {
  q: string;
  a: string;
  tip?: string;
  example?: string;
}

interface HelpCategory {
  id: string;
  label: string;
  icon: React.ElementType;
  blurb: string;
  articles: Article[];
}

const HELP: HelpCategory[] = [
  {
    id: "getting-started",
    label: "Getting Started",
    icon: Sparkles,
    blurb: "Your first steps inside the Armory.",
    articles: [
      {
        q: "What is the AI Armory?",
        a: "The Armory is your forge for AI characters. You craft a character once — their look, voice, personality, and backstory — then reuse them across images, prompts, and content projects with a consistent identity.",
        tip: "Think of each character as a reusable hero. Build them well once, summon them anywhere.",
      },
      {
        q: "How do I create my first character?",
        a: "Open the Dashboard and tap New Character. Fill in the Basics (name, age, type, tags), then expand Appearance to add a photo and description. The other sections are optional — you can return and refine them anytime.",
        example: "Name: Sir Aldric · Type: Knight · Tags: medieval, leader, brooding",
      },
      {
        q: "What are Projects?",
        a: "Projects group characters and content around a single body of work — a music video, a podcast, a story. Add characters to a project to keep a cast organized and ready to deploy.",
        tip: "Start a project before you have all your characters. It gives your roster a home as it grows.",
      },
    ],
  },
  {
    id: "character-creation",
    label: "Character Creation",
    icon: Wand2,
    blurb: "Forge believable, reusable characters.",
    articles: [
      {
        q: "What makes a strong character profile?",
        a: "Specificity. Vague traits produce vague output. Give concrete physical details, a clear personality, and a backstory that explains why they are who they are. The richer the profile, the richer every generated prompt and image.",
        tip: "Fill Appearance and Personality fully before relying on the Prompt Studio — those fields feed every prompt.",
      },
      {
        q: "How do I use Describe from Photo?",
        a: "In the Appearance section, upload or paste a photo, then tap Describe from Photo. The Healer's eye reads observable traits — hair, build, clothing, distinctive features — and fills the appearance field. Always review and edit before saving.",
        tip: "It only captures what the image objectively shows. Add personality and backstory yourself.",
      },
      {
        q: "What are character Types and Tags?",
        a: "Types classify a character's role (Knight, Mage, Host…) and can be customized from the form. Tags are free-form labels for filtering and grouping. Use both to keep a large roster searchable.",
        example: "Type: Bard · Tags: comic-relief, lute, traveling",
      },
    ],
  },
  {
    id: "prompt-studio",
    label: "Prompt Studio",
    icon: ScrollText,
    blurb: "Turn a profile into ready-to-use prompts.",
    articles: [
      {
        q: "How does the Prompt Studio work?",
        a: "It auto-assembles prompts from the character's saved profile. Each prompt copies the Full version by default; use the length toggle to switch to a shorter Medium or Short variant when you need something more compact.",
        tip: "Edit the character's profile to change the prompts — the Studio rewrites them automatically.",
      },
      {
        q: "What is the Scene / Context field?",
        a: "An optional setting or action woven into every generated prompt. Leave it blank for a character-only prompt, or describe a moment to place them inside it.",
        example: "on a windswept castle rampart at dawn, banners snapping in the wind",
      },
      {
        q: "Which length should I copy?",
        a: "Full gives the richest, most faithful result and is the default. Medium trims to essentials for faster tools. Short is a compact identity tag for chaining into larger prompts.",
        tip: "Start with Full. Only step down a length if a tool has a tight character limit.",
      },
    ],
  },
  {
    id: "image-consistency",
    label: "Image Consistency",
    icon: Images,
    blurb: "Keep a character looking the same, every time.",
    articles: [
      {
        q: "How do I keep a character's face consistent?",
        a: "Mark one or more images as Official Reference in the Images tab. All official references are automatically attached to the AI model during image generation to lock the face, clothing style, and overall look.",
        tip: "Use clear, well-lit references that show the face straight-on for the strongest consistency.",
      },
      {
        q: "What is Visual DNA?",
        a: "Visual DNA (in the form's Advanced Visual section) is the set of physical features and artistic style that must never change between images — facial structure, hair, color grade, art style. It's injected into every image prompt.",
        example: "Visual DNA: angular jaw, silver hair, steel-grey eyes · photorealistic, cinematic lighting",
      },
      {
        q: "What's the difference between Visual DNA and Variable Styling?",
        a: "Visual DNA stays locked across every image. Variable Styling is what's allowed to change per scene — outfits, props, mood. Separating them lets a character stay recognizable while still fitting new contexts.",
        tip: "If something should never change, it belongs in Visual DNA. If it changes per episode, it's Variable Styling.",
      },
    ],
  },
  {
    id: "worldbuilding",
    label: "Worldbuilding",
    icon: Globe2,
    blurb: "Connect characters into a living world.",
    articles: [
      {
        q: "How do I build relationships between characters?",
        a: "Open a character's detail page and use the Relationships tab to link them to others — ally, rival, mentor, family. A web of relationships makes a cast feel like a real world rather than a list.",
        tip: "Even one or two relationships per character adds depth to group scenes and storylines.",
      },
      {
        q: "What is the Timeline for?",
        a: "The Timeline records key events in a character's history — origins, turning points, victories, losses. Filter by event type to trace an arc and keep continuity straight across content.",
        example: "Event: Knighted after the Siege of Ember Hollow · Type: milestone",
      },
      {
        q: "How should I organize a large cast?",
        a: "Lean on Projects, Types, and Tags together. Group a cast in a Project, classify each member by Type, and tag shared traits so you can filter your roster instantly as it grows.",
      },
    ],
  },
  {
    id: "troubleshooting",
    label: "Troubleshooting",
    icon: Wrench,
    blurb: "When something won't behave.",
    articles: [
      {
        q: "My edits to a character aren't saving.",
        a: "Make sure any in-progress photo upload has finished before you tap Save — uploads complete in the background. If a save seems to do nothing, watch for a confirmation toast; if it doesn't appear, check that required fields (like Name) are filled.",
        tip: "Wait for the Upload spinner to stop before saving so the image is attached.",
      },
      {
        q: "Generated images don't match my character.",
        a: "Set an Official Reference image and fill in Visual DNA. Without those, the model has nothing to anchor the look to. The more faithful your reference and the more specific your Visual DNA, the closer the match.",
        tip: "One strong official reference beats several blurry ones.",
      },
      {
        q: "A prompt looks empty or thin.",
        a: "Thin prompts come from thin profiles. Return to the character and fill in Appearance, Personality, Backstory, and Voice — the Prompt Studio only has those fields to work with.",
      },
    ],
  },
  {
    id: "faq",
    label: "Frequently Asked Questions",
    icon: HelpCircle,
    blurb: "Quick answers to common questions.",
    articles: [
      {
        q: "Is my work saved automatically?",
        a: "Characters, projects, and images are saved when you confirm them with Save or the relevant action — look for the confirmation toast. The Armory keeps your roster between visits.",
      },
      {
        q: "Can I reuse one character across many projects?",
        a: "Yes. A character is built once and can be added to as many projects as you like. Their profile, references, and Visual DNA travel with them.",
      },
      {
        q: "Can I delete or archive a character?",
        a: "Open the character's detail page and use the ⋯ More menu in the header for Duplicate, Archive, and Delete. Archiving hides a character without erasing them; deleting is permanent.",
        tip: "Archive instead of delete when you might want a character back later.",
      },
      {
        q: "How do I get the best results from the Healer's advice?",
        a: "Search a keyword above, or browse a category. Each card holds a focused answer with a tip or example — apply them in order and your characters will hold together across every image and prompt.",
      },
    ],
  },
];

/* ── Page ──────────────────────────────────────────────────────────── */

function matches(article: Article, q: string) {
  const hay = `${article.q} ${article.a} ${article.tip ?? ""} ${article.example ?? ""}`.toLowerCase();
  return hay.includes(q);
}

export default function Healer() {
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<string>("all");

  const q = query.trim().toLowerCase();

  const visible = useMemo(() => {
    return HELP.map((cat) => {
      if (activeCat !== "all" && cat.id !== activeCat) return null;
      const articles = q ? cat.articles.filter((a) => matches(a, q)) : cat.articles;
      if (articles.length === 0) return null;
      return { ...cat, articles };
    }).filter(Boolean) as HelpCategory[];
  }, [q, activeCat]);

  const totalMatches = visible.reduce((n, c) => n + c.articles.length, 0);

  return (
    <div className="space-y-8">
      {/* Greeting hero */}
      <section className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-b from-primary/10 via-card to-card px-5 py-8 sm:px-8 sm:py-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, hsl(var(--primary)) 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="relative flex flex-col items-center text-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-primary shadow-[0_0_30px_-8px_hsl(var(--primary))]">
            <HeartPulse className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/80">
              The Healer
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight font-serif">
              Welcome, Creator. How may the Healer assist you today?
            </h1>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">
              Onboarding, tutorials, and remedies for every corner of the Armory.
            </p>
          </div>

          {/* Search */}
          <div className="w-full max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask the Healer…"
                aria-label="Ask the Healer"
                className="h-12 pl-10 pr-4 text-base bg-background/70 border-border focus-visible:ring-primary"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category filter chips */}
      <nav className="flex flex-wrap gap-2" aria-label="Help categories">
        <button
          type="button"
          aria-pressed={activeCat === "all"}
          onClick={() => setActiveCat("all")}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
            activeCat === "all"
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary/60"
          }`}
        >
          All
        </button>
        {HELP.map((cat) => {
          const Icon = cat.icon;
          const active = activeCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveCat(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {cat.label}
            </button>
          );
        })}
      </nav>

      {/* Results */}
      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
          <Search className="h-8 w-8 text-muted-foreground/50" />
          <div>
            <p className="text-sm font-medium">The Healer found no scrolls for “{query}”.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try a different word, or browse a category above.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => { setQuery(""); setActiveCat("all"); }}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="space-y-10">
          {q && (
            <p className="text-xs text-muted-foreground">
              {totalMatches} {totalMatches === 1 ? "remedy" : "remedies"} found for “{query}”.
            </p>
          )}
          {visible.map((cat) => {
            const Icon = cat.icon;
            return (
              <section key={cat.id} className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary shrink-0">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight font-serif">{cat.label}</h2>
                    <p className="text-xs text-muted-foreground">{cat.blurb}</p>
                  </div>
                </div>

                <Accordion type="single" collapsible className="space-y-3">
                  {cat.articles.map((article, i) => (
                    <AccordionItem
                      key={i}
                      value={`${cat.id}-${i}`}
                      className="rounded-xl border border-card-border bg-card px-4"
                    >
                      <AccordionTrigger className="hover:no-underline text-left">
                        <span className="text-sm font-medium pr-2">{article.q}</span>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-3">
                        <p className="text-sm text-muted-foreground leading-relaxed">{article.a}</p>

                        {article.example && (
                          <div className="flex gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
                            <Quote className="h-4 w-4 shrink-0 text-primary/70 mt-0.5" />
                            <p className="text-xs text-foreground/90 italic">{article.example}</p>
                          </div>
                        )}

                        {article.tip && (
                          <div className="flex gap-2.5 rounded-lg border border-primary/25 bg-primary/5 p-3">
                            <Lightbulb className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                            <p className="text-xs text-foreground/90">
                              <span className="font-semibold text-primary">Healer's tip — </span>
                              {article.tip}
                            </p>
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            );
          })}
        </div>
      )}

      {/* Footer CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-4">
        <p className="text-sm text-muted-foreground text-center sm:text-left">
          Ready to forge? The Healer has armed you with what you need.
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <FeedbackDialog
            trigger={
              <Button variant="outline" size="sm">
                <MessageSquareHeart className="h-3.5 w-3.5 mr-1.5" />
                Share feedback
              </Button>
            }
          />
          <Button asChild size="sm">
            <Link href="/characters/new">
              Create a character
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
