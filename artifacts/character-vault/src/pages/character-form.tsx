import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import {
  useCreateCharacter,
  useGetCharacter,
  useUpdateCharacter,
  useListCharacterTypes,
  useCreateCharacterType,
  useUpdateCharacterType,
  useDeleteCharacterType,
  useListTags,
  useDescribeImage,
  useListCharacterImages,
  getListCharacterImagesQueryKey,
  getListCharactersQueryKey,
  getGetCharacterStatsQueryKey,
  getGetCharacterQueryKey,
  getGetMasterPromptQueryKey,
  getListCharacterTypesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Save, Loader2, Upload, X, Plus, Tag, Settings, Pencil, Trash2, Check, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { useUpload } from "@/hooks/use-upload";
import { useToast } from "@/hooks/use-toast";

interface Props {
  characterId?: number;
}

/* ── Tags Input ─────────────────────────────────────────────────── */

function TagsInput({
  value,
  onChange,
  allTags,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  allTags: Array<{ id: number; name: string }>;
}) {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filtered = allTags
    .filter(
      (t) =>
        t.name.toLowerCase().includes(inputValue.toLowerCase()) &&
        !value.includes(t.name)
    )
    .slice(0, 8);

  const addTag = (tagName: string) => {
    const trimmed = tagName.trim();
    if (trimmed && !value.includes(trimmed)) onChange([...value, trimmed]);
    setInputValue("");
  };

  const removeTag = (tag: string) => onChange(value.filter((t) => t !== tag));

  const exactMatch = allTags.find(
    (t) => t.name.toLowerCase() === inputValue.trim().toLowerCase()
  );
  const showCreate = inputValue.trim() && !exactMatch;

  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1 pr-1 text-xs">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-0.5 rounded-sm hover:bg-destructive/20 p-0.5"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}
      <div className="relative">
        <Input
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(true);
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === ",") && inputValue.trim()) {
              e.preventDefault();
              addTag(inputValue);
            } else if (e.key === "Backspace" && !inputValue && value.length) {
              removeTag(value[value.length - 1]);
            } else if (e.key === "Escape") {
              setShowSuggestions(false);
            }
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          placeholder="Type to search or add tags…"
          className="text-sm"
        />
        {showSuggestions && (filtered.length > 0 || showCreate) && (
          <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-popover border border-border rounded-md shadow-lg overflow-hidden">
            {filtered.map((tag) => (
              <button
                key={tag.id}
                type="button"
                className="w-full px-3 py-2 text-sm text-left hover:bg-secondary flex items-center gap-2"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addTag(tag.name);
                }}
              >
                <Tag className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                {tag.name}
              </button>
            ))}
            {showCreate && (
              <button
                type="button"
                className="w-full px-3 py-2 text-sm text-left hover:bg-secondary flex items-center gap-2 text-primary border-t border-border"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addTag(inputValue);
                }}
              >
                <Plus className="h-3 w-3 flex-shrink-0" />
                Create "{inputValue.trim()}"
              </button>
            )}
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">Press Enter or comma to add a tag</p>
    </div>
  );
}

/* ── Manage Types Dialog ────────────────────────────────────────── */

function ManageTypesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const { data: types = [] } = useListCharacterTypes({
    query: { enabled: open, queryKey: getListCharacterTypesQueryKey() },
  });
  const createMutation = useCreateCharacterType();
  const updateMutation = useUpdateCharacterType();
  const deleteMutation = useDeleteCharacterType();

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListCharacterTypesQueryKey() });

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    createMutation.mutate(
      { data: { name } },
      { onSuccess: () => { setNewName(""); invalidate(); } }
    );
  };

  const handleUpdate = (id: number) => {
    const name = editingName.trim();
    if (!name) return;
    updateMutation.mutate(
      { id, data: { name } },
      { onSuccess: () => { setEditingId(null); invalidate(); } }
    );
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      { onSuccess: invalidate }
    );
  };

  const defaults = types.filter((t) => t.isDefault);
  const custom = types.filter((t) => !t.isDefault);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Character Types</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {defaults.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Default Types
              </p>
              <div className="flex flex-wrap gap-1.5">
                {defaults.map((t) => (
                  <Badge key={t.id} variant="outline" className="text-xs">
                    {t.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Custom Types
            </p>
            {custom.length === 0 && (
              <p className="text-sm text-muted-foreground">No custom types yet.</p>
            )}
            <div className="space-y-1">
              {custom.map((t) =>
                editingId === t.id ? (
                  <div key={t.id} className="flex items-center gap-2">
                    <Input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="h-8 text-sm flex-1"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleUpdate(t.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0"
                      onClick={() => handleUpdate(t.id)}
                      disabled={updateMutation.isPending}
                    >
                      <Check className="h-3.5 w-3.5 text-green-500" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0"
                      onClick={() => setEditingId(null)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <div key={t.id} className="flex items-center justify-between gap-2 py-1 px-2 rounded hover:bg-secondary/50 group">
                    <span className="text-sm">{t.name}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => {
                          setEditingId(t.id);
                          setEditingName(t.name);
                        }}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 hover:text-destructive"
                        onClick={() => handleDelete(t.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Add New Type
            </p>
            <div className="flex gap-2">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Trickster, Mascot, Rival…"
                className="text-sm h-9"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
                }}
              />
              <Button
                size="sm"
                onClick={handleCreate}
                disabled={!newName.trim() || createMutation.isPending}
                className="h-9"
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ── Character Form ─────────────────────────────────────────────── */

export default function CharacterForm({ characterId }: Props) {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const isEdit = !!characterId;
  const profileImageFileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { uploadFile, isUploading: imageUploading } = useUpload({
    onError: (err) =>
      toast({
        title: "Image upload failed",
        description: err.message || "Could not upload the image. Please try again.",
        variant: "destructive",
      }),
  });
  const describeImage = useDescribeImage();
  const [manageTypesOpen, setManageTypesOpen] = useState(false);

  const { data: existing } = useGetCharacter(characterId ?? 0, {
    query: { enabled: isEdit, queryKey: getGetCharacterQueryKey(characterId ?? 0) },
  });

  const { data: characterImages = [] } = useListCharacterImages(characterId ?? 0, {
    query: { enabled: isEdit, queryKey: getListCharacterImagesQueryKey(characterId ?? 0) },
  });

  const { data: characterTypes = [] } = useListCharacterTypes();
  const { data: allTags = [] } = useListTags();

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    typeId: null as number | null,
    tagNames: [] as string[],
    profileImageUrl: "",
    physicalAppearance: "",
    personalityTraits: "",
    backstory: "",
    voiceInfo: "",
    catchphrases: "",
    consistentFeatures: "",
    variableElements: "",
  });

  // Populate the form once when a character's data first loads. Keying on the
  // character id (rather than the query object) prevents background refetches —
  // e.g. React Query's refetch-on-window-focus that fires when the file picker
  // closes — from resetting in-progress edits like a freshly uploaded image.
  const initializedIdRef = useRef<number | null>(null);
  useEffect(() => {
    if (existing && initializedIdRef.current !== existing.id) {
      initializedIdRef.current = existing.id;
      setForm({
        name: existing.name ?? "",
        age: existing.age ?? "",
        gender: existing.gender ?? "",
        typeId: existing.typeId ?? null,
        tagNames: existing.tags?.map((t) => t.name) ?? [],
        profileImageUrl: existing.profileImageUrl ?? "",
        physicalAppearance: existing.physicalAppearance ?? "",
        personalityTraits: existing.personalityTraits ?? "",
        backstory: existing.backstory ?? "",
        voiceInfo: existing.voiceInfo ?? "",
        catchphrases: existing.catchphrases ?? "",
        consistentFeatures: existing.consistentFeatures ?? "",
        variableElements: existing.variableElements ?? "",
      });
    }
  }, [existing]);

  const createMutation = useCreateCharacter();
  const updateMutation = useUpdateCharacter();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  // Prefer the official image; otherwise the earliest-uploaded image; otherwise
  // the profile image URL on the form (e.g. when creating a new character).
  // A character has a single official image by design; if duplicates ever exist
  // we pick the newest one so selection stays deterministic.
  const officialImage = characterImages
    .filter((img) => img.role === "official")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const firstUploadedImage = [...characterImages].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  )[0];
  const describeImageUrl = (
    officialImage?.url ??
    firstUploadedImage?.url ??
    form.profileImageUrl
  ).trim();

  function handleDescribeFromImage() {
    const imageUrl = describeImageUrl;
    if (!imageUrl) return;
    describeImage.mutate(
      { data: { imageUrl } },
      {
        onSuccess: (res) => {
          handleChange("physicalAppearance", res.description);
          toast({
            title: "Description generated",
            description: "Review and edit the appearance below before saving.",
          });
        },
        onError: () => {
          toast({
            title: "Couldn't analyze image",
            description: "Please try a different image.",
            variant: "destructive",
          });
        },
      },
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a character name before saving.",
        variant: "destructive",
      });
      return;
    }
    // Don't save mid-upload — the form would still hold the previous image URL,
    // so the new photo would be silently dropped.
    if (imageUploading) {
      toast({
        title: "Image still uploading",
        description: "Please wait for the photo to finish uploading before saving.",
      });
      return;
    }

    const payload = {
      name: form.name.trim(),
      age: form.age || undefined,
      gender: form.gender || undefined,
      typeId: form.typeId ?? null,
      tagNames: form.tagNames,
      profileImageUrl: form.profileImageUrl || undefined,
      physicalAppearance: form.physicalAppearance || undefined,
      personalityTraits: form.personalityTraits || undefined,
      backstory: form.backstory || undefined,
      voiceInfo: form.voiceInfo || undefined,
      catchphrases: form.catchphrases || undefined,
      consistentFeatures: form.consistentFeatures || undefined,
      variableElements: form.variableElements || undefined,
    };

    if (isEdit && characterId) {
      updateMutation.mutate(
        { id: characterId, data: payload },
        {
          onSuccess: () => {
            toast({ title: "Changes saved", description: "Your character has been updated." });
            queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetCharacterQueryKey(characterId) });
            // The master prompt is generated server-side from the character's
            // fields, so it goes stale on every edit — invalidate it too.
            queryClient.invalidateQueries({ queryKey: getGetMasterPromptQueryKey(characterId) });
            queryClient.invalidateQueries({ queryKey: getGetCharacterStatsQueryKey() });
            navigate(`/characters/${characterId}`);
          },
          onError: (err) =>
            toast({
              title: "Couldn't save changes",
              description: err instanceof Error ? err.message : "Please try again.",
              variant: "destructive",
            }),
        }
      );
    } else {
      createMutation.mutate(
        { data: payload },
        {
          onSuccess: (char) => {
            queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetCharacterStatsQueryKey() });
            navigate(`/characters/${char.id}`);
          },
          onError: (err) =>
            toast({
              title: "Couldn't create character",
              description: err instanceof Error ? err.message : "Please try again.",
              variant: "destructive",
            }),
        }
      );
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href={isEdit && characterId ? `/characters/${characterId}` : "/"}>
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isEdit ? "Edit Character" : "New Character"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isEdit ? "Update your character's profile" : "Add a new character to the vault"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Accordion type="multiple" defaultValue={["basics", "appearance"]} className="space-y-4">
          <AccordionItem value="basics" className="rounded-lg border bg-card px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="text-left">
                <div className="text-base font-semibold">Basics</div>
                <div className="text-xs text-muted-foreground font-normal">Name, age, type & tags</div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Character Name <span className="text-destructive">*</span></Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. character name"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={120}
                    value={form.age}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || (Number(val) >= 0 && Number(val) <= 120)) {
                        handleChange("age", val);
                      }
                    }}
                    placeholder="e.g. 28"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={form.gender}
                    onValueChange={(val) => handleChange("gender", val)}
                  >
                    <SelectTrigger id="gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Non-Binary">Non-Binary</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                      <SelectItem value="Prefer Not to Say">Prefer Not to Say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Character Type</Label>
                  <button
                    type="button"
                    onClick={() => setManageTypesOpen(true)}
                    className="text-xs text-primary hover:underline flex items-center gap-1"
                  >
                    <Settings className="h-3 w-3" />
                    Manage custom types
                  </button>
                </div>
                <Select
                  value={form.typeId?.toString() ?? "__none__"}
                  onValueChange={(val) =>
                    setForm((prev) => ({ ...prev, typeId: val === "__none__" ? null : Number(val) }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    {characterTypes.map((t) => (
                      <SelectItem key={t.id} value={t.id.toString()}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tags</Label>
                <TagsInput
                  value={form.tagNames}
                  onChange={(tags) => setForm((prev) => ({ ...prev, tagNames: tags }))}
                  allTags={allTags}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="appearance" className="rounded-lg border bg-card px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="text-left">
                <div className="text-base font-semibold">Appearance</div>
                <div className="text-xs text-muted-foreground font-normal">Photo & how the character looks</div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-2">
                <Label>Profile Image</Label>
                <input
                  ref={profileImageFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    // Reset so selecting the same file again still fires onChange.
                    e.target.value = "";
                    if (!file) return;
                    const url = await uploadFile(file);
                    if (url) handleChange("profileImageUrl", url);
                  }}
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2 flex-1"
                    onClick={() => profileImageFileRef.current?.click()}
                    disabled={imageUploading}
                  >
                    {imageUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {imageUploading ? "Reading…" : "Upload Photo"}
                  </Button>
                  {form.profileImageUrl && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleChange("profileImageUrl", "")}
                      className="gap-1 text-muted-foreground"
                    >
                      <X className="h-4 w-4" />
                      Clear
                    </Button>
                  )}
                </div>
                {form.profileImageUrl && (
                  <div className="w-20 h-20 rounded-md overflow-hidden border border-border">
                    <img src={form.profileImageUrl} alt="Profile preview" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="relative flex items-center gap-2">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted-foreground">or paste URL</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <Input
                  id="profileImageUrl"
                  value={form.profileImageUrl.startsWith("/api/storage") ? "" : form.profileImageUrl}
                  onChange={(e) => handleChange("profileImageUrl", e.target.value)}
                  placeholder="https://..."
                  disabled={form.profileImageUrl.startsWith("/api/storage")}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={handleDescribeFromImage}
                  disabled={!describeImageUrl || describeImage.isPending}
                  title={describeImageUrl ? "Analyze the photo and fill in observable appearance traits" : "Add a photo first"}
                >
                  {describeImage.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {describeImage.isPending ? "Analyzing…" : "Describe from Photo"}
                </Button>
                <p className="text-xs text-muted-foreground">
                  {describeImageUrl
                    ? `Analyzes the ${officialImage ? "official image" : "photo"} and fills in observable appearance traits only — edit freely before saving.`
                    : "Add a photo above to auto-generate an objective description from it."}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="physicalAppearance">Physical Appearance</Label>
                <Textarea
                  id="physicalAppearance"
                  value={form.physicalAppearance}
                  onChange={(e) => handleChange("physicalAppearance", e.target.value)}
                  placeholder="Describe their look — height, build, hair, clothing style, distinctive features..."
                  rows={4}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="visual-dna" className="rounded-lg border bg-card px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="text-left">
                <div className="text-base font-semibold">Advanced Visual (Visual DNA)</div>
                <div className="text-xs text-muted-foreground font-normal">Lock the look for consistent image generation</div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="consistentFeatures">
                  Visual DNA{" "}
                  <span className="text-xs text-muted-foreground font-normal">(locked — never changes between images)</span>
                </Label>
                <p className="text-xs text-muted-foreground">
                  The physical features <em>and</em> artistic style that must stay identical in every generated image. This is automatically included in all image-generation prompts.
                </p>
                <Textarea
                  id="consistentFeatures"
                  value={form.consistentFeatures}
                  onChange={(e) => handleChange("consistentFeatures", e.target.value)}
                  placeholder="e.g. Facial features, hair, beard, eye color, skin tone — plus art style (photorealistic, cinematic lighting, color grade). Kept identical across every image."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="variableElements">
                  Variable Styling{" "}
                  <span className="text-xs text-muted-foreground font-normal">(changes per episode/context)</span>
                </Label>
                <Textarea
                  id="variableElements"
                  value={form.variableElements}
                  onChange={(e) => handleChange("variableElements", e.target.value)}
                  placeholder="e.g. Clothing changes to complement the guest and episode theme"
                  rows={2}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="personality" className="rounded-lg border bg-card px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="text-left">
                <div className="text-base font-semibold">Personality & Story</div>
                <div className="text-xs text-muted-foreground font-normal">Who they are inside</div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="personalityTraits">Personality Traits</Label>
                <Textarea
                  id="personalityTraits"
                  value={form.personalityTraits}
                  onChange={(e) => handleChange("personalityTraits", e.target.value)}
                  placeholder="e.g. Confident, loyal, has a dark sense of humor, never backs down from a challenge..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="backstory">Backstory</Label>
                <Textarea
                  id="backstory"
                  value={form.backstory}
                  onChange={(e) => handleChange("backstory", e.target.value)}
                  placeholder="Their history, origin, what shaped them..."
                  rows={5}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="voice" className="rounded-lg border bg-card px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="text-left">
                <div className="text-base font-semibold">Voice & Phrases</div>
                <div className="text-xs text-muted-foreground font-normal">How they sound and speak</div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="voiceInfo">Voice Information</Label>
                <Textarea
                  id="voiceInfo"
                  value={form.voiceInfo}
                  onChange={(e) => handleChange("voiceInfo", e.target.value)}
                  placeholder="Voice type, accent, speaking style, ElevenLabs voice ID..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="catchphrases">Catchphrases</Label>
                <Textarea
                  id="catchphrases"
                  value={form.catchphrases}
                  onChange={(e) => handleChange("catchphrases", e.target.value)}
                  placeholder="Signature lines they repeat, how they greet people, their verbal tics..."
                  rows={3}
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="flex justify-end gap-3 pb-8">
          <Link href={isEdit && characterId ? `/characters/${characterId}` : "/"}>
            <Button variant="outline" type="button">Cancel</Button>
          </Link>
          <Button type="submit" disabled={isSaving || imageUploading} className="gap-2">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {imageUploading ? "Uploading photo…" : isEdit ? "Save Changes" : "Create Character"}
          </Button>
        </div>
      </form>

      <ManageTypesDialog open={manageTypesOpen} onOpenChange={setManageTypesOpen} />
    </div>
  );
}
