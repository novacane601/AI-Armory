import { Layout } from "@/components/layout";
import { 
  useListCoachMessages, 
  useSendCoachMessage, 
  useClearCoachMessages,
  getListCoachMessagesQueryKey
} from "@workspace/api-client-react";
import { Send, Trash2, Bot, User, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function Coach() {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: messages, isLoading } = useListCoachMessages({
    query: { queryKey: getListCoachMessagesQueryKey() }
  });

  const sendMessage = useSendCoachMessage();
  const clearMessages = useClearCoachMessages();

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sendMessage.isPending]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMessage.isPending) return;

    const messageContent = input.trim();
    setInput("");

    // Optimistically update UI could be done here, but simple invalidate is safer for now
    sendMessage.mutate({ data: { message: messageContent } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCoachMessagesQueryKey() });
      }
    });
  };

  const handleClear = () => {
    if(!confirm("Clear this conversation?")) return;
    clearMessages.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCoachMessagesQueryKey() });
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100dvh-80px)] bg-background">
        
        <header className="p-4 pt-10 bg-white border-b border-border flex justify-between items-center z-10 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="bg-primary/20 p-2 rounded-full text-primary">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-serif text-foreground font-semibold">Coach Ant</h1>
              <p className="text-xs text-primary font-medium">Always here to talk</p>
            </div>
          </div>
          {messages && messages.length > 0 && (
            <Button variant="ghost" size="icon" onClick={handleClear} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="w-5 h-5" />
            </Button>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-3/4 rounded-2xl rounded-tl-sm bg-primary/10" />
              <Skeleton className="h-12 w-2/3 rounded-2xl rounded-tr-sm self-end ml-auto" />
            </div>
          ) : messages?.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 pb-12">
              <div className="bg-primary/10 w-24 h-24 rounded-full flex items-center justify-center text-primary">
                <Bot className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-serif text-foreground">Hi there.</h2>
              <p className="text-muted-foreground max-w-[280px]">
                I'm Coach Ant. I'm here to help you navigate reentry, answer questions, or just listen.
              </p>
            </div>
          ) : (
            <div className="space-y-6 pb-4">
              {messages?.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div className={`flex max-w-[85%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                      
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-auto mb-1 ${isUser ? "ml-2 bg-secondary text-secondary-foreground" : "mr-2 bg-primary/20 text-primary"}`}>
                        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </div>
                      
                      <div className={`p-4 rounded-2xl shadow-sm ${
                        isUser 
                          ? "bg-foreground text-background rounded-br-sm" 
                          : "bg-white border border-border/50 text-foreground rounded-bl-sm"
                      }`}>
                        <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      </div>

                    </div>
                  </div>
                );
              })}
              
              {sendMessage.isPending && (
                <div className="flex justify-start">
                  <div className="flex max-w-[85%] flex-row">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-auto mb-1 mr-2 bg-primary/20 text-primary">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-border/50 rounded-bl-sm flex items-center">
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-border pb-safe">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input
              placeholder="Message Coach Ant..."
              value={input}
              onChange={e => setInput(e.target.value)}
              className="flex-1 rounded-2xl bg-background border-none shadow-sm h-12 px-4"
              disabled={sendMessage.isPending}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!input.trim() || sendMessage.isPending}
              className="rounded-2xl h-12 w-12 bg-primary hover:bg-primary/90 shadow-sm"
            >
              <Send className="w-5 h-5 text-white" />
            </Button>
          </form>
        </div>

      </div>
    </Layout>
  );
}
