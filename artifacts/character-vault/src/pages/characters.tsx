import {
  useListCharacters,
  useToggleFavoriteCharacter,
  getListCharactersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Search, Plus, Hammer, User, Crown, Users, Star } from "lucide-react";
import { CharacterImage } from "@/components/character-image";

export default function Characters() {
  const [search, setSearch] = useState("");
  const { data: characters, isLoading } = useListCharacters({ search });
  const queryClient = useQueryClient();
  const favoriteMutation = useToggleFavoriteCharacter();

  function handleFavorite(e: React.MouseEvent, id: number) {
    e.preventDefault();
    e.stopPropagation();
    favoriteMutation.mutate(
      { id },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() }) }
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Characters</h1>
            <p className="text-sm text-muted-foreground mt-1">Your full roster of AI characters.</p>
          </div>
        </div>
        <Button asChild size="sm">
          <Link href="/characters/new">
            <Hammer className="h-3.5 w-3.5 mr-1.5" />
            Forge Character
          </Link>
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Search characters..."
          className="pl-8 h-9 text-sm bg-secondary border-0 focus-visible:ring-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Roster */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Card key={n} className="animate-pulse">
              <CardContent className="p-4 flex gap-3">
                <div className="w-14 h-14 rounded-lg bg-secondary shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 bg-secondary rounded w-2/3" />
                  <div className="h-2.5 bg-secondary rounded w-1/2" />
                  <div className="h-2.5 bg-secondary rounded w-4/5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : characters?.length === 0 ? (
        <div className="text-center py-14 border border-dashed rounded-xl border-border/60">
          <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mx-auto mb-3">
            <User className="h-5 w-5 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-sm">No characters found</h3>
          <p className="text-muted-foreground text-sm mt-1">
            {search ? "Try a different search term." : "Create your first character to get started."}
          </p>
          {!search && (
            <Button asChild className="mt-4" size="sm">
              <Link href="/characters/new">
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Create Character
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {characters?.map((char) => (
            <Link key={char.id} href={`/characters/${char.id}`}>
              <Card className="hover:border-primary/40 hover:bg-card/80 transition-all cursor-pointer group">
                <CardContent className="p-4 flex gap-3 items-start">
                  {/* Avatar */}
                  <CharacterImage
                    src={char.profileImageUrl}
                    alt={char.name}
                    fallback={char.name}
                    className="w-14 h-14 rounded-lg shrink-0"
                    iconSize="md"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <p className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors truncate">{char.name}</p>
                        {char.isFounder && (
                          <Badge className="text-[10px] px-1.5 py-0 h-4 shrink-0 gap-1 bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/15">
                            <Crown className="h-2.5 w-2.5" />
                            Founder
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => handleFavorite(e, char.id)}
                          aria-label={char.isFavorite ? "Unpin character" : "Pin character"}
                          aria-pressed={char.isFavorite}
                          className="p-1 -m-1 rounded hover:bg-secondary transition-colors"
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${char.isFavorite ? "fill-amber-400 text-amber-400" : "text-muted-foreground/60"}`}
                          />
                        </button>
                        <Badge
                          variant={char.status === "active" ? "default" : "secondary"}
                          className="text-[10px] px-1.5 py-0 h-4"
                        >
                          {char.status}
                        </Badge>
                      </div>
                    </div>
                    {(char.age || char.gender) && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {[char.age ? `Age ${char.age}` : null, char.gender].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                      {char.physicalAppearance || "No appearance defined yet."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
