"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Network, Layers, BarChart, Plus, Edit2, Trash2, Check, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  createSkill, updateSkillName, deleteSkill,
  createSubSkill, updateSubSkillName, deleteSubSkill
} from "../actions/skillActions";
import { deleteDomain } from "../actions/domainActions";
import { useRouter } from "next/navigation";

// Types
type SubSkillProps = { id: string; name: string; score: number };
type SkillProps = { id: string; name: string; level: number; score: number; subSkills: SubSkillProps[] };
type DomainProps = { id: string; name: string; description: string | null; skills: SkillProps[] };

export default function DomainListClient({ domains }: { domains: DomainProps[] }) {
  const router = useRouter();
  
  // State for See More
  const [expandedDomains, setExpandedDomains] = useState<Record<string, boolean>>({});
  
  // State for Inline Editing
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [editingSubSkillId, setEditingSubSkillId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const toggleDomainExpand = (domainId: string) => {
    setExpandedDomains(prev => ({ ...prev, [domainId]: !prev[domainId] }));
  };

  const handleDeleteDomain = async (domainId: string) => {
    if (confirm("Are you sure you want to delete this Domain? This will also delete all associated skills and projects. This action cannot be undone.")) {
      await deleteDomain(domainId);
      router.refresh();
    }
  };

  // --- Skill Actions ---
  const handleAddSkill = async (domainId: string) => {
    const name = prompt("Enter new skill name:");
    if (name) {
      await createSkill(domainId, name);
      router.refresh();
    }
  };

  const handleEditSkillStart = (id: string, name: string) => {
    setEditingSkillId(id);
    setEditName(name);
  };

  const handleEditSkillSave = async (id: string) => {
    if (editName) await updateSkillName(id, editName);
    setEditingSkillId(null);
    router.refresh();
  };

  const handleDeleteSkill = async (id: string) => {
    if (confirm("Delete this skill and all its sub-skills?")) {
      await deleteSkill(id);
      router.refresh();
    }
  };

  // --- Sub-Skill Actions ---
  const handleAddSubSkill = async (skillId: string) => {
    const name = prompt("Enter new sub-skill name:");
    if (name) {
      await createSubSkill(skillId, name);
      router.refresh();
    }
  };

  const handleEditSubSkillStart = (id: string, name: string) => {
    setEditingSubSkillId(id);
    setEditName(name);
  };

  const handleEditSubSkillSave = async (id: string) => {
    if (editName) await updateSubSkillName(id, editName);
    setEditingSubSkillId(null);
    router.refresh();
  };

  const handleDeleteSubSkill = async (id: string) => {
    if (confirm("Delete this sub-skill?")) {
      await deleteSubSkill(id);
      router.refresh();
    }
  };

  return (
    <div className="grid gap-6">
      {domains.length === 0 && (
        <div className="text-center p-12 border border-dashed rounded-lg text-muted-foreground">
          <Network className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No domains found. Click "Add Domain" to let the AI generate a mastery plan for you!</p>
        </div>
      )}

      {domains.map((domain, index) => {
        const totalScore = domain.skills.reduce((acc, s) => acc + s.score, 0);
        const avgScore = domain.skills.length > 0 ? Math.round(totalScore / domain.skills.length) : 0;
        
        const colors = [
          { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200 hover:border-blue-400", stroke: "text-blue-600" },
          { bg: "bg-purple-100", text: "text-purple-700", border: "border-purple-200 hover:border-purple-400", stroke: "text-purple-600" },
          { bg: "bg-emerald-100", text: "text-emerald-700", border: "border-emerald-200 hover:border-emerald-400", stroke: "text-emerald-600" },
        ];
        const color = colors[index % colors.length];

        const isExpanded = expandedDomains[domain.id];
        const visibleSkills = isExpanded ? domain.skills : domain.skills.slice(0, 3);
        const hasMore = domain.skills.length > 3;

        return (
          <Card key={domain.id}>
            <CardHeader className="bg-muted/30 border-b">
              <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 ${color.bg} ${color.text} rounded-lg`}>
                    <Network className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">{domain.name}</CardTitle>
                    <CardDescription>{domain.description}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleAddSkill(domain.id)}>
                      <Plus className="w-4 h-4 mr-2" /> Add Skill
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDeleteDomain(domain.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">Domain Mastery</div>
                    <div className={`text-2xl font-bold ${color.stroke}`}>{avgScore}%</div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleSkills.map(skill => (
                  <div key={skill.id} className={`border rounded-lg p-4 ${color.border} transition-colors flex flex-col`}>
                    <div className="flex justify-between items-start mb-2 group">
                      {editingSkillId === skill.id ? (
                        <div className="flex items-center gap-1 w-full">
                          <input 
                            className="w-full h-7 rounded border px-1 text-sm font-semibold"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            autoFocus
                          />
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleEditSkillSave(skill.id)}><Check className="w-4 h-4 text-green-500" /></Button>
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingSkillId(null)}><X className="w-4 h-4" /></Button>
                        </div>
                      ) : (
                        <>
                          <h4 className="font-semibold text-lg">{skill.name}</h4>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleEditSkillStart(skill.id, skill.name)}>
                              <Edit2 className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive" onClick={() => handleDeleteSkill(skill.id)}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                            <Badge className={`${color.bg} ${color.text}`}>Lvl {skill.level}</Badge>
                          </div>
                        </>
                      )}
                    </div>
                    
                    <Progress value={skill.score} className="h-1.5 mb-3" />
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1"><BarChart className="w-3 h-3"/> {Math.round(skill.score)}/100</span>
                      <span className="flex items-center gap-1"><Layers className="w-3 h-3"/> {skill.subSkills.length} sub-skills</span>
                    </div>
                    
                    <div className="space-y-1 flex-1">
                      {skill.subSkills.map(sub => (
                        <div key={sub.id} className="text-xs flex items-center justify-between border-b border-dashed border-muted pb-1 group/sub">
                          {editingSubSkillId === sub.id ? (
                            <div className="flex items-center gap-1 w-full">
                              <input 
                                className="w-full h-6 rounded border px-1 text-xs"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                autoFocus
                              />
                              <Button size="icon" variant="ghost" className="h-5 w-5" onClick={() => handleEditSubSkillSave(sub.id)}><Check className="w-3 h-3 text-green-500" /></Button>
                            </div>
                          ) : (
                            <>
                              <span className="flex-1">{sub.name}</span>
                              <div className="flex items-center gap-1">
                                <span className="text-muted-foreground mr-1">{sub.score}%</span>
                                <Button variant="ghost" size="icon" className="h-4 w-4 opacity-0 group-hover/sub:opacity-100" onClick={() => handleEditSubSkillStart(sub.id, sub.name)}>
                                  <Edit2 className="w-2 h-2" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-4 w-4 opacity-0 group-hover/sub:opacity-100 text-destructive" onClick={() => handleDeleteSubSkill(sub.id)}>
                                  <Trash2 className="w-2 h-2" />
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                    <Button variant="ghost" size="sm" className="w-full mt-3 h-6 text-xs text-muted-foreground" onClick={() => handleAddSubSkill(skill.id)}>
                      <Plus className="w-3 h-3 mr-1" /> Add Sub-Skill
                    </Button>
                  </div>
                ))}
              </div>

              {hasMore && (
                <div className="mt-6 flex justify-center">
                  <Button variant="outline" size="sm" onClick={() => toggleDomainExpand(domain.id)} className="w-full max-w-sm rounded-full">
                    {isExpanded ? (
                      <><ChevronUp className="w-4 h-4 mr-2" /> Show Less</>
                    ) : (
                      <><ChevronDown className="w-4 h-4 mr-2" /> See {domain.skills.length - 3} More Skills</>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
