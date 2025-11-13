import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useState } from "react";
// import { useToast } from "@/hooks/use-toast";

const FaqEditor = () => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [showCard, setShowCard] = useState(false);
  const [submittedQuestion, setSubmittedQuestion] = useState("");
  const [submittedAnswer, setSubmittedAnswer] = useState("");

  // const { toast } = useToast();

  const handleClick = () => {
    if (question && answer) {
      setSubmittedQuestion(question); // Save the current input as submitted
      setSubmittedAnswer(answer); // Save the current input as submitted
      setShowCard(true);
      // toast({ description: "Successfully saved" });
    } else {
      // toast({ description: "Please fill in both fields." }); // Optional error handling
    }
  };

  const handleEnterKey = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (e.key === "Enter") {
      handleClick();
    }
  };

  return (
    <>
      <div className="flex justify-between items-start mb-5 p-1">
        <h2 className="text-xl font-semibold">FAQ Editor</h2>
      </div>
      <Label htmlFor="question" className="text-xl m-1">
        Title
      </Label>
      <Input
        type="text"
        id="question"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={handleEnterKey} // Handle Enter key in Input
        className="
                    flex
                    h-9
                    w-full
                    rounded-md
                    border
                    border-input
                    bg-transparent
                    px-3
                    py-1
                    text-sm
                    shadow-sm
                    transition-colors
                    file:border-0
                    file:bg-transparent
                    file:text-sm
                    file:font-medium
                    file:text-foreground
                    placeholder:text-muted-foreground
                    focus-visible:outline-none
                    focus-visible:ring-1
                    focus-visible:ring-ring
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    max-w-sm
                    m-1
                "
      />
      <Label htmlFor="answer" className="text-xl m-1">
        Answer
      </Label>
      <Textarea
        id="answer"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={handleEnterKey} // Handle Enter key in Textarea
        className="
                    m-1 
                    rounded-md
                    border
                    border-input 
                    transition-colors 
                    max-w-sm
                "
      />
      <Button className="m-1 mb-10" onClick={handleClick}>
        Save
      </Button>

      {/* Render the Card component conditionally */}
      {showCard && (
        <Card className="m-1 p-4">
          <CardHeader>
            <CardTitle className="text-2xl">{submittedQuestion}</CardTitle>
          </CardHeader>
          <CardContent className="text-wrap">{submittedAnswer}</CardContent>
        </Card>
      )}
    </>
  );
};

export default FaqEditor;
