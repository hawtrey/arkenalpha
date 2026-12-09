import { LazyMotion, MotionConfig } from "motion/react";
import { lazy, Suspense, useEffect } from "react";
import { Toaster, toast } from "sonner";
import { AccountButton } from "@/features/auth/AccountButton";
import { useAuth } from "@/features/auth/useAuth";
import { AppPreview } from "@/features/landing/AppPreview";
import { Capabilities } from "@/features/landing/Capabilities";
import { ConnectAI } from "@/features/landing/ConnectAI";
import { EventLog } from "@/features/landing/EventLog";
import { Faq } from "@/features/landing/Faq";
import { FinalCta } from "@/features/landing/FinalCta";
import { Hero } from "@/features/landing/Hero";
import { HowItWorks } from "@/features/landing/HowItWorks";
import { NotFound } from "@/features/landing/NotFound";
import { SiteFooter } from "@/features/landing/SiteFooter";
import { SiteHeader } from "@/features/landing/SiteHeader";
import { ROUTES, usePath } from "./route";

const loadDashboard = () => import("@/features/dashboard/Dashboard");
const loadMotion = () => import("@/lib/motion-features").then((mod) => mod.default);
const loadAuth = () => import("@/features/auth/AuthPage");
const Dashboard = lazy(() => loadDashboard().then((m) => ({ default: m.Dashboard })));
const AuthPage = lazy(() => loadAuth().then((m) => ({ default: m.AuthPage })));
const TermsPage = lazy(() =>
  import("@/features/legal/TermsPage").then((m) => ({ default: m.TermsPage })),
);
const PrivacyPage = lazy(() =>
  import("@/features/legal/PrivacyPage").then((m) => ({ default: m.PrivacyPage })),
);

const LEGAL_LINKS = [
  { href: ROUTES.terms, label: "Términos de uso" },
  { href: ROUTES.privacy, label: "Privacidad" },
] as const;

const AUTH_LINKS = {
  home: ROUTES.home,
  signIn: ROUTES.signIn,
  signUp: ROUTES.signUp,
  terms: ROUTES.terms,
  privacy: ROUTES.privacy,
};

function authEntry(path: string, recovering: boolean) {
  if (recovering) return "new-password";
  return path === ROUTES.signIn ? "sign-in" : "sign-up";
}

function Pages() {
  const auth = useAuth();
  const [path, navigate] = usePath();
  const signedIn = auth.email !== null;
  const signOut = async () => {
    await auth.signOut();
    toast("Has cerrado la sesión.");
  };
  const inPanel = path === ROUTES.dashboard || path.startsWith(`${ROUTES.dashboard}/`);
  const onAuthPage = path === ROUTES.signIn || path === ROUTES.signUp;
  const { recovering } = auth;

  useEffect(() => {
    if (recovering && path !== ROUTES.signIn) navigate(ROUTES.signIn, true);
    else if (onAuthPage && auth.ready && signedIn && !recovering) navigate(ROUTES.dashboard, true);
    if (inPanel && auth.ready && !signedIn) navigate(ROUTES.home, true);
  }, [path, inPanel, onAuthPage, signedIn, recovering, auth.ready, navigate]);

  // Descarga por adelantado la pantalla que probablemente se abra después.
  useEffect(() => {
    if (!auth.ready) return;
    if (signedIn) void loadDashboard();
    else if (auth.available) void loadAuth();
  }, [auth.ready, auth.available, signedIn]);

  if (inPanel) {
    return (
      auth.email && (
        <Dashboard
          path={path}
          email={auth.email}
          provider={auth.provider}
          homeHref={ROUTES.home}
          onNavigate={navigate}
          onSignOut={signOut}
        />
      )
    );
  }

  if (onAuthPage) {
    const entry = authEntry(path, recovering);
    return (
      <AuthPage
        key={entry}
        entry={entry}
        links={AUTH_LINKS}
        onNavigate={navigate}
        onPasswordSaved={auth.endRecovery}
      />
    );
  }

  function page() {
    if (path === ROUTES.terms) return <TermsPage />;
    if (path === ROUTES.privacy) return <PrivacyPage />;
    if (path !== ROUTES.home) return <NotFound homeHref={ROUTES.home} />;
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
            onSignIn={() => navigate(ROUTES.signIn)}
            onAccount={() => navigate(ROUTES.dashboard)}
            onSignOut={signOut}
          />
        }
      />
      <main id="contenido" tabIndex={-1} className="outline-none">
        {page()}
      </main>
      <SiteFooter links={LEGAL_LINKS} />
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
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotion} strict>
        <Suspense fallback={null}>
          <Pages />
        </Suspense>
        <Toaster theme="dark" style={TOAST_STYLE} />
      </LazyMotion>
    </MotionConfig>
  );
}
