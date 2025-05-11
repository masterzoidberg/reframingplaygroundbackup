import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface AiOutputCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}

export default function AiOutputCard({ title, description, icon: Icon = Sparkles, children, className }: AiOutputCardProps) {
  return (
    <Card className={`bg-card shadow-lg border-accent/50 ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Icon className="w-6 h-6 text-accent" />
          <CardTitle className="text-xl font-semibold text-accent-foreground">{title}</CardTitle>
        </div>
        {description && <CardDescription className="text-muted-foreground pt-1">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="text-foreground/90">
        {children}
      </CardContent>
    </Card>
  );
}
