import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, Link, useLocation } from "wouter";
import {
  useGetCharacter,
  useGetMasterPrompt,
  useDeleteCharacter,
  useDuplicateCharacter,
  useToggleArchiveCharacter,
  useUpdateCharacter,
  useListPrompts,
  useCreatePrompt,
  useDeletePrompt,
  useListEvents,
  useCreateEvent,
  useDeleteEvent,
  useListRelationships,
  useCreateRelationship,
  useDeleteRelationship,
  useListCharacterImages,
  useAddCharacterImage,
  useGenerateCharacterImage,
  useUpdateCharacterImage,
  useDeleteCharacterImage,
  useGetVoiceProfile,
  useUpsertVoiceProfile,
  getGetCharacterQueryKey,
  getGetMasterPromptQueryKey,
  getListPromptsQueryKey,
  getListEventsQueryKey,
  getListRelationshipsQueryKey,
  getListCharacterImagesQueryKey,
  getListCharactersQueryKey,
  getGetCharacterStatsQueryKey,
  getGetVoiceProfileQueryKey,
} from "@workspace/api-client-react";
import type { GenerateImageDebug } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Edit,
  Copy,
  Archive,
  ChevronDown,
  Trash2,
  Plus,
  Check,
  Image,
  Images,
  Music,
  Video,
  MessageSquare,
  Zap,
  Calendar,
  Users,
  Disc,
  Film,
  BookOpen,
  Star,
  MoreHorizontal,
  Mic2,
  Save,
  Loader2,
  Upload,
  Shield,
  Sparkles,
  ImageOff,
  MoreVertical,
  Maximize2,
  Download,
  Crown,
  RefreshCw,
  Bug,
  X,
  Wand2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUpload } from "@/hooks/use-upload";
import { CharacterImage } from "@/components/character-image";
import { VisualForge } from "@/components/visual-forge";

type AiPromptKey = "image" | "chatgpt" | "suno" | "kling" | "elevenlabs";

const AI_MASTER_PROMPTS: {
  key: AiPromptKey;
  label: string;
  icon: typeof Music;
  genType: string;
  placeholder: string;
  helper: string;
}[] = [
  {
    key: "image",
    label: "Image Generation Prompt",
    icon: Image,
    genType: "image_generator",
    placeholder: "Describe the subject, appearance, scene, lighting, and style...",
    helper: "Use with ChatGPT Images, Midjourney, Flux, Leonardo, and other image generation tools.",
  },
  {
    key: "chatgpt",
    label: "Character Prompt",
    icon: MessageSquare,
    genType: "chatgpt_conversation",
    placeholder: "System prompt that makes the AI think, speak, and respond as this character...",
    helper: "Use with ChatGPT, Claude, Gemini, Character AI, and other conversational AI tools.",
  },
  {
    key: "suno",
    label: "Music Generation Prompt",
    icon: Music,
    genType: "suno_music",
    placeholder: "Describe the genre, mood, instrumentation, tempo, and vocal style...",
    helper: "Use with Suno, Udio, and other AI music generation tools.",
  },
  {
    key: "kling",
    label: "Video Generation Prompt",
    icon: Video,
    genType: "video_generator",
    placeholder: "Describe the scene, subject, camera motion, lighting, and style...",
    helper: "Use with Kling, Runway, Veo, and other AI video tools.",
  },
  {
    key: "elevenlabs",
    label: "Voice Generation Prompt",
    icon: Mic2,
    genType: "voice_generator",
    placeholder: "Voice direction: tone, pacing, emotion, accent, and sample dialogue...",
    helper: "Use with ElevenLabs, PlayHT, Cartesia, and other voice synthesis tools.",
  },
];

const PROMPT_CARDS = [
  {
    value: "image_generator",
    label: "Image Generation Prompt",
    icon: Image,
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    description: "Use in Midjourney, DALL·E, Stable Diffusion, or similar",
  },
  {
    value: "suno_music",
    label: "Suno Music Prompt",
    icon: Music,
    color: "text-pink-400",
    bg: "bg-pink-400/10",
    description: "Paste directly into Suno's style and song description fields",
  },
  {
    value: "chatgpt_conversation",
    label: "ChatGPT Character Prompt",
    icon: MessageSquare,
    color: "text-green-400",
    bg: "bg-green-400/10",
    description: "Use as a system prompt to roleplay or converse as this character",
  },
  {
    value: "video_generator",
    label: "Video Generation Prompt",
    icon: Video,
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    description: "Use in Kling, Runway, Pika, or similar video generation tools",
  },
] as const;

const STUDIO_TABS = PROMPT_CARDS;

const EVENT_TYPES = [
  { value: "song", label: "Song", icon: Music },
  { value: "album", label: "Album", icon: Disc },
  { value: "video", label: "Video", icon: Film },
  { value: "story", label: "Story", icon: BookOpen },
  { value: "milestone", label: "Milestone", icon: Star },
  { value: "other", label: "Other", icon: MoreHorizontal },
] as const;

type Character = {
  name: string;
  age?: string | null;
  gender?: string | null;
  physicalAppearance?: string | null;
  personalityTraits?: string | null;
  backstory?: string | null;
  voiceInfo?: string | null;
  catchphrases?: string | null;
  consistentFeatures?: string | null;
  variableElements?: string | null;
};

type PromptLength = "full" | "medium" | "short";

const firstSentence = (s: string) => s.split(/[.\n]/)[0].trim();
const firstClause = (s: string) => s.split(/[,\n]/)[0].trim();

