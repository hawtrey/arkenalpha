import { ConnectAI } from "@/features/landing/ConnectAI";
import { EventLog } from "@/features/landing/EventLog";
import { Hero } from "@/features/landing/Hero";
import { SiteFooter } from "@/features/landing/SiteFooter";
import { SiteHeader } from "@/features/landing/SiteHeader";

export default function App() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <EventLog />
        <ConnectAI />
      </main>
      <SiteFooter />
    </>
  );
}
