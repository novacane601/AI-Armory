import { useEffect, useState } from "react";
import {
  useGenerateVisualForgeImage,
  getListCharacterImagesQueryKey,
  type VisualForgeRequest,
  type VisualForgeStatus,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  PersonStanding,
  Swords,
  Mountain,
  Camera,
  Clapperboard,
  Sparkles,
  Palette,
  Box,
  Copy,
  Check,
  Wand2,
  RefreshCw,
  Info,
  Loader2,
} from "lucide-react";

type ShotType = VisualForgeRequest["shotType"];
type ArtStyle = VisualForgeRequest["artStyle"];

type ShotConfig = {
  value: ShotType;
  label: string;
  icon: typeof User;
  lead: string;
  framing: string;
};

type StyleConfig = {
  value: ArtStyle;
  label: string;
  icon: typeof User;
  descriptor: string;
  quality: string;
};

const SHOT_TYPES: ShotConfig[] = [
  {
    value: "portrait",
    label: "Portrait",
    icon: User,
    lead: "Portrait of",
    framing: "head-and-shoulders composition, eye-level, shallow depth of field, focus on facial detail",
  },
  {
    value: "full_body",
    label: "Full Body",
    icon: PersonStanding,
    lead: "Full-body shot of",
    framing: "head-to-toe framing, full figure in view, confident standing pose, detailed wardrobe",
  },
  {
    value: "action_scene",
    label: "Action Scene",
    icon: Swords,
    lead: "Dynamic action scene featuring",
    framing: "mid-action motion, dramatic low angle, strong sense of movement and energy",
  },
  {
    value: "environment",
    label: "Environment",
    icon: Mountain,
    lead: "Wide establishing scene with",
    framing: "expansive cinematic wide shot, character within a richly detailed setting, atmospheric depth",
  },
];

const ART_STYLES: StyleConfig[] = [
  {
    value: "realistic",
    label: "Realistic",
    icon: Camera,
    descriptor: "photorealistic rendering, lifelike skin texture and materials",
    quality: "ultra-detailed, professional studio lighting, sharp focus, high resolution",
  },
  {
    value: "cinematic",
    label: "Cinematic",
    icon: Clapperboard,
    descriptor: "cinematic film still, anamorphic lensing, rich dramatic color grading",
    quality: "moody volumetric lighting, subtle film grain, shallow depth of field, 4K",
  },
  {
    value: "pixar",
    label: "Pixar",
    icon: Sparkles,
    descriptor: "stylized 3D animated render like a modern animated feature, soft rounded forms, expressive features",
    quality: "subsurface scattering, warm global illumination, polished 3D detail",
  },
  {
    value: "anime",
    label: "Anime",
    icon: Palette,
    descriptor: "anime illustration, clean cel-shaded linework, vibrant colors, expressive eyes",
    quality: "high-quality key visual, crisp lines, dramatic lighting",
  },
  {
    value: "claymation",
    label: "Claymation",
    icon: Box,
    descriptor: "stop-motion claymation style, handcrafted clay textures with visible sculpt marks",
    quality: "miniature set lighting, tactile handmade detail, soft diffused studio light",
  },
];

type ForgeCharacter = {
  id: number;
  name: string;
  age?: string | null;
  gender?: string | null;
  physicalAppearance?: string | null;
  personalityTraits?: string | null;
  backstory?: string | null;
  consistentFeatures?: string | null;
};

const firstSentence = (s: string) => s.split(/[.\n]/)[0].trim();
const firstClause = (s: string) => s.split(/[,\n]/)[0].trim();

function composePrompt(
  character: ForgeCharacter,
  shotType: ShotType,
  artStyle: ArtStyle,
  sceneDetails: string,
): string {
  const shot = SHOT_TYPES.find((s) => s.value === shotType)!;
  const style = ART_STYLES.find((s) => s.value === artStyle)!;

  const age = character.age ? `${character.age}-year-old` : "";
  const gender = character.gender ?? "";
  const descriptor = [age, gender].filter(Boolean).join(" ");
  const appearance = character.physicalAppearance?.trim();
  const consistent = character.consistentFeatures?.trim();
  const personality = character.personalityTraits?.trim();
  const backstory = character.backstory?.trim();
  const scene = sceneDetails.trim();

  const parts: string[] = [];
  parts.push(`${shot.lead} ${character.name}${descriptor ? `, ${descriptor}` : ""}`);
  if (appearance) parts.push(appearance);
  if (consistent) parts.push(`Visual DNA (keep identical): ${consistent}`);
  parts.push(shot.framing);
  if (personality) {
    const mood = firstClause(personality).toLowerCase();
    if (mood) parts.push(`mood: ${mood}`);
  }
  if (shotType === "environment" && !scene && backstory) {
    const world = firstSentence(backstory);
    if (world) parts.push(`setting inspired by: ${world}`);
  }
  if (scene) parts.push(`scene: ${scene}`);
  parts.push(style.descriptor);
  parts.push(style.quality);

  return parts.filter(Boolean).join(", ");
}

