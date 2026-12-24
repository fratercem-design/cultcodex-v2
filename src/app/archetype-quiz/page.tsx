import type { Metadata } from "next";
import { QuizClient } from "@/components/archetype-quiz/quiz-client";
import { PageHero } from "@/components/ui/page-hero";

export const dynamic = "force-static";

export const metadata: Metadata = {
  alternates: { canonical: "/archetype-quiz" },
  title: "Discover Your Archetype — CultCodex",
  description:
    "10 questions. One revelation. Discover your mythic archetype through the Cult Codex system — Oracle, Alchemist, Trickster, Mirror Walker, Prophet, Architect, Exile, or Familiar.",
  openGraph: {
    title: "Discover Your Archetype — CultCodex",
    description:
      "10 questions. One revelation. Find out which of the 8 CultCodex archetypes you embody.",
  },
};

export default function ArchetypeQuizPage() {
  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="Discover your archetype"
        subtitle="Ten questions, answered honestly. CultCodex maps eight mythic archetypes, each a distinct way of perceiving, acting, and being in the world."
      />

      {/* Quiz */}
      <QuizClient />
    </div>
  );
}
