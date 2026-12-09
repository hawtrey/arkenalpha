import { useEffect } from "react";
import { Toaster, toast } from "sonner";
import { AccountButton } from "@/features/auth/AccountButton";
import { AuthDialog } from "@/features/auth/AuthDialog";
import { SignUpPage } from "@/features/auth/SignUpPage";
import { useAuth } from "@/features/auth/useAuth";
import { Dashboard } from "@/features/dashboard/Dashboard";
import { AppPreview } from "@/features/landing/AppPreview";
import { Capabilities } from "@/features/landing/Capabilities";
import { ConnectAI } from "@/features/landing/ConnectAI";
import { EventLog } from "@/features/landing/EventLog";
import { Faq } from "@/features/landing/Faq";
import { FinalCta } from "@/features/landing/FinalCta";
import { Hero } from "@/features/landing/Hero";
import { HowItWorks } from "@/features/landing/HowItWorks";
import { SiteFooter } from "@/features/landing/SiteFooter";
import { SiteHeader } from "@/features/landing/SiteHeader";
import { PrivacyPage } from "@/features/legal/PrivacyPage";
import { TermsPage } from "@/features/legal/TermsPage";
import { ROUTES, usePath } from "./route";

const LEGAL_LINKS = [
  { href: ROUTES.terms, label: "Términos de uso" },
  { href: ROUTES.privacy, label: "Privacidad" },
] as const;

function Pages() {
  const auth = useAuth();
  const [path, navigate] = usePath();
  const signedIn = auth.email !== null;
  const signOut = async () => {
    await auth.signOut();
    toast("Has cerrado la sesión.");
  };
  const inPanel = path === ROUTES.dashboard || path.startsWith(`${ROUTES.dashboard}/`);

  useEffect(() => {
    if (path === ROUTES.signUp && signedIn) navigate(ROUTES.home, true);
    if (inPanel && auth.ready && !signedIn) navigate(ROUTES.home, true);
  }, [path, inPanel, signedIn, auth.ready, navigate]);

  const dialog = auth.mode && (
    <AuthDialog key={auth.mode} mode={auth.mode} onMode={auth.open} onClose={auth.close} />
  );

  if (inPanel) {
    return (
      auth.email && (
        <>
          <Dashboard
            path={path}
            email={auth.email}
            provider={auth.provider}
            homeHref={ROUTES.home}
            onNavigate={navigate}
            onSignOut={signOut}
          />
          {dialog}
        </>
      )
    );
  }

  if (path === ROUTES.signUp) {
    return (
      <>
        <SignUpPage
          onSignIn={() => auth.open("sign-in")}
          homeHref={ROUTES.home}
          termsHref={ROUTES.terms}
          privacyHref={ROUTES.privacy}
        />
        {dialog}
      </>
    );
  }

  function page() {
    if (path === ROUTES.terms) return <TermsPage />;
    if (path === ROUTES.privacy) return <PrivacyPage />;
    const onCreateAccount = auth.available && !signedIn ? () => navigate(ROUTES.signUp) : undefined;
    const onOpenAccount = signedIn ? () => navigate(ROUTES.dashboard) : undefined;
    return (
      <>
        <Hero onCreateAccount={onCreateAccount} onOpenAccount={onOpenAccount} />
        <AppPreview />
        <HowItWorks />
        <EventLog />
        <Capabilities />
        <ConnectAI />
        <Faq />
        <FinalCta onCreateAccount={onCreateAccount} onOpenAccount={onOpenAccount} />
      </>
    );
  }

  return (
    <>
      <SiteHeader
        account={
          <AccountButton
            available={auth.available}
            email={auth.email}
            onSignIn={() => auth.open("sign-in")}
            onAccount={() => navigate(ROUTES.dashboard)}
            onSignOut={signOut}
          />
        }
      />
      <main>{page()}</main>
      <SiteFooter links={LEGAL_LINKS} />
      {dialog}
    </>
  );
}

const TOAST_STYLE = {
  "--normal-bg": "var(--color-surface)",
  "--normal-border": "var(--color-line)",
  "--normal-text": "var(--color-ink)",
} as React.CSSProperties;

export default function App() {
  return (
    <>
      <Pages />
      <Toaster theme="dark" style={TOAST_STYLE} />
    </>
  );
}
