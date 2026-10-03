"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { FolderGit2, Trash2, Edit2, Check, X } from "lucide-react";
import { updateProjectDetails, updateProjectNotes, deleteProject } from "../actions/projectActions";
import { useRouter } from "next/navigation";
import { updateTaskStatus } from "../actions/taskActions";

type TaskProps = {
  id: string;
  title: string;
  completed: boolean;
};

type ProjectProps = {
  id: string;
  title: string;
  description: string | null;
  notes: string | null;
  domain: {
    name: string;
  };
  tasks: TaskProps[];
};

export default function ProjectListClient({ initialProjects }: { initialProjects: ProjectProps[] }) {
  const [filter, setFilter] = useState<"ALL" | "IN_PROGRESS" | "COMPLETED">("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  
  // Local state for notes to allow debounced auto-save
  const [localNotes, setLocalNotes] = useState<Record<string, string>>({});
  
  const router = useRouter();

  // Initialize local notes state
  useEffect(() => {
    const notesMap: Record<string, string> = {};
    initialProjects.forEach(p => {
      notesMap[p.id] = p.notes || "";
    });
    setLocalNotes(notesMap);
  }, [initialProjects]);

  const filteredProjects = initialProjects.filter(p => {
    const completedTasks = p.tasks.filter(t => t.completed).length;
    const totalTasks = p.tasks.length;
    const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    
    if (filter === "ALL") return true;
    if (filter === "COMPLETED") return progress === 100;
    return progress < 100;
  });

  const handleEditStart = (project: ProjectProps) => {
    setEditingId(project.id);
    setEditTitle(project.title);
    setEditDesc(project.description || "");
  };

  const handleEditSave = async (id: string) => {
    await updateProjectDetails(id, editTitle, editDesc);
    setEditingId(null);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      await deleteProject(id);
      router.refresh();
    }
  };

  const handleToggleTask = async (id: string, current: boolean) => {
    await updateTaskStatus(id, !current);
    router.refresh();
  };

  // Simple auto-save implementation (saves on blur)
  const handleNotesBlur = async (id: string) => {
    const note = localNotes[id] || "";
    await updateProjectNotes(id, note);
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b pb-2">
        <Button variant={filter === "ALL" ? "default" : "ghost"} size="sm" onClick={() => setFilter("ALL")}>All</Button>
        <Button variant={filter === "IN_PROGRESS" ? "default" : "ghost"} size="sm" onClick={() => setFilter("IN_PROGRESS")}>In Progress</Button>
        <Button variant={filter === "COMPLETED" ? "default" : "ghost"} size="sm" onClick={() => setFilter("COMPLETED")}>Completed</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 mt-4">
        {filteredProjects.length === 0 && (
          <div className="col-span-2 text-center p-12 border border-dashed rounded-lg text-muted-foreground">
            <FolderGit2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No projects match this filter.</p>
          </div>
        )}

        {filteredProjects.map((proj, idx) => {
          const colors = [
            { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200 hover:border-blue-400" },
            { bg: "bg-emerald-100", text: "text-emerald-700", border: "border-emerald-200 hover:border-emerald-400" },
            { bg: "bg-purple-100", text: "text-purple-700", border: "border-purple-200 hover:border-purple-400" }
          ];
          const color = colors[idx % colors.length];

          const completedTasks = proj.tasks.filter(t => t.completed).length;
          const totalTasks = proj.tasks.length;
          const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

          return (
            <Card key={proj.id} className={`transition-colors ${color.border}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`p-2 ${color.bg} ${color.text} rounded-lg`}>
                      <FolderGit2 className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      {editingId === proj.id ? (
                        <div className="space-y-2 mt-1">
                          <input 
                            className="w-full h-8 rounded-md border px-2 text-sm"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                          />
                          <input 
                            className="w-full h-8 rounded-md border px-2 text-sm text-muted-foreground"
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleEditSave(proj.id)}>Save</Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <CardTitle>{proj.title}</CardTitle>
                          <CardDescription>{proj.domain.name}</CardDescription>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEditStart(proj)}><Edit2 className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(proj.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2 font-medium">
                    <span>Status</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                {!editingId && (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">{proj.description}</p>
                    
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground pt-2">Deliverables</h4>
                    
                    {proj.tasks.map((task) => (
                      <div key={task.id} className="flex items-start space-x-3">
                        <Checkbox 
                          id={`task-${task.id}`} 
                          checked={task.completed} 
                          onCheckedChange={() => handleToggleTask(task.id, task.completed)}
                        />
                        <label 
                          htmlFor={`task-${task.id}`} 
                          className={`text-sm font-medium leading-none cursor-pointer ${task.completed ? 'line-through text-muted-foreground' : ''}`}
                        >
                          {task.title}
                        </label>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t">
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Personal Notes</h4>
                  <textarea
                    className="w-full min-h-[100px] p-3 text-sm rounded-md border bg-muted/20 focus:bg-background outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Write project notes here... (auto-saves on click away)"
                    value={localNotes[proj.id] ?? (proj.notes || "")}
                    onChange={(e) => setLocalNotes({ ...localNotes, [proj.id]: e.target.value })}
                    onBlur={() => handleNotesBlur(proj.id)}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
