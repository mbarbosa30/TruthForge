import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Hammer } from "lucide-react";

const formSchema = z.object({
  text: z.string().min(10, "Question must be at least 10 characters"),
  category: z.string().min(1, "Please select a category"),
  userStance: z.union([z.enum(["yes", "no"]), z.literal(""), z.undefined()]).optional(),
});

const categories = [
  { value: "science", label: "Science" },
  { value: "politics", label: "Politics" },
  { value: "history", label: "History" },
  { value: "technology", label: "Technology" },
  { value: "health", label: "Health" },
  { value: "economy", label: "Economy" },
  { value: "environment", label: "Environment" },
  { value: "ethics", label: "Ethics" },
  { value: "social", label: "Social Issues" },
  { value: "philosophy", label: "Philosophy" },
  { value: "law", label: "Law" },
  { value: "culture", label: "Culture" },
  { value: "other", label: "Other" },
];

interface QuestionSubmissionProps {
  exampleQuestions?: Array<{ text: string; category: string }>;
  onLoginRequired?: () => void;
}

export default function QuestionSubmission({ exampleQuestions = [], onLoginRequired }: QuestionSubmissionProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: "",
      category: "",
      userStance: undefined,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      return await apiRequest("POST", "/api/questions", data);
    },
    onSuccess: (response: any) => {
      toast({
        title: "Question Forged!",
        description: onLoginRequired 
          ? "Your question is being analyzed. Log in to see the full debate results!"
          : "Redirecting to results...",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/questions'] });
      setIsSubmitting(false);
      
      // Navigate to the question results page immediately
      if (response?.id) {
        // Store the ID to avoid closure issues
        const questionId = response.id;
        console.log('[Debug] Starting navigation to:', `/question/${questionId}`);
        
        setTimeout(() => {
          console.log('[Debug] Executing navigation to:', `/question/${questionId}`);
          setLocation(`/question/${questionId}`);
        }, 1500); // Slightly longer delay to ensure toast is visible
      } else {
        console.error('[Debug] No ID in response:', response);
      }
    },
    onError: (error: Error) => {
      console.error("Question submission error:", error);
      toast({
        title: "Error",
        description: "Failed to submit question. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    mutation.mutate(data);
  };

  const handleExampleClick = (example: { text: string; category: string }) => {
    form.setValue("text", example.text);
    form.setValue("category", example.category);
  };

  return (
    <Card data-testid="question-submission-card">
      <CardContent className="p-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-title">
            Ask a Yes/No Question
          </h2>
          <p className="text-muted-foreground" data-testid="text-subtitle">
            Get AI-powered debate analysis from 5 leading LLMs
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Is the Earth flat?"
                      className="resize-none"
                      rows={3}
                      {...field}
                      data-testid="input-question"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel data-testid="label-category">Category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Select category..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem 
                            key={cat.value} 
                            value={cat.value}
                            data-testid={`option-category-${cat.value}`}
                          >
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="userStance"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel data-testid="label-stance">What do you think?</FormLabel>
                    <FormControl>
                      <div className="flex space-x-4 pt-2">
                        <div className="flex items-center space-x-2">
                          <input
                            type="radio"
                            id="yes"
                            name="userStance"
                            value="yes"
                            checked={field.value === "yes"}
                            onChange={(e) => field.onChange(e.target.value)}
                            className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary"
                            data-testid="radio-stance-yes"
                          />
                          <Label htmlFor="yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="radio"
                            id="no"
                            name="userStance"
                            value="no"
                            checked={field.value === "no"}
                            onChange={(e) => field.onChange(e.target.value)}
                            className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary"
                            data-testid="radio-stance-no"
                          />
                          <Label htmlFor="no">No</Label>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-primary to-accent text-white py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              disabled={isSubmitting}
              data-testid="button-submit"
            >
              <Hammer className="mr-2 h-4 w-4" />
              {isSubmitting ? "Forging..." : "Forge It!"}
            </Button>
          </form>
        </Form>

        {exampleQuestions.length > 0 && (
          <div className="mt-6 pt-6 border-t border-border">
            <h3 className="text-sm font-medium text-foreground mb-3" data-testid="text-examples-title">
              Try these examples:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {exampleQuestions.map((example, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="text-left p-3 h-auto text-sm text-muted-foreground hover:bg-muted/80 transition-colors justify-start whitespace-normal break-words"
                  onClick={() => handleExampleClick(example)}
                  data-testid={`button-example-${index}`}
                >
                  "{example.text}"
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