function buildAutoPrompt(
  type: string,
  char: Character,
  officialImageUrl?: string,
  variationUrls?: string[],
  length: PromptLength = "full",
  scene?: string,
): string {
  const name = char.name;
  const age = char.age ? `${char.age}-year-old` : "";
  const gender = char.gender ?? "";
  const appearance = char.physicalAppearance ?? "";
  const personality = char.personalityTraits ?? "";
  const backstory = char.backstory ?? "";
  const voice = char.voiceInfo ?? "";
  const catchphrases = char.catchphrases ?? "";
  const descriptor = [age, gender].filter(Boolean).join(" ");
  const sceneText = scene?.trim() ?? "";

  const consistentFeatures = char.consistentFeatures ?? "";
  const variableElements = char.variableElements ?? "";

  const consistencyBlock = (() => {
    const lines: string[] = [];
    if (officialImageUrl) lines.push("⚠️ Match the official appearance reference exactly.");
    if (consistentFeatures) lines.push(`🔒 VISUAL DNA — physical features & artistic style that must stay identical in every image: ${consistentFeatures}`);
    if (length === "full" && variableElements) lines.push(`🎨 VARIABLE (adapt to context): ${variableElements}`);
    return lines.length ? `\n\n${lines.join("\n")}` : "";
  })();

  if (type === "image_generator") {
    const parts: string[] = [];
    parts.push(`portrait of ${name}${descriptor ? `, ${descriptor}` : ""}`);
    if (length === "short") {
      if (appearance) parts.push(firstClause(appearance));
      if (sceneText) parts.push(sceneText);
      parts.push("photorealistic, detailed, sharp focus");
    } else if (length === "medium") {
      if (appearance) parts.push(firstSentence(appearance));
      if (personality) { const mood = firstClause(personality).toLowerCase(); if (mood) parts.push(`expression: ${mood}`); }
      if (sceneText) parts.push(`scene: ${sceneText}`);
      parts.push("photorealistic, detailed, professional lighting, sharp focus, high resolution");
    } else {
      if (appearance) parts.push(appearance);
      if (personality) { const mood = firstClause(personality).toLowerCase(); if (mood) parts.push(`expression: ${mood}`); }
      if (sceneText) parts.push(`scene: ${sceneText}`);
      else if (backstory) { const world = firstSentence(backstory); if (world) parts.push(`setting inspired by: ${world}`); }
      if (voice) parts.push(`aura: ${firstClause(voice)}`);
      parts.push("photorealistic, ultra-detailed, professional studio lighting, sharp focus, 8K resolution, cinematic color grading");
    }
    return parts.filter(Boolean).join(", ") + consistencyBlock;
  }

  if (type === "suno_music") {
    const lines: string[] = [];
    lines.push(`[Artist] ${name}`);
    if (personality) {
      const vibes = personality.split(/[,\n]/).slice(0, length === "short" ? 1 : 3).map((s) => s.trim()).filter(Boolean).join(", ");
      if (vibes) lines.push(`[Mood & Vibe] ${vibes}`);
    }
    if (length !== "short" && voice) lines.push(`[Vocal Style] ${voice}`);
    if (sceneText) lines.push(`[Lyrical Theme] ${sceneText}`);
    else if (length !== "short" && backstory) { const theme = firstSentence(backstory); if (theme) lines.push(`[Lyrical Theme] ${theme}`); }
    if (length === "full") {
      if (appearance) { const aesthetic = firstClause(appearance); if (aesthetic) lines.push(`[Aesthetic] ${aesthetic}`); }
      if (catchphrases) { const hook = catchphrases.split("\n")[0].trim(); if (hook) lines.push(`[Hook / Signature Line] "${hook}"`); }
    }
    if (length !== "short") lines.push(`[Production] high-quality production, authentic character voice, original composition`);
    return lines.join("\n");
  }

  if (type === "chatgpt_conversation") {
    const lines: string[] = [];
    lines.push(`You are ${name}${descriptor ? `, a ${descriptor}` : ""}.`);
    if (length === "short") {
      if (personality) lines.push(`${firstSentence(personality)}.`);
      if (sceneText) lines.push(`Current situation: ${sceneText}`);
      lines.push(`Stay fully in character as ${name}. Never break character or acknowledge being an AI.`);
      return lines.join("\n\n");
    }
    if (length === "full" && backstory) lines.push(`Background:\n${backstory}`);
    if (personality) lines.push(`Personality:\n${length === "medium" ? firstSentence(personality) : personality}`);
    if (voice) lines.push(`How you speak:\n${length === "medium" ? firstSentence(voice) : voice}`);
    if (length === "full" && catchphrases) lines.push(`Your signature phrases:\n${catchphrases}`);
    if (length === "full" && (officialImageUrl || consistentFeatures || variableElements)) {
      const vlines: string[] = [];
      if (officialImageUrl) vlines.push("Your official appearance has been established — match it exactly when describing yourself.");
      if (consistentFeatures) vlines.push(`Visual DNA (keep identical): ${consistentFeatures}`);
      if (variableElements) vlines.push(`Adapts to context: ${variableElements}`);
      lines.push(`Visual identity:\n${vlines.join("\n")}`);
    }
    if (sceneText) lines.push(`Current scene:\n${sceneText}`);
    lines.push(`Instructions:\nStay in character at all times. Speak, think, and respond exactly as ${name} would. Never break character or acknowledge that you are an AI.`);
    return lines.join("\n\n");
  }

  if (type === "video_generator") {
    const parts: string[] = [];
    parts.push(sceneText ? `${name} ${sceneText}` : `${name} enters the scene`);
    if (descriptor) parts.push(descriptor);
    if (length === "short") {
      if (appearance) parts.push(firstClause(appearance));
      parts.push("cinematic, 4K, dramatic lighting");
    } else if (length === "medium") {
      if (appearance) parts.push(firstSentence(appearance));
      if (personality) { const energy = firstClause(personality).toLowerCase(); if (energy) parts.push(`energy is ${energy}`); }
      parts.push("cinematic shot, 4K, dramatic lighting, epic score");
    } else {
      if (appearance) parts.push(appearance);
      if (personality) { const energy = firstClause(personality).toLowerCase(); if (energy) parts.push(`energy is ${energy}`); }
      if (!sceneText && backstory) { const world = firstSentence(backstory); if (world) parts.push(`world: ${world}`); }
      if (voice) parts.push(`presence: ${firstClause(voice)}`);
      parts.push("cinematic wide shot, 4K, dramatic lighting, slow-motion reveal, epic score");
    }
    return parts.filter(Boolean).join(", ") + consistencyBlock;
  }

  if (type === "voice_generator") {
    const lines: string[] = [];
    lines.push(`Voice of ${name}${descriptor ? `, a ${descriptor}` : ""}.`);
    if (voice) lines.push(`Voice & delivery:\n${length === "short" ? firstSentence(voice) : voice}`);
    if (length !== "short" && personality) {
      const tone = firstClause(personality).toLowerCase();
      if (tone) lines.push(`Tone: ${tone}`);
    }
    if (length === "full" && catchphrases) {
      const sample = catchphrases.split("\n")[0].trim();
      if (sample) lines.push(`Sample line: "${sample}"`);
    }
    if (length !== "short") lines.push("Natural pacing, clear articulation, and a consistent character voice across takes.");
    return lines.join("\n\n");
  }

  return "";
}