function OptionGrid<T extends string>({
  options,
  value,
  onChange,
  columns,
}: {
  options: { value: T; label: string; icon: typeof User }[];
  value: T;
  onChange: (v: T) => void;
  columns: string;
}) {
  return (
    <div className={`grid ${columns} gap-2`}>
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-3 text-xs font-medium transition-colors ${
              active
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="text-center leading-tight">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function VisualForge({ character }: { character: ForgeCharacter }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const generate = useGenerateVisualForgeImage();

  const [shotType, setShotType] = useState<ShotType>("portrait");
  const [artStyle, setArtStyle] = useState<ArtStyle>("realistic");
  const [sceneDetails, setSceneDetails] = useState("");
  const [prompt, setPrompt] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Live-compose the prompt from the character + options, but stop overwriting
  // once the user has manually edited it. Reset re-enables auto-composition.
  useEffect(() => {
    if (isDirty) return;
    setPrompt(composePrompt(character, shotType, artStyle, sceneDetails));
  }, [character, shotType, artStyle, sceneDetails, isDirty]);

  function handlePromptChange(value: string) {
    setPrompt(value);
    setIsDirty(true);
  }

  function handleCopy() {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleReset() {
    setIsDirty(false);
    setPrompt(composePrompt(character, shotType, artStyle, sceneDetails));
    setNotice(null);
  }

  function handleGenerate() {
    if (!prompt.trim()) return;
    setNotice(null);
    generate.mutate(
      { id: character.id, data: { shotType, artStyle, prompt: prompt.trim() } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getListCharacterImagesQueryKey(character.id),
          });
          toast({
            title: "Image forged",
            description: "Your new image was added to the character's gallery.",
          });
        },
        onError: (error) => {
          const apiError = error as { status?: number; data?: VisualForgeStatus | null };
          if (apiError.status === 503 && apiError.data?.message) {
            setNotice(apiError.data.message);
            return;
          }
          toast({
            title: "Couldn't forge the image",
            description: "Something went wrong. Please try again.",
            variant: "destructive",
          });
        },
      },
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2">
        <Wand2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          Compose an image prompt from{" "}
          <span className="text-foreground font-medium">{character.name}</span>'s profile. Pick a
          shot and art style, fine-tune the prompt, then forge.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 space-y-5">
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Shot Type
            </Label>
            <OptionGrid<ShotType>
              options={SHOT_TYPES}
              value={shotType}
              onChange={setShotType}
              columns="grid-cols-2 sm:grid-cols-4"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Art Style
            </Label>
            <OptionGrid<ArtStyle>
              options={ART_STYLES}
              value={artStyle}
              onChange={setArtStyle}
              columns="grid-cols-3 sm:grid-cols-5"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="forge-scene"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Scene Details <span className="font-normal normal-case">(optional)</span>
            </Label>
            <Textarea
              id="forge-scene"
              value={sceneDetails}
              onChange={(e) => setSceneDetails(e.target.value)}
              placeholder="Add a pose, action, location, or scenario to weave into the prompt..."
              className="min-h-[64px] resize-y"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-border/40 bg-muted/20">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Final Prompt
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 truncate">
                {isDirty ? "Manual edits" : "Auto-composed"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={handleReset} className="gap-1.5 h-8">
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 h-8">
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-green-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
          <Textarea
            value={prompt}
            onChange={(e) => handlePromptChange(e.target.value)}
            className="min-h-[160px] rounded-none border-0 font-mono text-xs sm:text-sm leading-relaxed focus-visible:ring-0 focus-visible:ring-offset-0 resize-y"
            spellCheck={false}
          />
        </CardContent>
      </Card>

      {notice && (
        <div className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <p className="text-foreground/80 leading-relaxed">{notice}</p>
        </div>
      )}

      <Button
        onClick={handleGenerate}
        disabled={generate.isPending || !prompt.trim()}
        className="w-full gap-2"
        size="lg"
      >
        {generate.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Wand2 className="h-4 w-4" />
        )}
        {generate.isPending ? "Forging..." : "Forge Image"}
      </Button>

      <p className="text-xs text-muted-foreground text-center leading-relaxed">
        Image generation connects to an external provider. Your prompt is ready to copy into any
        image tool today, and the Forge button will render here once a provider is wired in.
      </p>
    </div>
  );
}
