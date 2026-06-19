import { useListCharacters, useGetCharacterStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Search, Plus } from "lucide-react";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const { data: stats } = useGetCharacterStats();
  const { data: characters, isLoading } = useListCharacters({ search });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">AI Armory</h1>
          <p className="text-muted-foreground mt-2">Build, manage, and maintain consistent AI characters across music, video, voice, storytelling, and social media.</p>
        </div>
        <Link href="/characters/new">
          <Button className="font-bold">
            <Plus className="mr-2 h-4 w-4" /> New Character
          </Button>
        </Link>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Characters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Archived</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.archived}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search characters..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading characters...</div>
      ) : characters?.length === 0 ? (
        <div className="text-center py-12 border border-dashed rounded-lg">
          <h3 className="text-lg font-medium">No characters found</h3>
          <p className="text-muted-foreground mt-1">Get started by creating your first character.</p>
          <Link href="/characters/new">
            <Button className="mt-4" variant="outline">Create Character</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {characters?.map(char => (
            <Card key={char.id} className="overflow-hidden flex flex-col transition-all hover:border-primary/50">
              <div className="aspect-square relative bg-muted flex items-center justify-center">
                {char.profileImageUrl ? (
                  <img src={char.profileImageUrl} alt={char.name} className="object-cover w-full h-full" />
                ) : (
                  <div className="text-4xl font-bold text-muted-foreground/30">{char.name[0]}</div>
                )}
                <div className="absolute top-2 right-2">
                  <Badge variant={char.status === "active" ? "default" : "secondary"}>
                    {char.status}
                  </Badge>
                </div>
              </div>
              <CardHeader>
                <CardTitle className="text-xl">{char.name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {char.physicalAppearance || "No appearance defined."}
                </CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto">
                <Link href={`/characters/${char.id}`} className="w-full">
                  <Button variant="secondary" className="w-full">View Profile</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
