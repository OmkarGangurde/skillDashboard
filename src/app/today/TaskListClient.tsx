"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Clock, Check, Trash2, Edit2, X, Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { updateTaskTitle, deleteTask, updateTaskStatus } from "../actions/taskActions";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";

type TaskProps = {
  id: string;
  title: string;
  estimatedMinutes: number;
  completed: boolean;
  skillId: string | null;
  skill: {
    name: string;
    domain: {
      name: string;
    };
  } | null;
};

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function TaskListClient({ initialTasks }: { initialTasks: TaskProps[] }) {
  const [filter, setFilter] = useState<"ALL" | "INCOMPLETE" | "COMPLETED">("INCOMPLETE");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const router = useRouter();

  // Custom Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Load chat history from localStorage on mount
  useEffect(() => {
    const today = new Date().toDateString();
    const stored = localStorage.getItem(`skilldash-chat-${today}`);
    if (stored) {
      try {
        setMessages(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse chat history");
      }
    }
  }, []);

  // Save chat history whenever it changes
  useEffect(() => {
    if (messages.length > 0) {
      const today = new Date().toDateString();
      localStorage.setItem(`skilldash-chat-${today}`, JSON.stringify(messages));
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages })
      });
      let data;
      try {
        data = await response.json();
      } catch (parseErr) {
        throw new Error("Server returned an invalid or empty response.");
      }
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to communicate with AI Coach.");
      }
      
      let assistantContent = data.message || "I've updated your progress.";
      if (data.toolCalls && data.toolCalls.length > 0) {
        assistantContent += `\n*(Updated backend progress)*`;
      }

      setMessages([...newMessages, { role: "assistant", content: assistantContent }]);
      
      // Refresh router to see new task statuses
      router.refresh();
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: "assistant", content: "Error communicating with AI Coach." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTasks = initialTasks.filter(t => {
    if (filter === "ALL") return true;
    if (filter === "COMPLETED") return t.completed;
    return !t.completed;
  });

  const handleEditStart = (task: TaskProps) => {
    setEditingId(task.id);
    setEditTitle(task.title);
  };

  const handleEditSave = async (id: string) => {
    await updateTaskTitle(id, editTitle);
    setEditingId(null);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      await deleteTask(id);
      router.refresh();
    }
  };

  const handleToggleComplete = async (id: string, current: boolean) => {
    await updateTaskStatus(id, !current);
    router.refresh();
  };

  return (
    <div className="grid md:grid-cols-5 gap-6 items-start pb-4">
      {/* Left Column: Task List */}
      <div className="md:col-span-3 space-y-4">
        <div className="flex gap-2 border-b pb-2 shrink-0">
          <Button variant={filter === "INCOMPLETE" ? "default" : "ghost"} size="sm" onClick={() => setFilter("INCOMPLETE")}>Incomplete</Button>
          <Button variant={filter === "COMPLETED" ? "default" : "ghost"} size="sm" onClick={() => setFilter("COMPLETED")}>Completed</Button>
          <Button variant={filter === "ALL" ? "default" : "ghost"} size="sm" onClick={() => setFilter("ALL")}>All</Button>
        </div>

        <div className="mt-4">
          <div className="grid gap-4">
            {filteredTasks.length === 0 && (
            <div className="text-center p-8 text-muted-foreground border rounded-lg border-dashed">
              No tasks found for this filter.
            </div>
          )}

          {filteredTasks.map((task, index) => {
            const domainName = task.skill?.domain?.name || "General";
            const skillName = task.skill?.name || "Project Task";
            const isFirst = index === 0 && filter === "INCOMPLETE";

            return (
              <Card key={task.id} className={isFirst ? "border-primary shadow-sm" : "opacity-90"}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="pt-1 flex flex-col items-center">
                        <Checkbox 
                          checked={task.completed} 
                          onCheckedChange={() => handleToggleComplete(task.id, task.completed)}
                          title="Click to toggle or use the AI Coach"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline">{domainName}</Badge>
                          <Badge variant="secondary">{skillName}</Badge>
                          {isFirst && <Badge className="bg-primary">Priority</Badge>}
                        </div>
                        
                        {editingId === task.id ? (
                          <div className="flex items-center gap-2 mt-2">
                            <input 
                              className="flex-1 h-8 rounded-md border border-input bg-background px-3 py-1 text-sm"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              autoFocus
                            />
                            <Button size="icon" variant="ghost" onClick={() => handleEditSave(task.id)}><Check className="w-4 h-4 text-green-500" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => setEditingId(null)}><X className="w-4 h-4" /></Button>
                          </div>
                        ) : (
                          <CardTitle className={`text-xl mt-1 ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                            {task.title}
                          </CardTitle>
                        )}

                        <CardDescription className="flex items-center gap-2 mt-2">
                          <Clock className="w-4 h-4" /> {task.estimatedMinutes} mins
                        </CardDescription>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2 items-end">
                      {isFirst && !task.completed ? (
                        <Link href={`/practice?taskId=${task.id}&skillId=${task.skillId}`}>
                          <Button size="sm" className="gap-2">
                            <Play className="w-4 h-4" /> Start
                          </Button>
                        </Link>
                      ) : null}
                      
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEditStart(task)}><Edit2 className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(task.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
          </div>
        </div>
      </div>

      {/* Right Column: AI Coach */}
      <div className="md:col-span-2 flex flex-col border rounded-xl overflow-hidden shadow-sm sticky top-[11rem] h-[calc(100vh-13rem)]">
        <div className="bg-primary p-4 text-primary-foreground flex items-center gap-3">
          <Bot className="w-6 h-6" />
          <div>
            <h3 className="font-semibold">AI Coach</h3>
            <p className="text-xs text-primary-foreground/80">Report your daily progress here</p>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/20">
          {messages.length === 0 && (
            <div className="text-center text-sm text-muted-foreground mt-10">
              <p>Ready to log your progress?</p>
              <p className="mt-2 text-xs">Tell me exactly what tasks you worked on, how long you spent, and your focus level (1-5).</p>
            </div>
          )}
          
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-lg p-3 text-sm whitespace-pre-wrap ${
                m.role === 'user' 
                  ? 'bg-primary text-primary-foreground rounded-tr-none' 
                  : 'bg-background border rounded-tl-none'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-background border rounded-lg p-3 rounded-tl-none flex gap-1">
                <div className="w-2 h-2 bg-muted-foreground/30 rounded-full"></div>
                <div className="w-2 h-2 bg-muted-foreground/30 rounded-full"></div>
                <div className="w-2 h-2 bg-muted-foreground/30 rounded-full"></div>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-3 bg-background border-t">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              className="flex-1 border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={input}
              placeholder="e.g. I finished task #1 with level 4 focus..."
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
