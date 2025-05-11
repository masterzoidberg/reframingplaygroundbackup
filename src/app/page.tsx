import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Zap } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center space-y-8">
      <section className="space-y-4 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-primary">
          Welcome to Reframing Playground
        </h1>
        <p className="text-lg md:text-xl text-foreground/80">
          An AI-powered tool to help you explore your thoughts, understand emotions,
          and discover new perspectives using the CRAFT model.
        </p>
      </section>

      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <Zap className="w-6 h-6 text-accent" />
            How It Works
          </CardTitle>
          <CardDescription>
            Follow five simple AI-guided steps to restructure your thoughts:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-left">
          {[
            { name: "Catch", description: "Extract the core thought or self-judgment." },
            { name: "Reflect", description: "Explore emotions, tone, and internal rules." },
            { name: "Analyze", description: "Evaluate cognitive distortions and values conflicts." },
            { name: "Flip", description: "Propose a reframed, values-aligned version." },
            { name: "Try", description: "Suggest a grounded next action or anchor behavior." },
          ].map((step) => (
            <div key={step.name} className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
              <div>
                <h3 className="font-semibold">{step.name}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Link href="/reframing">
        <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md transition-transform hover:scale-105">
          Start Your Reframing Journey
        </Button>
      </Link>

      <p className="text-xs text-muted-foreground max-w-md">
        Disclaimer: This tool is for educational and self-exploration purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment.
      </p>
    </div>
  );
}
