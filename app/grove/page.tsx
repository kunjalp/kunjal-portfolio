import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Grove from "@/components/Grove";
import ThemeToggle from "@/components/ThemeToggle";
import Window from "@/components/Window";

const title = "My commit trees | Kunjal Purohit";
const description = "A year of Kunjal Purohit's GitHub activity as a redwood grove. Point at a tree to see what she was working on.";

export const metadata: Metadata = { title, description, openGraph: { title, description }, twitter: { title, description } };

export default function GrovePage() {
  return (
    <main className="relative z-10">
      {/* main > section > div lets clicks reach the falling leaves in the gaps (see globals.css) */}
      <section id="projects" className="min-h-screen px-4 pb-24 pt-6 sm:px-8">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="flex items-center justify-between gap-4">
          <a href="/" className="glass-btn">
            <ArrowLeft size={16} aria-hidden />
            Portfolio
          </a>
          <ThemeToggle />
        </div>
        <h1 className="on-sky mt-10 text-[clamp(2.2rem,5vw,3.6rem)] font-extrabold leading-none tracking-[-0.02em] [font-stretch:80%]">
          My commit trees
        </h1>
        <p className="on-sky mb-8 mt-3 max-w-xl text-[1.05rem]">
          Each redwood is one week of my GitHub activity. Point at a tree, or tap it, to see what I was working on.
        </p>
        <Window title="grove.svg">
          <Grove />
        </Window>
      </div>
      </section>
    </main>
  );
}
