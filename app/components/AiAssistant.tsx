"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  ChatCircleText, 
  X, 
  PaperPlaneRight, 
  Trash, 
  CircleNotch,
  Sparkle,
  ArrowDown
} from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

interface MessageStep {
  name: string;
  input?: any;
  status: "running" | "completed";
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  steps?: MessageStep[];
}

const QUICK_PROMPTS = [
  "Do you have the iPhone 15 Pro?",
  "Check price of MacBook Air M3",
  "Where is your studio located?",
  "What is your warranty policy?"
];

export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Load existing chat history or thread_id from localStorage on mount
  useEffect(() => {
    const savedThread = localStorage.getItem("ifon_ai_thread_id");
    const savedMessages = localStorage.getItem("ifon_ai_messages");
    
    if (savedThread) {
      setThreadId(savedThread);
    }
    if (savedMessages) {
      try {
        setMessages(JSON.parse(savedMessages));
      } catch (e) {
        console.error("Failed to parse saved messages", e);
      }
    }
  }, []);

  // Save messages to localStorage when they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("ifon_ai_messages", JSON.stringify(messages));
    }
  }, [messages]);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Handle scroll detection for the "scroll to bottom" helper button
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    // Show button if user scrolled up more than 100px from the bottom
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollBottom(!isNearBottom);
  };

  // Reset/Clear Chat
  const clearChat = () => {
    if (window.confirm("Clear conversation history?")) {
      setMessages([]);
      setThreadId(null);
      localStorage.removeItem("ifon_ai_messages");
      localStorage.removeItem("ifon_ai_thread_id");
    }
  };
  // Stream reader implementation
  const sendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return;

    // Prepare user message
    const userMessage: Message = {
      id: Math.random().toString(36).substring(7),
      role: "user",
      content: messageText
    };

    // Prepare placeholder assistant message
    const assistantMessageId = Math.random().toString(36).substring(7);
    
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setIsTyping(true);

    let activeThreadId = threadId;
    const currentSteps: MessageStep[] = [];

    try {
      const response = await fetch("https://sales-assistant-1013482758027.us-central1.run.app/ifon/chat/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: messageText,
          thread_id: activeThreadId || undefined
        })
      });

      if (!response.ok) {
        throw new Error(`API returned error code: ${response.status}`);
      }

      if (!response.body) {
        throw new Error("No response body received from stream.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamedResponse = "";

      // Add the initial empty assistant message to history
      setMessages((prev) => [
        ...prev,
        { id: assistantMessageId, role: "assistant", content: "", steps: [] }
      ]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        // Keep the last partial line in the buffer
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const jsonStr = line.slice(6).trim();
              if (!jsonStr) continue;

              const parsed = JSON.parse(jsonStr);
              
              if (parsed.thread_id && !activeThreadId) {
                activeThreadId = parsed.thread_id;
                setThreadId(activeThreadId);
                localStorage.setItem("ifon_ai_thread_id", parsed.thread_id);
              }

              if (parsed.status === "tool_start") {
                setIsTyping(false);
                currentSteps.push({
                  name: parsed.tool,
                  input: parsed.input,
                  status: "running"
                });
                
                // Update assistant message with accumulated steps
                setMessages((prev) => 
                  prev.map((msg) => 
                    msg.id === assistantMessageId 
                      ? { ...msg, steps: [...currentSteps] }
                      : msg
                  )
                );
              }

              else if (parsed.status === "tool_end") {
                const stepIdx = currentSteps.findIndex(s => s.name === parsed.tool && s.status === "running");
                if (stepIdx !== -1) {
                  currentSteps[stepIdx].status = "completed";
                }
                
                // Update assistant message with accumulated steps
                setMessages((prev) => 
                  prev.map((msg) => 
                    msg.id === assistantMessageId 
                      ? { ...msg, steps: [...currentSteps] }
                      : msg
                  )
                );
              }

              else if (parsed.token) {
                setIsTyping(false);
                streamedResponse += parsed.token;
                // Update assistant message with accumulated token content
                setMessages((prev) => 
                  prev.map((msg) => 
                    msg.id === assistantMessageId 
                      ? { ...msg, content: streamedResponse, steps: [...currentSteps] }
                      : msg
                  )
                );
              }

              if (parsed.error) {
                throw new Error(parsed.error);
              }
            } catch (e) {
              console.error("Error parsing SSE chunk:", line, e);
            }
          }
        }
      }
    } catch (error: any) {
      console.error("Error in streaming:", error);
      setIsTyping(false);
      
      const errorMessage = `Failed to get response. ${error?.message || "Please check your network and try again."}`;
      
      // If we already added the assistant bubble, append error text to it. Otherwise, add a new one.
      setMessages((prev) => {
        const exists = prev.some(m => m.id === assistantMessageId);
        if (exists) {
          return prev.map(m => m.id === assistantMessageId ? { ...m, content: errorMessage } : m);
        } else {
          return [...prev, { id: assistantMessageId, role: "assistant", content: errorMessage }];
        }
      });
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  // Custom components for Markdown rendering that map standard elements to existing Tailwind v4 classes
  const markdownComponents = {
    h1: ({ children }: any) => <h1 className="text-sm font-bold mt-2 mb-1 text-primary dark:text-foreground">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-xs font-bold mt-2 mb-1 text-primary dark:text-foreground">{children}</h2>,
    p: ({ children }: any) => <p className="text-xs leading-relaxed my-1">{children}</p>,
    ul: ({ children }: any) => <ul className="list-disc pl-4 my-1 space-y-0.5">{children}</ul>,
    ol: ({ children }: any) => <ol className="list-decimal pl-4 my-1 space-y-0.5">{children}</ol>,
    li: ({ children }: any) => <li className="text-xs list-item">{children}</li>,
    strong: ({ children }: any) => <strong className="font-semibold text-accent">{children}</strong>,
    code: ({ children }: any) => <code className="bg-border-custom text-foreground px-1 py-0.5 rounded text-[10px] font-mono border border-border-custom/55">{children}</code>,
    a: ({ href, children }: any) => (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline font-medium hover:opacity-80 transition-opacity">
        {children}
      </a>
    ),
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center w-14 h-14 rounded-full border border-border-custom bg-background/90 text-primary dark:text-foreground shadow-2xl backdrop-blur-md cursor-pointer group transition-all duration-300 hover:scale-105"
          whileTap={{ scale: 0.95 }}
          aria-label="Open AI Assistant"
        >
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X size={24} />
              </motion.div>
            ) : (
              <motion.div
                key="chat"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative flex items-center justify-center w-full h-full"
              >
                <ChatCircleText size={28} />
                <span className="absolute top-1 right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Chat Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            className="fixed bottom-24 right-6 z-40 w-96 max-w-[calc(100vw-2rem)] h-[550px] max-h-[80vh] flex flex-col rounded-2xl border border-border-custom bg-background/95 shadow-2xl backdrop-blur-lg overflow-hidden font-sans"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border-custom bg-background/50">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent-light dark:bg-accent-light/10 text-accent">
                  <Sparkle size={18} weight="fill" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-tight">/ifon assistant<span className="text-accent">.</span></h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[10px] text-secondary-text tracking-wide uppercase">AI Sales Guide</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {messages.length > 0 && (
                  <button 
                    onClick={clearChat}
                    className="p-1.5 rounded-md hover:bg-border-custom text-secondary-text hover:text-red-500 transition-colors cursor-pointer"
                    title="Clear history"
                  >
                    <Trash size={16} />
                  </button>
                )}
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-md hover:bg-border-custom text-secondary-text hover:text-primary transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Conversation Area */}
            <div 
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-5 py-4 space-y-4 scroll-smooth relative"
            >
              {messages.length === 0 ? (
                <div className="h-full flex flex-col justify-center items-center text-center px-4 py-8 space-y-5">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-border-custom text-primary dark:text-foreground">
                    <Sparkle size={24} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">How can I help you today?</p>
                    <p className="text-xs text-secondary-text max-w-[240px] leading-relaxed">
                      I can query real-time stock levels, check colors/prices, calculate order costs, and help you pick the best device.
                    </p>
                  </div>
                  
                  {/* Suggestions list */}
                  <div className="w-full space-y-2 pt-2">
                    {QUICK_PROMPTS.map((prompt, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(prompt)}
                        className="w-full text-left px-4 py-2.5 text-xs rounded-xl border border-border-custom hover:border-accent hover:bg-accent-light/10 dark:hover:bg-accent-light/5 text-foreground hover:text-accent transition-all duration-200 cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                          msg.role === "user"
                            ? "bg-primary text-white dark:bg-primary dark:text-foreground border border-primary/20 rounded-tr-none shadow-sm"
                            : "bg-border-custom/50 text-foreground border border-border-custom rounded-tl-none"
                        }`}
                      >
                        {msg.role === "user" ? (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        ) : (
                          <div className="prose prose-xs max-w-none text-foreground dark:text-foreground/90 font-sans space-y-2">
                            {msg.content ? (
                              <ReactMarkdown components={markdownComponents}>
                                {msg.content}
                              </ReactMarkdown>
                            ) : (
                              (!msg.steps || msg.steps.length === 0) && (
                                <div className="flex items-center gap-1.5 py-1">
                                  <CircleNotch className="animate-spin text-accent" size={12} />
                                  <span className="text-[10px] text-secondary-text">Assistant is thinking...</span>
                                </div>
                              )
                            )}

                            {/* Render steps list inside assistant message bubble */}
                            {msg.steps && msg.steps.length > 0 && (
                              <div className="mt-1.5 pt-1.5 border-t border-border-custom/40 space-y-1.5 text-[10px] text-secondary-text max-w-[280px]">
                                {msg.steps.map((step, idx) => (
                                  <div key={idx} className="flex items-start gap-1.5">
                                    {step.status === "running" ? (
                                      <CircleNotch className="animate-spin text-accent mt-0.5" size={10} />
                                    ) : (
                                      <span className="text-emerald-500 font-bold">✓</span>
                                    )}
                                    <span className="leading-normal">
                                      {step.name === "query_firestore_inventory" && (
                                        <>
                                          Checking inventory for{" "}
                                          <span className="font-semibold text-foreground">
                                            "{step.input?.item_name || ''}"
                                          </span>
                                          {step.status === "completed" && " — Done"}
                                        </>
                                      )}
                                      {step.name === "calculate_order_total" && (
                                        <>
                                          Calculating order total
                                          {step.status === "completed" && " — Done"}
                                        </>
                                      )}
                                      {step.name !== "query_firestore_inventory" && step.name !== "calculate_order_total" && (
                                        <>
                                          Executing {step.name}
                                          {step.status === "completed" && " — Done"}
                                        </>
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Typing/Thinking Indicator */}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%] rounded-2xl rounded-tl-none px-4 py-3 bg-border-custom/50 border border-border-custom">
                        <div className="flex items-center gap-1.5">
                          <CircleNotch className="animate-spin text-accent" size={14} />
                          <span className="text-xs text-secondary-text font-medium">Connecting...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Scroll bottom indicator floating button */}
            {showScrollBottom && (
              <button
                onClick={scrollToBottom}
                className="absolute bottom-20 right-6 p-1.5 rounded-full bg-background border border-border-custom text-primary dark:text-foreground shadow-md hover:bg-border-custom transition-all duration-200 cursor-pointer z-10"
              >
                <ArrowDown size={14} />
              </button>
            )}

            {/* Footer Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-4 border-t border-border-custom bg-background/50 flex gap-2 items-center"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about iPhone, MacBook, stock..."
                disabled={isLoading}
                className="flex-1 bg-border-custom/30 border border-border-custom rounded-xl px-4 py-2.5 text-xs text-foreground placeholder:text-secondary-text focus:outline-none focus:border-accent disabled:opacity-50 transition-colors"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-white dark:bg-primary dark:text-foreground border border-primary/10 hover:bg-primary-hover hover:opacity-90 disabled:opacity-50 disabled:hover:opacity-50 transition-all duration-200 cursor-pointer flex-shrink-0"
              >
                {isLoading ? (
                  <CircleNotch className="animate-spin" size={16} />
                ) : (
                  <PaperPlaneRight size={16} weight="fill" />
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
