import { MessageCircle, User, Bot, Sparkles } from "lucide-react";
import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatMessageProps {
  role: "user" | "assistant" | "lawyer";
  content: string;
  timestamp: string;
}

export default function ChatMessage({ role, content, timestamp }: ChatMessageProps) {
  const isUser = role === "user";
  const isLawyer = role === "lawyer";
  
  return (
    <div className={`flex items-start space-x-3 ${isUser ? "justify-end" : ""}`}>
      {!isUser && !isLawyer && (
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center shadow-lg">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}
      
      {isLawyer && (
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
          <MessageCircle className="w-5 h-5 text-white" />
        </div>
      )}
      
      <div className={`${
        isUser 
          ? "bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-lg" 
          : isLawyer
          ? "bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg"
          : "bg-white text-gray-800 shadow-lg border border-gray-100"
        } p-4 rounded-2xl max-w-2xl relative`}
      >
        <div className="prose prose-sm max-w-none dark:prose-invert">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
        
        <div className="text-xs mt-2 opacity-70">{timestamp}</div>
        
        {!isUser && (
          <div className="absolute -bottom-1 left-4 w-2 h-2 bg-white transform rotate-45 border-l border-b border-gray-100"></div>
        )}
      </div>
      
      {isUser && (
        <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center shadow-lg">
          <User className="w-5 h-5 text-white" />
        </div>
      )}
    </div>
  );
}
