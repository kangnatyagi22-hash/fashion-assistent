import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Send, Sparkles, User, Bot, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { getFashionAdvice, generateOutfitSuggestions } from './services/geminiService';
import { cn } from './lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm VogueAI, your personal fashion stylist. How can I help you look your best today? You can ask for advice, upload a photo of your outfit for feedback, or tell me about an event you're attending!",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      image: selectedImage || undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);
    scrollToBottom();

    try {
      const response = await getFashionAdvice(
        input || "What do you think of this outfit?",
        userMessage.image
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setTimeout(scrollToBottom, 100);
    }
  };

  const quickActions = [
    "Style a date night outfit",
    "What's trending for Spring?",
    "Business casual for a tech interview",
    "How to style a trench coat",
  ];

  const [inspiration, setInspiration] = useState<any[]>([]);
  const [isInspirationLoading, setIsInspirationLoading] = useState(false);

  const handleGetInspiration = async (occasion: string) => {
    setIsInspirationLoading(true);
    try {
      const outfits = await generateOutfitSuggestions(occasion);
      setInspiration(outfits);
    } catch (error) {
      console.error(error);
    } finally {
      setIsInspirationLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans selection:bg-black selection:text-white">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-black/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
            <Sparkles className="text-white w-4 h-4" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">VogueAI</h1>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium uppercase tracking-widest text-black/60">
          <button onClick={() => setInspiration([])} className="hover:text-black transition-colors">Stylist</button>
          <button onClick={() => handleGetInspiration('Spring 2024 Trends')} className="hover:text-black transition-colors">Trends</button>
          <a href="#" className="hover:text-black transition-colors">Closet</a>
        </nav>
        <button className="p-2 hover:bg-black/5 rounded-full transition-colors">
          <User className="w-5 h-5" />
        </button>
      </header>

      <main className="pt-24 pb-32 max-w-4xl mx-auto px-6">
        {inspiration.length > 0 ? (
          <div className="space-y-12">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-4xl font-serif italic mb-2">Style Inspiration</h2>
                <p className="text-black/60">Curated looks for your next occasion.</p>
              </div>
              <button 
                onClick={() => setInspiration([])}
                className="text-sm font-medium uppercase tracking-widest border-b border-black pb-1"
              >
                Back to Chat
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {inspiration.map((outfit, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group"
                >
                  <div className="aspect-[3/4] bg-black/5 rounded-2xl mb-4 overflow-hidden relative">
                    <img 
                      src={`https://picsum.photos/seed/${outfit.name}/600/800`} 
                      alt={outfit.name}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                      <button className="w-full bg-white text-black py-3 rounded-full text-sm font-medium uppercase tracking-widest">
                        View Details
                      </button>
                    </div>
                  </div>
                  <h3 className="text-xl font-serif italic mb-1">{outfit.name}</h3>
                  <p className="text-sm text-black/60 mb-4 line-clamp-2">{outfit.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {outfit.items.slice(0, 3).map((item: string, j: number) => (
                      <span key={j} className="text-[10px] uppercase tracking-wider bg-black/5 px-2 py-1 rounded">
                        {item}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="space-y-12 mb-12">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-6",
                    message.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                    message.role === 'assistant' ? "bg-black text-white" : "bg-black/5 text-black"
                  )}>
                    {message.role === 'assistant' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                  </div>
                  <div className={cn(
                    "flex flex-col gap-3 max-w-[80%]",
                    message.role === 'user' ? "items-end" : "items-start"
                  )}>
                    {message.image && (
                      <div className="rounded-2xl overflow-hidden border border-black/5 shadow-sm">
                        <img src={message.image} alt="User upload" className="max-w-xs h-auto" />
                      </div>
                    )}
                    <div className={cn(
                      "prose prose-sm max-w-none leading-relaxed",
                      message.role === 'user' ? "text-right" : "text-left"
                    )}>
                      <Markdown>{message.content}</Markdown>
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex gap-6">
                  <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center animate-pulse">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            {messages.length === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
                {quickActions.map((action) => (
                  <button
                    key={action}
                    onClick={() => {
                      setInput(action);
                      // Trigger send in next tick
                      setTimeout(() => handleSendMessage(), 0);
                    }}
                    className="text-left p-6 rounded-2xl border border-black/5 bg-white hover:border-black/20 hover:shadow-md transition-all group"
                  >
                    <p className="text-sm font-medium text-black/40 uppercase tracking-widest mb-2">Suggestion</p>
                    <p className="text-lg font-medium group-hover:translate-x-1 transition-transform">{action}</p>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 w-full bg-gradient-to-t from-[#FDFCFB] via-[#FDFCFB] to-transparent pt-12 pb-8 px-6">
        <div className="max-w-4xl mx-auto">
          <AnimatePresence>
            {selectedImage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mb-4 relative inline-block"
              >
                <img src={selectedImage} alt="Preview" className="h-24 w-24 object-cover rounded-xl border-2 border-black/10" />
                <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute -top-2 -right-2 bg-black text-white rounded-full p-1 shadow-lg"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          
          <form
            onSubmit={handleSendMessage}
            className="relative flex items-center gap-2 bg-white border border-black/10 rounded-full p-2 shadow-xl focus-within:border-black/30 transition-all"
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 hover:bg-black/5 rounded-full transition-colors text-black/60"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for style advice or upload a photo..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-lg px-2"
            />
            <button
              type="submit"
              disabled={(!input.trim() && !selectedImage) || isLoading}
              className="bg-black text-white p-3 rounded-full hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <p className="text-center text-[10px] uppercase tracking-[0.2em] text-black/30 mt-4">
            Powered by VogueAI • Your Personal Style Intelligence
          </p>
        </div>
      </div>
    </div>
  );
}