function CopyButton({ text, size = "sm" }: { text: string; size?: "sm" | "xs" }) {
  const [copied, setCopied] = useState(false);
  function handleCopy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  return (
    <Button variant="outline" size={size as any} onClick={handleCopy} className="gap-1.5 shrink-0">
      {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

function LengthedPrompt({ versions }: { versions: Record<PromptLength, string> }) {
  const [len, setLen] = useState<PromptLength>("full");
  const [showLengths, setShowLengths] = useState(false);
  const opts: { key: PromptLength; label: string }[] = [
    { key: "full", label: "Full" },
    { key: "medium", label: "Medium" },
    { key: "short", label: "Short" },
  ];
  const text = versions[len];
  const activeLabel = opts.find((o) => o.key === len)?.label ?? "Full";
  return (
    <div>
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-border/40 bg-muted/20">
        {showLengths ? (
          <div className="inline-flex rounded-md border border-border overflow-hidden">
            {opts.map((o) => (
              <button
                key={o.key}
                type="button"
                onClick={() => setLen(o.key)}
                aria-pressed={len === o.key}
                className={`px-2.5 py-1 text-xs font-medium transition-colors ${len === o.key ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:bg-muted"}`}
              >
                {o.label}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowLengths(true)}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            title="Choose a shorter version"
          >
            {activeLabel} length
            <ChevronDown className="h-3 w-3" />
          </button>
        )}
        <CopyButton text={text} />
      </div>
      <pre className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-mono text-foreground/80 bg-background/40 p-4 m-0 rounded-none overflow-x-auto">{text}</pre>
    </div>
  );
}

function CollapsibleSection({
  title,
  icon: Icon,
  defaultOpen = true,
  count,
  action,
  className,
  children,
}: {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  defaultOpen?: boolean;
  count?: number;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className={`rounded-lg border border-border bg-card ${className ?? ""}`}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <CollapsibleTrigger className="flex flex-1 items-center gap-2 min-w-0 text-left">
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "" : "-rotate-90"}`}
          />
          {Icon && <Icon className="h-4 w-4 shrink-0 text-primary" />}
          <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground truncate">
            {title}
          </span>
          {typeof count === "number" && count > 0 && (
            <span className="text-xs bg-primary/20 text-primary rounded-full px-1.5">{count}</span>
          )}
        </CollapsibleTrigger>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <CollapsibleContent className="px-4 pb-4 pt-0">{children}</CollapsibleContent>
    </Collapsible>
  );
}

function EventTypeIcon({ type }: { type: string }) {
  const found = EVENT_TYPES.find((t) => t.value === type);
  if (!found) return <MoreHorizontal className="h-4 w-4" />;
  const Icon = found.icon;
  return <Icon className="h-4 w-4" />;
}


export default function CharacterDetail() {
  const { id } = useParams<{ id: string }>();
  const characterId = Number(id);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: character, isLoading } = useGetCharacter(characterId, {
    query: { enabled: !!characterId, queryKey: getGetCharacterQueryKey(characterId) },
  });
  const { data: masterPrompt } = useGetMasterPrompt(characterId, {
    query: { enabled: !!characterId, queryKey: getGetMasterPromptQueryKey(characterId) },
  });
  const { data: prompts } = useListPrompts(characterId, {
    query: { enabled: !!characterId, queryKey: getListPromptsQueryKey(characterId) },
  });
  const { data: events } = useListEvents(characterId, {
    query: { enabled: !!characterId, queryKey: getListEventsQueryKey(characterId) },
  });
  const { data: relationships } = useListRelationships(characterId, {
    query: { enabled: !!characterId, queryKey: getListRelationshipsQueryKey(characterId) },
  });
  const { data: images } = useListCharacterImages(characterId, {
    query: { enabled: !!characterId, queryKey: getListCharacterImagesQueryKey(characterId) },
  });
  const { data: voiceProfile } = useGetVoiceProfile(characterId, {
    query: { enabled: !!characterId, queryKey: getGetVoiceProfileQueryKey(characterId) },
  });

  const deleteMutation = useDeleteCharacter();
  const duplicateMutation = useDuplicateCharacter();
  const archiveMutation = useToggleArchiveCharacter();
  const createPrompt = useCreatePrompt();
  const deletePrompt = useDeletePrompt();
  const createEvent = useCreateEvent();
  const deleteEvent = useDeleteEvent();
  const createRelationship = useCreateRelationship();
  const deleteRelationship = useDeleteRelationship();
  const addImage = useAddCharacterImage();
  const generateImage = useGenerateCharacterImage();
  const updateImage = useUpdateCharacterImage();
  const deleteImage = useDeleteCharacterImage();
  const upsertVoice = useUpsertVoiceProfile();
  const updateCharacter = useUpdateCharacter();

  const [aiPrompts, setAiPrompts] = useState<Record<AiPromptKey, string>>({
    image: "",
    chatgpt: "",
    suno: "",
    kling: "",
    elevenlabs: "",
  });
  const [aiPromptsDirty, setAiPromptsDirty] = useState(false);
  const [aiPromptsSaved, setAiPromptsSaved] = useState(false);
  const [aiPromptsError, setAiPromptsError] = useState(false);

  const generateAiPrompt = useCallback(
    (genType: string): string => {
      if (!character) return "";
      const imgs = images ?? [];
      const officialUrl = imgs.find((img) => img.role === "official")?.url;
      const variationUrls = imgs.filter((img) => img.role === "variation").map((img) => img.url);
      return buildAutoPrompt(genType, character as Character, officialUrl, variationUrls, "full");
    },
    [character, images]
  );

  // Hydrate prompts once per character (after images load so generated prompts
  // can reference the official appearance). Guarding by id prevents later image
  // refetches or query refreshes from clobbering the user's unsaved edits.
  const hydratedPromptsForId = useRef<number | null>(null);
  useEffect(() => {
    if (!character) return;
    if (images === undefined) return;
    if (hydratedPromptsForId.current === character.id) return;
    const saved: Record<AiPromptKey, string | null | undefined> = {
      image: character.imagePrompt,
      chatgpt: character.chatgptPrompt,
      suno: character.sunoPrompt,
      kling: character.klingPrompt,
      elevenlabs: character.elevenlabsPrompt,
    };
    const next = {} as Record<AiPromptKey, string>;
    for (const field of AI_MASTER_PROMPTS) {
      const savedValue = saved[field.key];
      next[field.key] = savedValue && savedValue.trim()
        ? savedValue
        : generateAiPrompt(field.genType);
    }
    setAiPrompts(next);
    setAiPromptsDirty(false);
    hydratedPromptsForId.current = character.id;
  }, [character, images, generateAiPrompt]);

  function handleRegenerateAiPrompt(key: AiPromptKey, genType: string) {
    setAiPrompts((p) => ({ ...p, [key]: generateAiPrompt(genType) }));
    setAiPromptsDirty(true);
    setAiPromptsSaved(false);
  }

  function handleSaveAiPrompts() {
    setAiPromptsError(false);
    updateCharacter.mutate(
      {
        id: characterId,
        data: {
          imagePrompt: aiPrompts.image,
          sunoPrompt: aiPrompts.suno,
          chatgptPrompt: aiPrompts.chatgpt,
          klingPrompt: aiPrompts.kling,
          elevenlabsPrompt: aiPrompts.elevenlabs,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCharacterQueryKey(characterId) });
          setAiPromptsDirty(false);
          setAiPromptsSaved(true);
          setTimeout(() => setAiPromptsSaved(false), 1800);
        },
        onError: () => {
          setAiPromptsError(true);
        },
      }
    );
  }

  const [newPromptOpen, setNewPromptOpen] = useState(false);
  const [newPromptType, setNewPromptType] = useState<string>("image_generator");
  const [newPromptTitle, setNewPromptTitle] = useState("");
  const [newPromptContent, setNewPromptContent] = useState("");
  const [sceneContext, setSceneContext] = useState("");

  const [newEventOpen, setNewEventOpen] = useState(false);
  const [newEventType, setNewEventType] = useState<string>("song");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [timelineFilter, setTimelineFilter] = useState<string>("all");

  const [newRelOpen, setNewRelOpen] = useState(false);
  const [newRelName, setNewRelName] = useState("");
  const [newRelType, setNewRelType] = useState("");
  const [newRelDesc, setNewRelDesc] = useState("");

  const [headerDeleteOpen, setHeaderDeleteOpen] = useState(false);
  const [newImageOpen, setNewImageOpen] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageLabel, setNewImageLabel] = useState("");
  const [newImageRole, setNewImageRole] = useState<"official" | "reference">("reference");
  const imageFileRef = useRef<HTMLInputElement>(null);
  const { uploadFile: uploadImageFile, isUploading: imageUploading } = useUpload();

  const [genOpen, setGenOpen] = useState(false);
  const [genScene, setGenScene] = useState("");
  const [genError, setGenError] = useState<string | null>(null);
  const [genDebug, setGenDebug] = useState<GenerateImageDebug | null>(null);
  const [genPromptCopied, setGenPromptCopied] = useState(false);

  const [voiceForm, setVoiceForm] = useState({
    voiceName: "",
    elevenLabsVoiceId: "",
    speakingStyle: "",
    accent: "",
    sampleDialogue: "",
  });
  const [voiceEditing, setVoiceEditing] = useState(false);
  const [voiceSaving, setVoiceSaving] = useState(false);

  function startVoiceEdit() {
    setVoiceForm({
      voiceName: voiceProfile?.voiceName ?? "",
      elevenLabsVoiceId: voiceProfile?.elevenLabsVoiceId ?? "",
      speakingStyle: voiceProfile?.speakingStyle ?? "",
      accent: voiceProfile?.accent ?? "",
      sampleDialogue: voiceProfile?.sampleDialogue ?? "",
    });
    setVoiceEditing(true);
  }

  function handleVoiceSave() {
    setVoiceSaving(true);
    upsertVoice.mutate(
      { id: characterId, data: voiceForm },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetVoiceProfileQueryKey(characterId) });
          setVoiceEditing(false);
          setVoiceSaving(false);
        },
        onError: () => setVoiceSaving(false),
      }
    );
  }

  function invalidateCharacter() {
    queryClient.invalidateQueries({ queryKey: getGetCharacterQueryKey(characterId) });
  }

  function handleDelete() {
    deleteMutation.mutate({ id: characterId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCharacterStatsQueryKey() });
        navigate("/");
      },
    });
  }

  function handleDuplicate() {
    duplicateMutation.mutate({ id: characterId }, {
      onSuccess: (char) => {
        queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCharacterStatsQueryKey() });
        navigate(`/characters/${char.id}`);
      },
    });
  }

  function handleArchive() {
    archiveMutation.mutate({ id: characterId }, {
      onSuccess: () => {
        invalidateCharacter();
        queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCharacterStatsQueryKey() });
      },
    });
  }

  function handleAddPrompt() {
    if (!newPromptContent.trim()) return;
    createPrompt.mutate(
      { data: { type: newPromptType as any, title: newPromptTitle || undefined, content: newPromptContent }, id: characterId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPromptsQueryKey(characterId) });
          setNewPromptOpen(false);
          setNewPromptTitle("");
          setNewPromptContent("");
        },
      }
    );
  }

  function handleAddEvent() {
    if (!newEventTitle.trim()) return;
    createEvent.mutate(
      { data: { type: newEventType as any, title: newEventTitle, description: newEventDesc || undefined, eventDate: newEventDate || undefined }, id: characterId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListEventsQueryKey(characterId) });
          setNewEventOpen(false);
          setNewEventTitle("");
          setNewEventDesc("");
          setNewEventDate("");
          setNewEventType("song");
        },
      }
    );
  }

  function handleAddRelationship() {
    if (!newRelName.trim() || !newRelType.trim()) return;
    createRelationship.mutate(
      { data: { relatedCharacterName: newRelName, relationshipType: newRelType, description: newRelDesc || undefined }, id: characterId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListRelationshipsQueryKey(characterId) });
          setNewRelOpen(false);
          setNewRelName("");
          setNewRelType("");
          setNewRelDesc("");
        },
      }
    );
  }

  function handleAddImageUrl() {
    if (!newImageUrl.trim()) return;
    addImage.mutate(
      { data: { url: newImageUrl, label: newImageLabel || undefined, role: newImageRole }, id: characterId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListCharacterImagesQueryKey(characterId) });
          setNewImageOpen(false);
          setNewImageUrl("");
          setNewImageLabel("");
          setNewImageRole("reference");
        },
      }
    );
  }

  async function handleImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageFile(file);
    if (url) setNewImageUrl(url);
  }

  function handleGenerateImage() {
    if (!genScene.trim()) return;
    setGenError(null);
    setGenDebug(null);
    generateImage.mutate(
      { data: { scene: genScene.trim() }, id: characterId },
      {
        onSuccess: (result) => {
          queryClient.invalidateQueries({ queryKey: getListCharacterImagesQueryKey(characterId) });
          setGenDebug(result.debug ?? null);
          setGenScene("");
        },
        onError: () => {
          setGenError("Couldn't generate the image. Please try again in a moment.");
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Loading character...
      </div>
    );
  }

  if (!character) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold">Character not found</h2>
        <Link href="/"><Button className="mt-4" variant="outline">Back to Dashboard</Button></Link>
      </div>
    );
  }

  const filteredEvents = timelineFilter === "all"
    ? (events ?? [])
    : (events ?? []).filter((e) => e.type === timelineFilter);

  const hasVoiceProfile = voiceProfile && (
    voiceProfile.voiceName || voiceProfile.elevenLabsVoiceId ||
    voiceProfile.speakingStyle || voiceProfile.accent || voiceProfile.sampleDialogue
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-2 mt-1 shrink-0">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back</span>
          </Button>
        </Link>

        {/* Name + badges + action buttons — stacks vertically on mobile, row on sm+ */}
        <div className="flex-1 min-w-0">
          {/* Name row */}
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight break-words min-w-0">
              {character.name}
            </h1>
            {character.isFounder && (
              <Badge className="text-xs shrink-0 gap-1 bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/15">
                <Crown className="h-3 w-3" />
                Founder
              </Badge>
            )}
            <Badge variant={character.status === "active" ? "default" : "secondary"} className="text-xs shrink-0">
              {character.status}
            </Badge>
            {character.type && (
              <Badge variant="outline" className="text-xs shrink-0 border-primary/40 text-primary">
                {character.type.name}
              </Badge>
            )}
          </div>
          {(character.age || character.gender) && (
            <p className="text-muted-foreground text-sm mt-1">
              {[character.age, character.gender].filter(Boolean).join(" · ")}
            </p>
          )}
          {character.tags && character.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {character.tags.map((tag) => (
                <Badge key={tag.id} variant="secondary" className="text-xs px-2 py-0">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}

          {/* Action buttons — Edit is the single primary action; everything else lives in More */}
          <div className="flex flex-wrap items-center gap-2 mt-3 sm:mt-2">
            <Link href={`/characters/${characterId}/edit`}>
              <Button size="sm" className="gap-2">
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <MoreHorizontal className="h-4 w-4" />
                  More
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onSelect={handleDuplicate}>
                  <Copy className="h-4 w-4" /> Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={handleArchive}>
                  <Archive className="h-4 w-4" />
                  {character.status === "active" ? "Archive" : "Unarchive"}
                </DropdownMenuItem>
                {!character.isFounder && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onSelect={() => setHeaderDeleteOpen(true)}
                    >
                      <Trash2 className="h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            {character.isFounder && (
              <Badge variant="outline" className="gap-1.5 h-9 px-3 text-xs text-muted-foreground border-amber-500/30">
                <Shield className="h-3.5 w-3.5 text-amber-500" />
                Protected
              </Badge>
            )}
            <AlertDialog open={headerDeleteOpen} onOpenChange={setHeaderDeleteOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {character.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete this character and all associated data. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete Character
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      {/* Master Prompt Panel */}
      {masterPrompt?.prompt && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-primary uppercase tracking-wider">Master Character Prompt</CardTitle>
              <CopyButton text={masterPrompt.prompt} />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground/80 leading-relaxed font-mono">{masterPrompt.prompt}</p>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="bg-card border border-border flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="images" className="gap-1.5">
            <Images className="h-3.5 w-3.5" />
            Images
            {images && images.length > 0 && <span className="ml-0.5 text-xs bg-primary/20 text-primary rounded-full px-1.5">{images.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="prompts">
            Prompt Studio
          </TabsTrigger>
          <TabsTrigger value="ai-prompts">
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
            AI Prompts
          </TabsTrigger>
          <TabsTrigger value="visual-forge">
            <Wand2 className="h-3.5 w-3.5 mr-1.5" />
            Visual Forge
          </TabsTrigger>
          <TabsTrigger value="voice">
            <Mic2 className="h-3.5 w-3.5 mr-1.5" />
            Voice Profile
            {hasVoiceProfile && <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-primary inline-block" />}
          </TabsTrigger>
          <TabsTrigger value="timeline">
            Timeline {events && events.length > 0 && <span className="ml-1.5 text-xs bg-primary/20 text-primary rounded-full px-1.5">{events.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="relationships">
            Relationships {relationships && relationships.length > 0 && <span className="ml-1.5 text-xs bg-primary/20 text-primary rounded-full px-1.5">{relationships.length}</span>}
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {character.physicalAppearance && (
                <CollapsibleSection title="Physical Appearance">
                  <p className="text-sm leading-relaxed">{character.physicalAppearance}</p>
                </CollapsibleSection>
              )}
              {character.personalityTraits && (
                <CollapsibleSection title="Personality Traits">
                  <p className="text-sm leading-relaxed">{character.personalityTraits}</p>
                </CollapsibleSection>
              )}
              {character.backstory && (
                <CollapsibleSection title="Backstory">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{character.backstory}</p>
                </CollapsibleSection>
              )}
              {character.voiceInfo && (
                <CollapsibleSection title="Voice Notes" defaultOpen={false}>
                  <p className="text-sm leading-relaxed">{character.voiceInfo}</p>
                </CollapsibleSection>
              )}
              {character.catchphrases && (
                <CollapsibleSection title="Catchphrases" defaultOpen={false}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{character.catchphrases}</p>
                </CollapsibleSection>
              )}
              {(character.consistentFeatures || character.variableElements) && (
                <CollapsibleSection title="Appearance Consistency" defaultOpen={false} className="border-primary/20 bg-primary/5">
                  <div className="space-y-3">
                    {character.consistentFeatures && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">🔒 Visual DNA</p>
                        <p className="text-sm leading-relaxed">{character.consistentFeatures}</p>
                      </div>
                    )}
                    {character.variableElements && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">🎨 Changes per context</p>
                        <p className="text-sm leading-relaxed">{character.variableElements}</p>
                      </div>
                    )}
                  </div>
                </CollapsibleSection>
              )}
              {!character.physicalAppearance && !character.personalityTraits && !character.backstory && (
                <div className="py-12 text-center border border-dashed rounded-lg text-muted-foreground">
                  <p>No profile details yet.</p>
                  <Link href={`/characters/${characterId}/edit`}><Button variant="outline" size="sm" className="mt-3">Add Details</Button></Link>
                </div>
              )}
            </div>

            {/* Profile Image */}
            <div className="space-y-4">
              <Card className="overflow-hidden">
                <div className="aspect-square">
                  <CharacterImage
                    src={character.profileImageUrl}
                    alt={character.name}
                    fallback={character.name}
                    className="w-full h-full"
                    iconSize="lg"
                  />
                </div>
              </Card>
              {images && images.length > 0 && (
                <p className="text-xs text-muted-foreground text-center">
                  {images.length} reference image{images.length !== 1 ? "s" : ""} — see <span className="text-primary">Images</span> tab
                </p>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Visual Forge Tab */}
        <TabsContent value="visual-forge" className="space-y-4">
          <VisualForge character={character} />
        </TabsContent>

        {/* Reference Images Tab */}
        <TabsContent value="images" className="space-y-4">
          {/* Upload dialog reuse */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm text-muted-foreground">
                Add <span className="text-primary font-medium">Official Reference Images</span> — every one is automatically attached to the AI when generating images, keeping the face, clothing, art style, and overall look consistent.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
            {(() => {
              const officialImgs = (images ?? []).filter((img) => img.role === "official");
              const officialImg = officialImgs[0];
              return (
                <Dialog open={genOpen} onOpenChange={(o) => { setGenOpen(o); if (!o) { setGenScene(""); setGenError(null); setGenDebug(null); setGenPromptCopied(false); } }}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-2 shrink-0"
                      disabled={!officialImg}
                      title={officialImg ? undefined : "Add at least one official reference image first to generate consistent images"}
                    >
                      <Sparkles className="h-4 w-4" /> Generate with AI
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Generate Face-Consistent Image</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-2">
                      {officialImg ? (
                        <>
                          <div className="flex items-start gap-3 p-3 rounded-lg border border-primary/30 bg-primary/5">
                            <CharacterImage
                              src={officialImg.url}
                              alt="Official reference"
                              className="w-16 h-16 rounded-md shrink-0 border border-primary/30"
                              iconSize="sm"
                            />
                            <div className="min-w-0 text-xs">
                              <p className="font-semibold text-primary flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" /> Identity locked to {officialImgs.length} official reference{officialImgs.length !== 1 ? "s" : ""}</p>
                              <p className="text-muted-foreground mt-1">All of {character.name}'s official reference images are automatically attached and take priority over the text — facial structure, hairstyle, body proportions, clothing, and art style are derived from them. The text only sets the new scene.</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Describe the scene</Label>
                            <Textarea
                              value={genScene}
                              onChange={(e) => setGenScene(e.target.value)}
                              placeholder="e.g. Standing on a neon-lit Tokyo street at night, wearing a black leather jacket, confident pose"
                              rows={4}
                            />
                            <p className="text-xs text-muted-foreground">Specify pose, outfit, location, and scenario. Don't re-describe the face — that's carried by the official image.</p>
                          </div>
                          {genError && <p className="text-xs text-destructive">{genError}</p>}
                          {genDebug && (
                            <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-3 text-xs">
                              <p className="font-semibold flex items-center gap-1.5 text-foreground">
                                <Bug className="h-3.5 w-3.5 text-primary" /> Generation debug
                              </p>
                              <div className="flex items-center gap-2">
                                {genDebug.officialReferenceAttached ? (
                                  <span className="inline-flex items-center gap-1 text-green-400"><Check className="h-3.5 w-3.5" /> Official Reference Image attached</span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-destructive"><X className="h-3.5 w-3.5" /> No official reference attached</span>
                                )}
                                <span className="text-muted-foreground">· {genDebug.officialReferenceCount} sent to model</span>
                              </div>
                              <div>
                                <p className="text-muted-foreground mb-1">Reference images included:</p>
                                <ul className="space-y-1">
                                  {genDebug.referenceImages.map((ref) => (
                                    <li key={ref.id} className="flex items-center gap-2">
                                      {ref.attached
                                        ? <Check className="h-3 w-3 text-green-400 shrink-0" />
                                        : <X className="h-3 w-3 text-muted-foreground shrink-0" />}
                                      <span className="truncate">
                                        #{ref.id} · {ref.label || "Untitled"} <span className="text-muted-foreground">({ref.role})</span>
                                        {!ref.attached && <span className="text-muted-foreground"> — not attached (over 8-image cap)</span>}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <p className="text-muted-foreground mb-1">Model: <span className="text-foreground font-mono">{genDebug.model}</span></p>
                                <p className="text-muted-foreground">Reference weight/strength: <span className="text-foreground">{genDebug.referenceWeight}</span></p>
                              </div>
                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <p className="text-muted-foreground">Exact final prompt sent to the model:</p>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 gap-1 px-2 text-xs"
                                    onClick={() => {
                                      navigator.clipboard?.writeText(genDebug.finalPrompt);
                                      setGenPromptCopied(true);
                                      setTimeout(() => setGenPromptCopied(false), 1500);
                                    }}
                                  >
                                    {genPromptCopied ? <Check className="h-3 w-3 text-green-400" /> : <Copy className="h-3 w-3" />}
                                    {genPromptCopied ? "Copied" : "Copy"}
                                  </Button>
                                </div>
                                <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-md bg-background border border-border p-2 font-mono text-[11px] leading-relaxed text-foreground">{genDebug.finalPrompt}</pre>
                              </div>
                            </div>
                          )}
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setGenOpen(false)} disabled={generateImage.isPending}>{genDebug ? "Close" : "Cancel"}</Button>
                            <Button onClick={handleGenerateImage} disabled={!genScene.trim() || generateImage.isPending} className="gap-2">
                              {generateImage.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                              {generateImage.isPending ? "Generating…" : genDebug ? "Generate another" : "Generate"}
                            </Button>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-start gap-3 p-4 border border-dashed rounded-lg text-muted-foreground">
                          <Shield className="h-5 w-5 shrink-0 opacity-40 mt-0.5" />
                          <p className="text-sm">Add at least one <strong>Official Reference Image</strong> first. The generator attaches all of them so every image keeps the same identity, clothing, and art style. Use <strong>Add Official Reference</strong> in the section below.</p>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              );
            })()}
            <Dialog open={newImageOpen} onOpenChange={(o) => { setNewImageOpen(o); if (!o) { setNewImageUrl(""); setNewImageLabel(""); setNewImageRole("reference"); } }}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2 shrink-0">
                  <Plus className="h-4 w-4" /> Add Image
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{newImageRole === "official" ? "Add Official Reference Image" : "Add Reference Image"}</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label>Upload from Device</Label>
                    <div className="flex items-center gap-2">
                      <input
                        ref={imageFileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageFileChange}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="gap-2 w-full"
                        onClick={() => imageFileRef.current?.click()}
                        disabled={imageUploading}
                      >
                        {imageUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        {imageUploading ? "Uploading…" : "Choose Photo"}
                      </Button>
                    </div>
                    {newImageUrl && !newImageUrl.startsWith("http") && (
                      <div className="w-20 h-20 rounded-md overflow-hidden border border-border">
                        <img src={newImageUrl} alt="preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                  <div className="relative flex items-center gap-2">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground">or paste URL</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  <div className="space-y-2">
                    <Label>Image URL</Label>
                    <Input
                      value={newImageUrl.startsWith("http") ? newImageUrl : ""}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Label (optional)</Label>
                    <Input value={newImageLabel} onChange={(e) => setNewImageLabel(e.target.value)} placeholder="e.g. Outfit reference, Stage look" />
                  </div>
                  <label className="flex items-start gap-2 cursor-pointer rounded-lg border border-border p-3 text-sm">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-primary"
                      checked={newImageRole === "official"}
                      onChange={(e) => setNewImageRole(e.target.checked ? "official" : "reference")}
                    />
                    <span>
                      <span className="font-medium">Use as official reference</span>
                      <span className="block text-xs text-muted-foreground">Automatically attached to the AI during image generation to keep this character consistent.</span>
                    </span>
                  </label>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setNewImageOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddImageUrl} disabled={!newImageUrl.trim()}>Add Image</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            </div>
          </div>

          {/* Official Appearance */}
          {(() => {
            const officials = (images ?? []).filter((img) => img.role === "official");
            const hasOfficial = officials.length > 0;
            const variations = (images ?? []).filter((img) => img.role === "variation");
            const references = (images ?? []).filter((img) => img.role === "reference");
            const allImages = images ?? [];

            if (allImages.length === 0) {
              return (
                <div className="py-16 text-center border border-dashed rounded-lg">
                  <ImageOff className="h-8 w-8 mx-auto mb-3 text-muted-foreground/40" />
                  <p className="font-medium text-muted-foreground">No reference images yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Add images to build a visual reference gallery for this character.</p>
                </div>
              );
            }

            return (
              <div className="space-y-4">
                {/* Official Reference Images section */}
                <CollapsibleSection
                  title="Official Reference Images"
                  icon={Shield}
                  count={officials.length}
                  action={
                    <Button size="sm" variant="outline" className="gap-1.5 h-8" onClick={() => { setNewImageRole("official"); setNewImageOpen(true); }}>
                      <Plus className="h-3.5 w-3.5" /> Add Official Reference
                    </Button>
                  }
                >
                  <p className="text-xs text-muted-foreground mb-3">
                    Upload one or more canonical images. <span className="text-primary font-medium">All of them are automatically attached to the AI model</span> during image generation to keep the face, clothing style, artistic style, and overall appearance consistent.
                  </p>
                  {officials.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {officials.map((off) => (
                        <div key={off.id} className="relative group rounded-xl overflow-hidden border border-primary/40 bg-primary/5">
                          <div className="aspect-square">
                            <CharacterImage src={off.url} alt={off.label ?? "Official reference"} className="w-full h-full" iconSize="lg" />
                          </div>
                          <div className="absolute top-2 left-2">
                            <Badge className="bg-primary text-primary-foreground text-xs gap-1"><Shield className="h-3 w-3" /> Official</Badge>
                          </div>
                          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="sm"
                              variant="secondary"
                              className="h-7 text-xs px-2"
                              title="Keep this image but stop using it as a generation reference"
                              onClick={() => updateImage.mutate({ id: characterId, imageId: off.id, data: { role: "reference" } }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCharacterImagesQueryKey(characterId) }) })}
                            >
                              Remove
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="destructive" className="h-7 w-7 p-0"><Trash2 className="h-3.5 w-3.5" /></Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader><AlertDialogTitle>Delete this image?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => deleteImage.mutate({ id: characterId, imageId: off.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCharacterImagesQueryKey(characterId) }) })} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                          {off.label && (
                            <div className="px-2 py-1.5 border-t border-primary/20">
                              <p className="text-xs text-muted-foreground truncate">{off.label}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-4 border border-dashed rounded-lg text-muted-foreground">
                      <Shield className="h-5 w-5 shrink-0 opacity-40" />
                      <p className="text-sm">No official reference images yet. Tap <strong>Add Official Reference</strong> to upload one or more canonical images — they'll all be used to keep every generated image consistent. You can also use any gallery image's actions menu (⋮) and tap <strong>Set as Official</strong>.</p>
                    </div>
                  )}
                </CollapsibleSection>

                {/* Approved Variations */}
                {variations.length > 0 && (
                  <CollapsibleSection title="Approved Variations" icon={Sparkles} count={variations.length} defaultOpen={false}>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {variations.map((img) => (
                        <ImageCard
                          key={img.id}
                          img={img}
                          characterId={characterId}
                          queryClient={queryClient}
                          updateImage={updateImage}
                          deleteImage={deleteImage}
                          getListCharacterImagesQueryKey={getListCharacterImagesQueryKey}
                          badge={<Badge variant="outline" className="text-xs text-primary border-primary/40 gap-1"><Sparkles className="h-3 w-3" />Variation</Badge>}
                          hasOfficial={hasOfficial}
                        />
                      ))}
                    </div>
                  </CollapsibleSection>
                )}

                {/* Reference Images */}
                {references.length > 0 && (
                  <CollapsibleSection title="Reference Gallery" icon={Images} count={references.length} defaultOpen={false}>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {references.map((img) => (
                        <ImageCard
                          key={img.id}
                          img={img}
                          characterId={characterId}
                          queryClient={queryClient}
                          updateImage={updateImage}
                          deleteImage={deleteImage}
                          getListCharacterImagesQueryKey={getListCharacterImagesQueryKey}
                          hasOfficial={hasOfficial}
                        />
                      ))}
                    </div>
                  </CollapsibleSection>
                )}
              </div>
            );
          })()}
        </TabsContent>

        {/* Prompt Studio Tab */}
        <TabsContent value="prompts" className="space-y-3">
          {(() => {
            const officialImage = (images ?? []).find((img) => img.role === "official");
            const variationImages = (images ?? []).filter((img) => img.role === "variation");
            return (
          <>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-sm text-muted-foreground">Auto-generated from {character.name}'s profile. Each prompt copies the <strong>Full</strong> version by default — switch to a shorter one with the length toggle.</p>
          </div>

          {/* Scene / context — woven into every prompt below */}
          <div className="space-y-1.5 p-3 rounded-lg border border-border bg-muted/20">
            <Label htmlFor="scene-context" className="text-xs font-semibold flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5 text-primary" /> Scene / Context <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="scene-context"
              value={sceneContext}
              onChange={(e) => setSceneContext(e.target.value)}
              placeholder="e.g. on stage at a sold-out concert, golden hour lighting"
              className="text-sm"
            />
            <p className="text-xs text-muted-foreground">Describe a setting or action — it's blended into all prompts. Leave blank for character-only prompts.</p>
          </div>

          {/* Official appearance banner */}
          {officialImage ? (
            <div className="flex items-center gap-3 p-3 rounded-lg border border-primary/30 bg-primary/5">
              <CharacterImage
                src={officialImage.url}
                alt="Official"
                className="w-12 h-12 rounded-md shrink-0 border border-primary/30"
                iconSize="sm"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-primary flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5" /> Official Appearance Linked
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {officialImage.label || "Reference image"} — prompts include a reminder to match this look.
                  {variationImages.length > 0 && ` +${variationImages.length} approved variation${variationImages.length !== 1 ? "s" : ""}.`}
                </p>
              </div>
            </div>
          ) : (images ?? []).length > 0 ? (
            <div className="flex items-center gap-2 p-3 rounded-lg border border-dashed text-muted-foreground text-xs">
              <Shield className="h-4 w-4 shrink-0 opacity-50" />
              <span>No official appearance set. Go to the <Link href="#" onClick={(e) => { e.preventDefault(); (document.querySelector('[data-value="images"]') as HTMLElement)?.click(); }} className="text-primary underline">Images tab</Link> to mark one.</span>
            </div>
          ) : null}

          {!character.physicalAppearance && !character.personalityTraits && !character.backstory && !character.voiceInfo && (
            <div className="p-4 border border-dashed rounded-lg text-center text-muted-foreground text-sm">
              Fill in the character's profile (Appearance, Personality, Backstory, Voice Notes) to generate rich prompts.
              <Link href={`/characters/${characterId}/edit`}> <span className="text-primary underline cursor-pointer">Edit profile →</span></Link>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {PROMPT_CARDS.map((card) => {
              const variationUrls = variationImages.map(v => v.url);
              const versions: Record<PromptLength, string> = {
                full: buildAutoPrompt(card.value, character as Character, officialImage?.url, variationUrls, "full", sceneContext),
                medium: buildAutoPrompt(card.value, character as Character, officialImage?.url, variationUrls, "medium", sceneContext),
                short: buildAutoPrompt(card.value, character as Character, officialImage?.url, variationUrls, "short", sceneContext),
              };
              const Icon = card.icon;
              const savedPrompts = (prompts ?? []).filter((p) => p.type === card.value);
              return (
                <Card key={card.value} className="overflow-hidden">
                  {/* Card header */}
                  <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border/60">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center shrink-0`}>
                        <Icon className={`h-4 w-4 ${card.color}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-tight">{card.label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{card.description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Prompt text — Full / Medium / Short with one-tap copy */}
                  <CardContent className="p-0">
                    <LengthedPrompt versions={versions} />
                  </CardContent>

                  {/* Saved custom prompts */}
                  {savedPrompts.length > 0 && (
                    <div className="border-t border-border/60 px-4 py-3 space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Saved Custom Prompts</p>
                      {savedPrompts.map((p) => (
                        <div key={p.id} className="flex items-start justify-between gap-3 rounded-md bg-muted/40 px-3 py-2">
                          <div className="flex-1 min-w-0">
                            {p.title && <p className="text-xs font-semibold mb-0.5">{p.title}</p>}
                            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{p.content}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <CopyButton text={p.content} size="xs" />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete this prompt?</AlertDialogTitle>
                                  <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deletePrompt.mutate({ id: characterId, promptId: p.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListPromptsQueryKey(characterId) }) })}
                                    className="bg-destructive text-destructive-foreground"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Save custom prompt footer */}
                  <div className="border-t border-border/40 px-4 py-2">
                    <Dialog
                      open={newPromptOpen && newPromptType === card.value}
                      onOpenChange={(o) => {
                        setNewPromptOpen(o);
                        if (o) setNewPromptType(card.value);
                        else { setNewPromptTitle(""); setNewPromptContent(""); }
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1.5 text-xs text-muted-foreground hover:text-primary w-full justify-start"
                          onClick={() => { setNewPromptType(card.value); setNewPromptOpen(true); }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Save a custom version
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-lg">
                        <DialogHeader><DialogTitle>Save Custom {card.label}</DialogTitle></DialogHeader>
                        <div className="space-y-4 pt-2">
                          <div className="space-y-2">
                            <Label>Title (optional)</Label>
                            <Input value={newPromptTitle} onChange={(e) => setNewPromptTitle(e.target.value)} placeholder="e.g. Close-up portrait" />
                          </div>
                          <div className="space-y-2">
                            <Label>Prompt</Label>
                            <Textarea value={newPromptContent} onChange={(e) => setNewPromptContent(e.target.value)} placeholder="Paste or write your custom prompt..." rows={6} />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setNewPromptOpen(false)}>Cancel</Button>
                            <Button onClick={handleAddPrompt} disabled={!newPromptContent.trim() || createPrompt.isPending}>Save</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </Card>
              );
            })}
          </div>
          </>
            );
          })()}
        </TabsContent>

        {/* Voice Profile Tab */}
        <TabsContent value="voice" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">ElevenLabs voice settings and speaking style</p>
            </div>
            {!voiceEditing && (
              <Button size="sm" onClick={startVoiceEdit} className="gap-2">
                <Edit className="h-4 w-4" />
                {hasVoiceProfile ? "Edit Voice Profile" : "Set Up Voice Profile"}
              </Button>
            )}
          </div>

          {voiceEditing ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Voice Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Voice Name</Label>
                    <Input
                      value={voiceForm.voiceName}
                      onChange={(e) => setVoiceForm((f) => ({ ...f, voiceName: e.target.value }))}
                      placeholder="e.g. Rachel, Antoni, Marcus"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>ElevenLabs Voice ID</Label>
                    <Input
                      value={voiceForm.elevenLabsVoiceId}
                      onChange={(e) => setVoiceForm((f) => ({ ...f, elevenLabsVoiceId: e.target.value }))}
                      placeholder="e.g. 21m00Tcm4TlvDq8ikWAM"
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Speaking Style</Label>
                    <Input
                      value={voiceForm.speakingStyle}
                      onChange={(e) => setVoiceForm((f) => ({ ...f, speakingStyle: e.target.value }))}
                      placeholder="e.g. Confident, slow, authoritative"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Accent</Label>
                    <Input
                      value={voiceForm.accent}
                      onChange={(e) => setVoiceForm((f) => ({ ...f, accent: e.target.value }))}
                      placeholder="e.g. American South, British RP, NYC"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Sample Dialogue</Label>
                  <Textarea
                    value={voiceForm.sampleDialogue}
                    onChange={(e) => setVoiceForm((f) => ({ ...f, sampleDialogue: e.target.value }))}
                    placeholder="Write a few lines that capture how this character talks — used for voice cloning reference..."
                    rows={4}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setVoiceEditing(false)}>Cancel</Button>
                  <Button onClick={handleVoiceSave} disabled={voiceSaving} className="gap-2">
                    {voiceSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Voice Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : hasVoiceProfile ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {voiceProfile.voiceName && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Voice Name</CardTitle></CardHeader>
                  <CardContent><p className="text-sm font-medium">{voiceProfile.voiceName}</p></CardContent>
                </Card>
              )}
              {voiceProfile.elevenLabsVoiceId && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">ElevenLabs Voice ID</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-mono truncate">{voiceProfile.elevenLabsVoiceId}</p>
                      <CopyButton text={voiceProfile.elevenLabsVoiceId} />
                    </div>
                  </CardContent>
                </Card>
              )}
              {voiceProfile.speakingStyle && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Speaking Style</CardTitle></CardHeader>
                  <CardContent><p className="text-sm">{voiceProfile.speakingStyle}</p></CardContent>
                </Card>
              )}
              {voiceProfile.accent && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Accent</CardTitle></CardHeader>
                  <CardContent><p className="text-sm">{voiceProfile.accent}</p></CardContent>
                </Card>
              )}
              {voiceProfile.sampleDialogue && (
                <Card className="sm:col-span-2">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Sample Dialogue</CardTitle>
                      <CopyButton text={voiceProfile.sampleDialogue} />
                    </div>
                  </CardHeader>
                  <CardContent><p className="text-sm leading-relaxed whitespace-pre-wrap italic">{voiceProfile.sampleDialogue}</p></CardContent>
                </Card>
              )}
            </div>
          ) : (
            <div className="py-16 text-center border border-dashed rounded-lg text-muted-foreground">
              <Mic2 className="h-8 w-8 mx-auto mb-3 opacity-40" />
              <p className="font-medium">No voice profile yet</p>
              <p className="text-sm mt-1">Add ElevenLabs voice settings and speaking style</p>
              <Button size="sm" className="mt-4" onClick={startVoiceEdit}>Set Up Voice Profile</Button>
            </div>
          )}
        </TabsContent>

        {/* AI Prompts Tab */}
        <TabsContent value="ai-prompts" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Master prompts for this character across AI platforms. Edit any prompt, then copy it with one tap.
            </p>
            <Button
              size="sm"
              onClick={handleSaveAiPrompts}
              disabled={!aiPromptsDirty || updateCharacter.isPending}
              className="gap-2"
            >
              {updateCharacter.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : aiPromptsSaved ? (
                <Check className="h-4 w-4 text-green-400" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {aiPromptsSaved ? "Saved" : "Save Prompts"}
            </Button>
          </div>
          {aiPromptsError && (
            <p className="text-sm text-destructive">
              Could not save prompts. Please try again.
            </p>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {AI_MASTER_PROMPTS.map((field) => {
              const Icon = field.icon;
              return (
                <Card key={field.key}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <Icon className="h-4 w-4 text-primary" />
                        {field.label}
                      </CardTitle>
                      <CopyButton text={aiPrompts[field.key]} size="xs" />
                    </div>
                    {field.helper && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {field.helper}
                      </p>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Textarea
                      value={aiPrompts[field.key]}
                      onChange={(e) => {
                        const v = e.target.value;
                        setAiPrompts((p) => ({ ...p, [field.key]: v }));
                        setAiPromptsDirty(true);
                      }}
                      placeholder={field.placeholder}
                      rows={8}
                      className="resize-y font-mono text-sm leading-relaxed"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRegenerateAiPrompt(field.key, field.genType)}
                      className="gap-1.5 text-xs text-muted-foreground"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Regenerate Prompt
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant={timelineFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimelineFilter("all")}
                className="h-7 text-xs"
              >
                All {events && events.length > 0 && `(${events.length})`}
              </Button>
              {EVENT_TYPES.map((et) => {
                const count = (events ?? []).filter((e) => e.type === et.value).length;
                if (count === 0) return null;
                const Icon = et.icon;
                return (
                  <Button
                    key={et.value}
                    variant={timelineFilter === et.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTimelineFilter(et.value)}
                    className="h-7 text-xs gap-1.5"
                  >
                    <Icon className="h-3 w-3" />
                    {et.label} ({count})
                  </Button>
                );
              })}
            </div>
            <Dialog open={newEventOpen} onOpenChange={setNewEventOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2"><Plus className="h-4 w-4" />Add Event</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New Timeline Event</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label>Event Type</Label>
                    <Select value={newEventType} onValueChange={setNewEventType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {EVENT_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input value={newEventTitle} onChange={(e) => setNewEventTitle(e.target.value)} placeholder="e.g. Debut Album Release" />
                  </div>
                  <div className="space-y-2">
                    <Label>Date (optional)</Label>
                    <Input value={newEventDate} onChange={(e) => setNewEventDate(e.target.value)} placeholder="e.g. 2024-03-15" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Textarea value={newEventDesc} onChange={(e) => setNewEventDesc(e.target.value)} placeholder="Notes about this event..." rows={3} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setNewEventOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddEvent} disabled={!newEventTitle.trim()}>Add Event</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {filteredEvents.length > 0 ? (
            <div className="space-y-3">
              {/* Group by type when showing all */}
              {timelineFilter === "all" ? (
                EVENT_TYPES.map((et) => {
                  const typeEvents = filteredEvents.filter((e) => e.type === et.value);
                  if (typeEvents.length === 0) return null;
                  const Icon = et.icon;
                  return (
                    <div key={et.value} className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider pt-2">
                        <Icon className="h-3.5 w-3.5" />
                        {et.label}s
                        <div className="flex-1 h-px bg-border" />
                      </div>
                      {typeEvents.map((event) => (
                        <TimelineEventCard
                          key={event.id}
                          event={event}
                          characterId={characterId}
                          queryClient={queryClient}
                          deleteEvent={deleteEvent}
                          getListEventsQueryKey={getListEventsQueryKey}
                        />
                      ))}
                    </div>
                  );
                })
              ) : (
                filteredEvents.map((event) => (
                  <TimelineEventCard
                    key={event.id}
                    event={event}
                    characterId={characterId}
                    queryClient={queryClient}
                    deleteEvent={deleteEvent}
                    getListEventsQueryKey={getListEventsQueryKey}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="py-16 text-center border border-dashed rounded-lg text-muted-foreground">
              <p className="font-medium">
                {timelineFilter === "all" ? "No events yet" : `No ${timelineFilter}s yet`}
              </p>
              <p className="text-sm mt-1">Track songs, albums, videos, and story milestones</p>
            </div>
          )}
        </TabsContent>

        {/* Relationships Tab */}
        <TabsContent value="relationships" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">Connections to other characters</p>
            <Dialog open={newRelOpen} onOpenChange={setNewRelOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2"><Plus className="h-4 w-4" />Add Relationship</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New Relationship</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label>Character Name</Label>
                    <Input value={newRelName} onChange={(e) => setNewRelName(e.target.value)} placeholder="e.g. Jordan Vex" />
                  </div>
                  <div className="space-y-2">
                    <Label>Relationship Type</Label>
                    <Input value={newRelType} onChange={(e) => setNewRelType(e.target.value)} placeholder="e.g. Rival, Mentor, Love Interest, Producer" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Textarea value={newRelDesc} onChange={(e) => setNewRelDesc(e.target.value)} placeholder="How they know each other, the history..." rows={3} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setNewRelOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddRelationship} disabled={!newRelName.trim() || !newRelType.trim()}>Add Relationship</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {relationships && relationships.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relationships.map((rel) => (
                <Card key={rel.id}>
                  <CardContent className="py-4 px-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{rel.relatedCharacterName}</p>
                          <Badge variant="outline" className="text-xs mt-0.5">{rel.relationshipType}</Badge>
                          {rel.description && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{rel.description}</p>}
                        </div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive shrink-0">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove this relationship?</AlertDialogTitle>
                            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteRelationship.mutate({ id: characterId, relId: rel.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListRelationshipsQueryKey(characterId) }) })} className="bg-destructive text-destructive-foreground">Remove</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center border border-dashed rounded-lg text-muted-foreground">
              <p className="font-medium">No relationships yet</p>
              <p className="text-sm mt-1">Map this character's connections to other characters</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ImageCard({
  img,
  characterId,
  queryClient,
  updateImage,
  deleteImage,
  getListCharacterImagesQueryKey,
  badge,
  hasOfficial,
}: {
  img: any;
  characterId: number;
  queryClient: any;
  updateImage: any;
  deleteImage: any;
  getListCharacterImagesQueryKey: any;
  badge?: React.ReactNode;
  hasOfficial: boolean;
}) {
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListCharacterImagesQueryKey(characterId) });

  const [fullSizeOpen, setFullSizeOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleDownload = async () => {
    const filename = `${(img.label ?? "character-image").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase()}-${img.id}.png`;
    try {
      const res = await fetch(img.url);
      if (!res.ok) throw new Error("fetch failed");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(img.url, "_blank", "noopener");
    }
  };

  return (
    <div className="relative group rounded-lg overflow-hidden border border-border bg-card">
      <div className="aspect-square">
        <CharacterImage
          src={img.url}
          alt={img.label ?? "Reference"}
          className="w-full h-full"
          iconSize="md"
        />
      </div>
      {/* Role badge */}
      {badge && (
        <div className="absolute top-1.5 left-1.5">{badge}</div>
      )}
      {/* Action menu — always visible, works on tap (mobile) and click (desktop) */}
      <div className="absolute top-1.5 right-1.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 backdrop-blur-sm"
              aria-label="Image actions"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onSelect={() => setFullSizeOpen(true)}>
              <Maximize2 className="h-4 w-4" /> View Full Size
            </DropdownMenuItem>
            {img.role !== "official" && (
              <DropdownMenuItem
                onSelect={() => updateImage.mutate({ id: characterId, imageId: img.id, data: { role: "official" } }, { onSuccess: invalidate })}
              >
                <Shield className="h-4 w-4" /> Set as Official
              </DropdownMenuItem>
            )}
            {hasOfficial && img.role !== "official" && img.role !== "variation" && (
              <DropdownMenuItem
                onSelect={() => updateImage.mutate({ id: characterId, imageId: img.id, data: { role: "variation" } }, { onSuccess: invalidate })}
              >
                <Sparkles className="h-4 w-4" /> Mark Variation
              </DropdownMenuItem>
            )}
            {img.role === "variation" && (
              <DropdownMenuItem
                onSelect={() => updateImage.mutate({ id: characterId, imageId: img.id, data: { role: "reference" } }, { onSuccess: invalidate })}
              >
                <Sparkles className="h-4 w-4" /> Unmark Variation
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => { void handleDownload(); }}>
              <Download className="h-4 w-4" /> Download
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* View Full Size dialog */}
      <Dialog open={fullSizeOpen} onOpenChange={setFullSizeOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{img.label ?? "Reference image"}</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center">
            <img
              src={img.url}
              alt={img.label ?? "Reference"}
              className="max-h-[75vh] w-auto rounded-lg object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this image?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteImage.mutate({ id: characterId, imageId: img.id }, { onSuccess: invalidate })}
              className="bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {img.label && (
        <div className="px-2 py-1 border-t border-border/60">
          <p className="text-xs text-muted-foreground truncate">{img.label}</p>
        </div>
      )}
    </div>
  );
}

function TimelineEventCard({
  event,
  characterId,
  queryClient,
  deleteEvent,
  getListEventsQueryKey,
}: {
  event: any;
  characterId: number;
  queryClient: any;
  deleteEvent: any;
  getListEventsQueryKey: any;
}) {
  return (
    <Card>
      <CardContent className="py-3 px-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm">{event.title}</span>
              {event.eventDate && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />{event.eventDate}
                </span>
              )}
            </div>
            {event.description && <p className="text-sm text-muted-foreground mt-1">{event.description}</p>}
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive shrink-0">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this event?</AlertDialogTitle>
                <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteEvent.mutate({ id: characterId, eventId: event.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListEventsQueryKey(characterId) }) })}
                  className="bg-destructive text-destructive-foreground"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}
