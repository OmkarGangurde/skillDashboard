"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Wand2, Loader2, Save } from "lucide-react";
import { generateDomainPlan, GeneratedDomainPlan } from "../actions/generateDomain";
import { saveGeneratedDomain } from "../actions/saveDomain";
import { LoadingMessages } from "@/components/ui/loading-messages";

export default function NewDomainDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<GeneratedDomainPlan | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const result = await generateDomainPlan(prompt);
      setPlan(result);
    } catch (e) {
      console.error(e);
      alert("Failed to generate plan");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!plan) return;
    setLoading(true);
    try {
      await saveGeneratedDomain(plan);
      setIsOpen(false);
      setPlan(null);
      setPrompt("");
      // Refresh page to show new data
      window.location.reload();
    } catch (e) {
      console.error(e);
      alert("Failed to save plan");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button size="sm" onClick={() => setIsOpen(true)}>
        <Plus className="w-4 h-4 mr-2" />
        Add Domain
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border shadow-xl p-6 flex flex-col gap-6">
        <div className="flex justify-between items-center border-b pb-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Wand2 className="w-6 h-6 text-purple-500" /> AI Domain Planner
          </h2>
          <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
        </div>

        {!plan ? (
          <div className="flex flex-col gap-4">
            <label className="text-sm font-medium">What do you want to master?</label>
            <textarea 
              className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              placeholder="e.g. Fullstack Web Development in 6 months using Next.js and Prisma..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            {loading ? (
              <LoadingMessages 
                messages={[
                  "Structuring curriculum architecture...",
                  "Your AI Coach is gathering learning resources...",
                  "Designing a step-by-step roadmap...",
                  "Calibrating difficulty curve...",
                  "Finalizing your mastery plan..."
                ]}
              />
            ) : (
              <Button onClick={handleGenerate} disabled={!prompt} className="w-full">
                <Wand2 className="w-4 h-4 mr-2" />
                Generate Mastery Plan
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Domain Info */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Domain Name</label>
              <input 
                className="w-full text-2xl font-bold bg-transparent border-b outline-none focus:border-primary px-1 py-2"
                value={plan.domainName}
                onChange={e => setPlan({...plan, domainName: e.target.value})}
              />
              <textarea 
                className="w-full text-sm mt-2 bg-transparent border rounded p-2 outline-none focus:border-primary min-h-[60px]"
                value={plan.domainDescription}
                onChange={e => setPlan({...plan, domainDescription: e.target.value})}
              />
            </div>

            {/* Skills Tree */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold border-b pb-2">Core Skills & Sub-Skills</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {plan.skills.map((skill, sIdx) => (
                  <div key={sIdx} className="border p-4 rounded-lg bg-muted/20 space-y-3">
                    <input 
                      className="w-full font-bold bg-transparent outline-none focus:border-b border-primary px-1"
                      value={skill.name}
                      onChange={e => {
                        const newSkills = [...plan.skills];
                        newSkills[sIdx].name = e.target.value;
                        setPlan({...plan, skills: newSkills});
                      }}
                    />
                    <div className="pl-4 space-y-2 border-l-2 border-muted">
                      {skill.subSkills.map((sub, ssIdx) => (
                        <div key={ssIdx} className="flex gap-2">
                          <input 
                            className="flex-1 text-sm bg-transparent outline-none border-b border-dashed border-muted-foreground/30 focus:border-primary px-1"
                            value={sub}
                            onChange={e => {
                              const newSkills = [...plan.skills];
                              newSkills[sIdx].subSkills[ssIdx] = e.target.value;
                              setPlan({...plan, skills: newSkills});
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>



            <Button onClick={handleSave} disabled={loading} size="lg" className="w-full">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save & Initialize Mastery Plan
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
