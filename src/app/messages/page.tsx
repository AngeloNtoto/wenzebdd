"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageList } from "@/components/features/message-list";
import { ChatWindow } from "@/components/features/chat-window";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { getUserConversations } from "@/lib/api/conversations";

export default function MessagesPage() {
  const [user, setUser] = useState<any>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function checkAuth() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUser(user);
      const convs = await getUserConversations(user.id);
      setConversations(convs);
      setLoading(false);

      // Auto-select first conversation on desktop
      if (convs.length > 0 && window.innerWidth >= 768) {
        setSelectedConversationId(convs[0].id);
      }
    }
    checkAuth();
  }, [router, supabase]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Chargement...
      </div>
    );
  }

  const selectedConversation = conversations.find(
    (c) => c.id === selectedConversationId
  );
  const otherUser = selectedConversation
    ? selectedConversation.participant1_id === user.id
      ? selectedConversation.participant2
      : selectedConversation.participant1
    : null;

  return (
    <div className="container max-w-6xl mx-auto p-0 md:p-4 h-[calc(100dvh-3.5rem)] md:h-[calc(100vh-5rem)]">
      <Card className="h-full overflow-hidden border-0 md:border shadow-none md:shadow-xl bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-none md:rounded-xl">
        <div className="grid md:grid-cols-[380px_1fr] h-full divide-x">
          {/* Conversation List */}
          <div
            className={`h-full ${
              selectedConversationId ? "hidden md:block" : "block"
            }`}>
            <MessageList
              userId={user.id}
              selectedConversationId={selectedConversationId || undefined}
              onSelectConversation={setSelectedConversationId}
            />
          </div>

          {/* Chat Window */}
          <div
            className={`h-full overflow-hidden ${
              !selectedConversationId
                ? "hidden md:flex md:items-center md:justify-center"
                : "flex"
            }`}>
            {selectedConversationId && otherUser ? (
              <ChatWindow
                conversationId={selectedConversationId}
                currentUserId={user.id}
                otherUser={otherUser}
                onBack={() => setSelectedConversationId(null)}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  {/* Icône assistant virtuel / robot stylisé */}
                  <svg
                    className="w-10 h-10 text-primary"
                    viewBox="0 0 64 64"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <circle
                      cx="32"
                      cy="32"
                      r="30"
                      fill="#F3F4F6"
                      stroke="#E5E7EB"
                      strokeWidth="2"
                    />
                    <rect
                      x="18"
                      y="24"
                      width="28"
                      height="20"
                      rx="10"
                      fill="#fff"
                      stroke="#CBD5E1"
                      strokeWidth="2"
                    />
                    <circle
                      cx="26"
                      cy="34"
                      r="3"
                      fill="#3B82F6"
                    />
                    <circle
                      cx="38"
                      cy="34"
                      r="3"
                      fill="#3B82F6"
                    />
                    <rect
                      x="28"
                      y="40"
                      width="8"
                      height="3"
                      rx="1.5"
                      fill="#A7F3D0"
                    />
                    <rect
                      x="24"
                      y="18"
                      width="16"
                      height="6"
                      rx="3"
                      fill="#3B82F6"
                    />
                  </svg>
                </div>
                <h3 className="font-semibold text-lg mb-1">Vos messages</h3>
                <p className="text-sm max-w-xs mx-auto">
                  Sélectionnez une conversation pour commencer à discuter avec
                  un vendeur ou un acheteur.
                </p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
