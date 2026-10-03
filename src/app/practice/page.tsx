"use client";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePracticeSession } from "@/app/actions/savePracticeSession";

export default function PracticeSession() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [difficulty, setDifficulty] = useState([3]);
  const [focus, setFocus] = useState([4]);
  const [accuracy, setAccuracy] = useState(0);
  const [reflection, setReflection] = useState("");
  const [errorType, setErrorType] = useState("none");
  const [durationMin, setDurationMin] = useState(48); // mock default
  
  const handleComplete = () => {
    startTransition(async () => {
      await savePracticeSession({
        difficulty: difficulty[0],
        focus: focus[0],
        accuracy,
        durationMin,
        reflection,
        errorType
      });
      router.push("/today");
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto w-full pb-12">
      <div className="flex items-center gap-4">
        <Link href="/today">
          <Button variant="outline" size="icon">
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Log Practice Session</h1>
          <p className="text-muted-foreground mt-1">DILR • Arrangements ({durationMin} mins)</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Session Metrics</CardTitle>
          <CardDescription>
            "Never reward yourself primarily for studying. Reward yourself for improving."
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Difficulty Level
              </label>
              <span className="text-sm text-muted-foreground font-medium">{difficulty[0]} / 5</span>
            </div>
            <Slider 
              value={difficulty} 
              onValueChange={(val) => setDifficulty(val as number[])} 
              max={5} 
              min={1} 
              step={1} 
              className="py-4"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Too Easy</span>
              <span>Perfect</span>
              <span>Too Hard</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Focus Quality
              </label>
              <span className="text-sm text-muted-foreground font-medium">{focus[0]} / 5</span>
            </div>
            <Slider 
              value={focus} 
              onValueChange={(val) => setFocus(val as number[])} 
              max={5} 
              min={1} 
              step={1} 
              className="py-4"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Distracted</span>
              <span>Deep Work</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Questions Attempted</label>
              <Input type="number" placeholder="12" onChange={(e) => {
                 // Simplistic accuracy logic for the prototype
                 const attempted = parseInt(e.target.value) || 0;
                 if (attempted > 0) {
                    setAccuracy(Math.min(100, Math.round((accuracy / 100) * attempted / attempted * 100)));
                 }
              }}/>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Questions Correct</label>
              <Input type="number" placeholder="9" onChange={(e) => {
                 const correct = parseInt(e.target.value) || 0;
                 // Hack for prototype to just use the correct value / 12 as accuracy if attempted is not bound easily
                 setAccuracy(Math.min(100, Math.round((correct / 12) * 100)));
              }} />
            </div>
          </div>

          {accuracy > 0 && (
            <div className="bg-muted p-4 rounded-lg flex justify-between items-center border">
              <span className="font-medium">Calculated Accuracy</span>
              <span className={`text-xl font-bold ${accuracy >= 80 ? 'text-emerald-600' : accuracy >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
                {accuracy}%
              </span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Primary Error Type (If any)</label>
            <select 
              value={errorType}
              onChange={(e) => setErrorType(e.target.value)}
              className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="none">None (Perfect session)</option>
              <option value="concept">Concept Error (Didn't know how)</option>
              <option value="accuracy">Accuracy / Calculation Error</option>
              <option value="reading">Reading / Misread Error</option>
              <option value="strategy">Strategy / Approach Error</option>
              <option value="time">Time-management Error</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Reflection</label>
            <Textarea 
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="What went wrong? What improved? e.g., 'I spend too much time building cases.'" 
              className="min-h-[100px]"
            />
          </div>

        </CardContent>
        <CardFooter className="flex justify-between border-t p-6">
          <Link href="/today">
            <Button variant="ghost">Cancel</Button>
          </Link>
          <Button className="gap-2" onClick={handleComplete} disabled={isPending}>
            <CheckCircle2 className="w-4 h-4" />
            {isPending ? "Analyzing..." : "Complete & Analyze"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
