import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { useLocation } from 'wouter';
import ChatMessage from '@/components/chat-message';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

type Message = {
  id: number | string;
  conversationId: number;
  role: 'user' | 'lawyer';
  content: string;
  createdAt: string;
};

type Conversation = {
  id: number;
  title: string | null;
  userId: string;
  lawyerId: string | null;
  type: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  complaintNumber: string;
};

export default function UserLawyerChat() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch lawyer-user conversations for this user
  const { data: conversations } = useQuery<Conversation[]>({
    queryKey: ['user-lawyer-conversations', user?.id],
    queryFn: async () => {
      const userId = sessionStorage.getItem('userId');
      const headers: any = {};
      if (userId) headers['Authorization'] = `Bearer ${userId}`;
      // Changed back to /api/chat/conversations to get user's conversations
      const res = await fetch('/api/chat/conversations', { headers });
      if (!res.ok) throw new Error('Failed to load');
      const allConversations = await res.json();
      // Filter conversations to show only:
      // 1. Unresolved conversations
      // 2. Conversations with assigned lawyers
      // 3. Conversations that belong to the current user
      // 4. Conversations that have complaint numbers
      return allConversations.filter((conv: Conversation) => 
        conv.status !== 'resolved' && 
        conv.lawyerId !== null &&
        conv.complaintNumber &&
        conv.userId === userId
      );
    },
    enabled: !!user,
  });

  // Load messages for selected conversation
  const { data: fetchedMessages, refetch } = useQuery<Message[]>({
    queryKey: ['user-lawyer-messages', user?.id, selectedConversation],
    queryFn: async () => {
      if (!selectedConversation) return [] as any;
      const userId = sessionStorage.getItem('userId');
      const headers: any = {};
      if (userId) headers['Authorization'] = `Bearer ${userId}`;
      const res = await fetch(`/api/chat/conversations/${selectedConversation}/messages`, { headers });
      if (!res.ok) throw new Error('Failed to load messages');
      return res.json();
    },
    enabled: !!selectedConversation,
  });

  useEffect(() => {
    if (fetchedMessages) setMessages(fetchedMessages);
  }, [fetchedMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!selectedConversation) throw new Error('No conversation');
      // Ensure user is sending to a conversation they own
      if (!conversations || !conversations.some(c => c.id === selectedConversation)) {
        throw new Error('Invalid conversation');
      }
      const userId = sessionStorage.getItem('userId');
      const headers: any = { 'Content-Type': 'application/json' };
      if (userId) headers['Authorization'] = `Bearer ${userId}`;
      const res = await fetch(`/api/chat/conversations/${selectedConversation}/messages`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ content, role: 'user' }),
      });
      if (!res.ok) throw new Error('Failed to send');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-lawyer-messages', selectedConversation] });
      refetch();
      setMessage('');
    },
  });

  // Auto-select most recent conversation
  useEffect(() => {
    if (!selectedConversation && Array.isArray(conversations) && conversations.length > 0) {
      setSelectedConversation(conversations[0].id);
    }
  }, [conversations]);

  // Clear local messages when switching conversations to prevent mix-up
  useEffect(() => {
    setMessages([]);
  }, [selectedConversation]);

  // If selected conversation isn't part of this user's list, redirect to first
  useEffect(() => {
    if (!conversations || conversations.length === 0) return;
    const isValid = conversations.some(c => c.id === selectedConversation);
    if (!isValid) {
      setSelectedConversation(conversations[0].id);
    }
  }, [conversations, selectedConversation]);

  return (
    <div className="mobile-container">
      <div className="h-screen flex flex-col bg-gradient-to-b from-slate-900 via-blue-900/20 to-slate-900">
        {/* Header */}
        <header className="bg-white px-4 py-3 border-b border-gray-200 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/home')}>
            <ArrowLeft className="w-5 h-5 mr-2" /> Back
          </Button>
          <h1 className="text-base font-semibold">Lawyer Chat</h1>
          <div className="w-10" />
        </header>

        {/* Conversation selector - allow switching between multiple active cases */}
        <div className="px-4 py-2 bg-white/5 border-b border-white/10">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:items-center">
            <div>
              <Label className="text-xs text-gray-300">Select Case Conversation</Label>
              <Select
                value={selectedConversation ? String(selectedConversation) : ''}
                onValueChange={(value) => setSelectedConversation(Number(value))}
              >
                <SelectTrigger className="mt-1 bg-white/10 text-white border-white/20">
                  <SelectValue placeholder={conversations && conversations.length > 0 ? 'Select a case number' : 'No cases available'} />
                </SelectTrigger>
                <SelectContent>
                  {conversations?.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.complaintNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto p-4 space-y-4">
          {selectedConversation ? (
            messages.map((m) => (
              <ChatMessage key={m.id} role={m.role === 'lawyer' ? 'assistant' : 'user'} content={m.content} timestamp={m.createdAt} />
            ))
          ) : (
            <div className="text-center text-gray-300 mt-10">
              <MessageCircle className="w-8 h-8 mx-auto mb-2" />
              Select a case to start chatting
            </div>
          )}
          <div ref={messagesEndRef} />
        </main>

        {/* Input */}
        <div className="p-4 bg-white border-t">
          <div className="flex space-x-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              disabled={!selectedConversation}
            />
            <Button 
              onClick={() => sendMessageMutation.mutate(message)} 
              disabled={!message.trim() || !selectedConversation}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}


