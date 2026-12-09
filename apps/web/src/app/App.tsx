import { AccountButton } from "@/features/auth/AccountButton";
import { AuthDialog } from "@/features/auth/AuthDialog";
import { useAuth } from "@/features/auth/useAuth";
import { ConnectAI } from "@/features/landing/ConnectAI";
import { EventLog } from "@/features/landing/EventLog";
import { Hero } from "@/features/landing/Hero";
import { SiteFooter } from "@/features/landing/SiteFooter";
import { SiteHeader } from "@/features/landing/SiteHeader";

export default function App() {
  const auth = useAuth();
  const canSignUp = auth.available && !auth.email;
  return (
    <>
      <SiteHeader
        account={
          <AccountButton
            available={auth.available}
            email={auth.email}
            onSignIn={() => auth.open("sign-in")}
            onSignOut={auth.signOut}
          />
        }
      />
      <main>
        <Hero onCreateAccount={canSignUp ? () => auth.open("sign-up") : undefined} />
        <EventLog />
        <ConnectAI />
      </main>
      <SiteFooter />
      {auth.mode && (
        <AuthDialog key={auth.mode} mode={auth.mode} onMode={auth.open} onClose={auth.close} />
      )}
    </>
  );
}
