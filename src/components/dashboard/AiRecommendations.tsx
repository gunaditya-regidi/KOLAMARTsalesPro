import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot, Lightbulb, Loader2 } from 'lucide-react';
import type { ProductRecommendationsOutput } from '@/ai/flows/product-recommendations';

type AiRecommendationsProps = {
  recommendations: ProductRecommendationsOutput | null;
  isLoading: boolean;
};

export function AiRecommendations({ recommendations, isLoading }: AiRecommendationsProps) {
  if (isLoading) {
    return (
      <Card className="mt-6 bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800 dark:text-blue-300">
            <Bot /> AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
          <p className="text-muted-foreground">Generating suggestions...</p>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations || recommendations.recommendedProducts.length === 0) {
    return null; // Don't show the card if there's nothing to show
  }

  return (
    <Card className="mt-6 animate-in fade-in-50 duration-500 bg-accent/10 border-accent/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-accent-foreground/80">
          <Bot /> AI-Powered Suggestions
        </CardTitle>
        <CardDescription>
          Based on the order, you could also suggest:
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {recommendations.recommendedProducts.map((product, index) => (
            <li key={index} className="flex items-center gap-3">
              <div className="flex-shrink-0 bg-accent/20 p-2 rounded-full">
                <Lightbulb className="h-4 w-4 text-accent" />
              </div>
              <span className="font-medium text-foreground">{product}</span>
            </li>
          ))}
        </ul>
        {recommendations.reasoning && (
          <div className="border-l-4 border-accent/40 pl-4 text-sm text-muted-foreground italic">
            {recommendations.reasoning}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
