import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useCreateCharacter, useGetCharacter, useUpdateCharacter, getListCharactersQueryKey, getGetCharacterStatsQueryKey, getGetCharacterQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Link } from "wouter";

interface Props {
  characterId?: number;
}

export default function CharacterForm({ characterId }: Props) {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const isEdit = !!characterId;

  const { data: existing } = useGetCharacter(characterId ?? 0, {
    query: { enabled: isEdit, queryKey: getGetCharacterQueryKey(characterId ?? 0) },
  });

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    profileImageUrl: "",
    physicalAppearance: "",
    personalityTraits: "",
    backstory: "",
    voiceInfo: "",
    catchphrases: "",
  });

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name ?? "",
        age: existing.age ?? "",
        gender: existing.gender ?? "",
        profileImageUrl: existing.profileImageUrl ?? "",
        physicalAppearance: existing.physicalAppearance ?? "",
        personalityTraits: existing.personalityTraits ?? "",
        backstory: existing.backstory ?? "",
        voiceInfo: existing.voiceInfo ?? "",
        catchphrases: existing.catchphrases ?? "",
      });
    }
  }, [existing]);

  const createMutation = useCreateCharacter();
  const updateMutation = useUpdateCharacter();

  const isSaving = createMutation.isPending || updateMutation.isPending;

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;

    const payload = {
      name: form.name,
      age: form.age || undefined,
      gender: form.gender || undefined,
      profileImageUrl: form.profileImageUrl || undefined,
      physicalAppearance: form.physicalAppearance || undefined,
      personalityTraits: form.personalityTraits || undefined,
      backstory: form.backstory || undefined,
      voiceInfo: form.voiceInfo || undefined,
      catchphrases: form.catchphrases || undefined,
    };

    if (isEdit && characterId) {
      updateMutation.mutate(
        { data: payload, id: characterId },
        {
          onSuccess: (char) => {
            queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetCharacterQueryKey(characterId) });
            queryClient.invalidateQueries({ queryKey: getGetCharacterStatsQueryKey() });
            navigate(`/characters/${char.id}`);
          },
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
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Identity</CardTitle>
            <CardDescription>Core character information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Character Name <span className="text-destructive">*</span></Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="e.g. Marcus Steel"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  value={form.age}
                  onChange={(e) => handleChange("age", e.target.value)}
                  placeholder="e.g. 28"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Input
                  id="gender"
                  value={form.gender}
                  onChange={(e) => handleChange("gender", e.target.value)}
                  placeholder="e.g. Male"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="profileImageUrl">Profile Image URL</Label>
              <Input
                id="profileImageUrl"
                value={form.profileImageUrl}
                onChange={(e) => handleChange("profileImageUrl", e.target.value)}
                placeholder="https://..."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Appearance</CardTitle>
            <CardDescription>How the character looks</CardDescription>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Personality</CardTitle>
            <CardDescription>Who they are inside</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Voice & Phrases</CardTitle>
            <CardDescription>How they sound and speak</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3 pb-8">
          <Link href={isEdit && characterId ? `/characters/${characterId}` : "/"}>
            <Button variant="outline" type="button">Cancel</Button>
          </Link>
          <Button type="submit" disabled={isSaving || !form.name.trim()} className="gap-2">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isEdit ? "Save Changes" : "Create Character"}
          </Button>
        </div>
      </form>
    </div>
  );
}
