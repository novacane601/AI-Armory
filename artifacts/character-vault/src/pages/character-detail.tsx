import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import {
  useGetCharacter,
  useGetMasterPrompt,
  useDeleteCharacter,
  useDuplicateCharacter,
  useToggleArchiveCharacter,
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
  useDeleteCharacterImage,
  getGetCharacterQueryKey,
  getGetMasterPromptQueryKey,
  getListPromptsQueryKey,
  getListEventsQueryKey,
  getListRelationshipsQueryKey,
  getListCharacterImagesQueryKey,
  getListCharactersQueryKey,
  getGetCharacterStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Trash2,
  Plus,
  Check,
  Image,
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
} from "lucide-react";

const PROMPT_TYPES = [
  { value: "image_generator", label: "Image AI", icon: Image },
  { value: "suno_music", label: "Suno Music", icon: Music },
  { value: "video_kling", label: "Kling Video", icon: Video },
  { value: "chatgpt_conversation", label: "ChatGPT", icon: MessageSquare },
  { value: "custom", label: "Custom", icon: Zap },
] as const;

const EVENT_TYPES = [
  { value: "album", label: "Album", icon: Disc },
  { value: "song", label: "Song", icon: Music },
  { value: "video", label: "Video", icon: Film },
  { value: "story", label: "Story", icon: BookOpen },
  { value: "milestone", label: "Milestone", icon: Star },
  { value: "other", label: "Other", icon: MoreHorizontal },
] as const;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function handleCopy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  return (
    <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2 shrink-0">
      {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

function PromptTypeIcon({ type }: { type: string }) {
  const found = PROMPT_TYPES.find((t) => t.value === type);
  if (!found) return <Zap className="h-4 w-4" />;
  const Icon = found.icon;
  return <Icon className="h-4 w-4" />;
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
  const deleteImage = useDeleteCharacterImage();

  const [newPromptOpen, setNewPromptOpen] = useState(false);
  const [newPromptType, setNewPromptType] = useState<string>("image_generator");
  const [newPromptTitle, setNewPromptTitle] = useState("");
  const [newPromptContent, setNewPromptContent] = useState("");

  const [newEventOpen, setNewEventOpen] = useState(false);
  const [newEventType, setNewEventType] = useState<string>("song");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventDate, setNewEventDate] = useState("");

  const [newRelOpen, setNewRelOpen] = useState(false);
  const [newRelName, setNewRelName] = useState("");
  const [newRelType, setNewRelType] = useState("");
  const [newRelDesc, setNewRelDesc] = useState("");

  const [newImageOpen, setNewImageOpen] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageLabel, setNewImageLabel] = useState("");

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
          setNewPromptType("image_generator");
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

  function handleAddImage() {
    if (!newImageUrl.trim()) return;
    addImage.mutate(
      { data: { url: newImageUrl, label: newImageLabel || undefined }, id: characterId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListCharacterImagesQueryKey(characterId) });
          setNewImageOpen(false);
          setNewImageUrl("");
          setNewImageLabel("");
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-2 mt-1">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{character.name}</h1>
            <Badge variant={character.status === "active" ? "default" : "secondary"} className="text-xs">
              {character.status}
            </Badge>
          </div>
          {character.age && character.gender && (
            <p className="text-muted-foreground text-sm mt-1">{character.age} &middot; {character.gender}</p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link href={`/characters/${characterId}/edit`}>
            <Button variant="outline" size="sm" className="gap-2">
              <Edit className="h-4 w-4" />
              Edit
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={handleDuplicate} className="gap-2">
            <Copy className="h-4 w-4" />
            Duplicate
          </Button>
          <Button variant="outline" size="sm" onClick={handleArchive} className="gap-2">
            <Archive className="h-4 w-4" />
            {character.status === "active" ? "Archive" : "Unarchive"}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="gap-2">
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {character.name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete this character and all associated prompts, timeline events, and relationships. This cannot be undone.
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
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="prompts">
            Prompts {prompts && prompts.length > 0 && <span className="ml-1.5 text-xs bg-primary/20 text-primary rounded-full px-1.5">{prompts.length}</span>}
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
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Physical Appearance</CardTitle></CardHeader>
                  <CardContent><p className="text-sm leading-relaxed">{character.physicalAppearance}</p></CardContent>
                </Card>
              )}
              {character.personalityTraits && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Personality Traits</CardTitle></CardHeader>
                  <CardContent><p className="text-sm leading-relaxed">{character.personalityTraits}</p></CardContent>
                </Card>
              )}
              {character.backstory && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Backstory</CardTitle></CardHeader>
                  <CardContent><p className="text-sm leading-relaxed whitespace-pre-wrap">{character.backstory}</p></CardContent>
                </Card>
              )}
              {character.voiceInfo && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Voice</CardTitle></CardHeader>
                  <CardContent><p className="text-sm leading-relaxed">{character.voiceInfo}</p></CardContent>
                </Card>
              )}
              {character.catchphrases && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Catchphrases</CardTitle></CardHeader>
                  <CardContent><p className="text-sm leading-relaxed whitespace-pre-wrap">{character.catchphrases}</p></CardContent>
                </Card>
              )}
              {!character.physicalAppearance && !character.personalityTraits && !character.backstory && (
                <div className="py-12 text-center border border-dashed rounded-lg text-muted-foreground">
                  <p>No profile details yet.</p>
                  <Link href={`/characters/${characterId}/edit`}><Button variant="outline" size="sm" className="mt-3">Add Details</Button></Link>
                </div>
              )}
            </div>

            {/* Profile Image & Reference Images */}
            <div className="space-y-4">
              {character.profileImageUrl && (
                <Card className="overflow-hidden">
                  <div className="aspect-square">
                    <img src={character.profileImageUrl} alt={character.name} className="w-full h-full object-cover" />
                  </div>
                </Card>
              )}

              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Reference Images</CardTitle>
                    <Dialog open={newImageOpen} onOpenChange={setNewImageOpen}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><Plus className="h-4 w-4" /></Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Add Reference Image</DialogTitle></DialogHeader>
                        <div className="space-y-4 pt-2">
                          <div className="space-y-2">
                            <Label>Image URL</Label>
                            <Input value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} placeholder="https://..." />
                          </div>
                          <div className="space-y-2">
                            <Label>Label (optional)</Label>
                            <Input value={newImageLabel} onChange={(e) => setNewImageLabel(e.target.value)} placeholder="e.g. Outfit reference" />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setNewImageOpen(false)}>Cancel</Button>
                            <Button onClick={handleAddImage} disabled={!newImageUrl.trim()}>Add Image</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {images && images.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {images.map((img) => (
                        <div key={img.id} className="relative group">
                          <div className="aspect-square rounded-md overflow-hidden bg-muted">
                            <img src={img.url} alt={img.label ?? "Reference"} className="w-full h-full object-cover" />
                          </div>
                          {img.label && <p className="text-xs text-muted-foreground mt-1 truncate">{img.label}</p>}
                          <button
                            onClick={() => deleteImage.mutate({ id: characterId, imageId: img.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCharacterImagesQueryKey(characterId) }) })}
                            className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No reference images yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Prompts Tab */}
        <TabsContent value="prompts" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">Ready-to-copy prompts for AI tools</p>
            <Dialog open={newPromptOpen} onOpenChange={setNewPromptOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2"><Plus className="h-4 w-4" />Add Prompt</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader><DialogTitle>New AI Prompt</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label>Prompt Type</Label>
                    <Select value={newPromptType} onValueChange={setNewPromptType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PROMPT_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Title (optional)</Label>
                    <Input value={newPromptTitle} onChange={(e) => setNewPromptTitle(e.target.value)} placeholder="e.g. Action scene prompt" />
                  </div>
                  <div className="space-y-2">
                    <Label>Prompt Content</Label>
                    <Textarea value={newPromptContent} onChange={(e) => setNewPromptContent(e.target.value)} placeholder="Enter the full prompt text..." rows={6} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setNewPromptOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddPrompt} disabled={!newPromptContent.trim()}>Save Prompt</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {PROMPT_TYPES.map((pt) => {
            const typePrompts = (prompts ?? []).filter((p) => p.type === pt.value);
            if (typePrompts.length === 0) return null;
            return (
              <div key={pt.value} className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  <pt.icon className="h-3.5 w-3.5" />
                  {pt.label}
                </div>
                {typePrompts.map((prompt) => (
                  <Card key={prompt.id}>
                    <CardContent className="pt-4 pb-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          {prompt.title && <p className="text-sm font-semibold mb-1">{prompt.title}</p>}
                          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{prompt.content}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <CopyButton text={prompt.content} />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete this prompt?</AlertDialogTitle>
                                <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deletePrompt.mutate({ id: characterId, promptId: prompt.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListPromptsQueryKey(characterId) }) })} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            );
          })}

          {(!prompts || prompts.length === 0) && (
            <div className="py-16 text-center border border-dashed rounded-lg text-muted-foreground">
              <p className="font-medium">No prompts yet</p>
              <p className="text-sm mt-1">Add prompts for image generators, Suno, Kling, or ChatGPT</p>
            </div>
          )}
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">Albums, songs, videos, and story events</p>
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

          {events && events.length > 0 ? (
            <div className="relative space-y-3">
              <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
              {events.map((event) => (
                <div key={event.id} className="relative flex gap-4 pl-10">
                  <div className="absolute left-2 top-3 w-4 h-4 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  </div>
                  <Card className="flex-1">
                    <CardContent className="py-3 px-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <EventTypeIcon type={event.type} />
                            <span className="font-medium text-sm">{event.title}</span>
                            <Badge variant="outline" className="text-xs">{event.type}</Badge>
                            {event.eventDate && <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" />{event.eventDate}</span>}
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
                              <AlertDialogAction onClick={() => deleteEvent.mutate({ id: characterId, eventId: event.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListEventsQueryKey(characterId) }) })} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center border border-dashed rounded-lg text-muted-foreground">
              <p className="font-medium">No events yet</p>
              <p className="text-sm mt-1">Track albums, songs, videos, and story milestones</p>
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
