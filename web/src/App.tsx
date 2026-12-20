import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./store/theme";
import { AuthProvider } from "./store/auth";
import { Layout } from "./components/Layout";
import { ScrollToTop } from "./components/ScrollToTop";
import { RouteSeo } from "./lib/seo";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Home } from "./pages/Home";

const Compare = lazy(() => import("./pages/Compare").then((m) => ({ default: m.Compare })));
const FdCalculator = lazy(() =>
  import("./pages/calculators/FdCalculator").then((m) => ({ default: m.FdCalculator }))
);
const RdCalculator = lazy(() =>
  import("./pages/calculators/RdCalculator").then((m) => ({ default: m.RdCalculator }))
);
const SipCalculator = lazy(() =>
  import("./pages/calculators/SipCalculator").then((m) => ({ default: m.SipCalculator }))
);
const LumpsumCalculator = lazy(() =>
  import("./pages/calculators/LumpsumCalculator").then((m) => ({ default: m.LumpsumCalculator }))
);
const PpfCalculator = lazy(() =>
  import("./pages/calculators/PpfCalculator").then((m) => ({ default: m.PpfCalculator }))
);
const RealReturns = lazy(() =>
  import("./pages/RealReturns").then((m) => ({ default: m.RealReturns }))
);
const GoalPlanner = lazy(() =>
  import("./pages/GoalPlanner").then((m) => ({ default: m.GoalPlanner }))
);
const Inflation = lazy(() => import("./pages/Inflation").then((m) => ({ default: m.Inflation })));
const Rates = lazy(() => import("./pages/Rates").then((m) => ({ default: m.Rates })));
const Learn = lazy(() => import("./pages/Learn").then((m) => ({ default: m.Learn })));
const Methodology = lazy(() =>
  import("./pages/Methodology").then((m) => ({ default: m.Methodology }))
);
const Login = lazy(() => import("./pages/Login").then((m) => ({ default: m.Login })));
const Register = lazy(() => import("./pages/Register").then((m) => ({ default: m.Register })));
const Verify = lazy(() => import("./pages/Verify").then((m) => ({ default: m.Verify })));
const Profile = lazy(() => import("./pages/Profile").then((m) => ({ default: m.Profile })));
const Privacy = lazy(() => import("./pages/StaticPages").then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import("./pages/StaticPages").then((m) => ({ default: m.Terms })));
const About = lazy(() => import("./pages/StaticPages").then((m) => ({ default: m.About })));
const DataSources = lazy(() =>
  import("./pages/StaticPages").then((m) => ({ default: m.DataSources }))
);
const Disclaimer = lazy(() =>
  import("./pages/StaticPages").then((m) => ({ default: m.Disclaimer }))
);
const NotFound = lazy(() => import("./pages/NotFound").then((m) => ({ default: m.NotFound })));

const RouteFallback: React.FC = () => (
  <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite">
    <div className="flex items-center gap-3 text-sm font-medium text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-primary" />
      <span>Loading...</span>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <RouteSeo />
          <ErrorBoundary>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="compare" element={<Compare />} />
                <Route path="calculators/fd" element={<FdCalculator />} />
                <Route path="calculators/rd" element={<RdCalculator />} />
                <Route path="calculators/sip" element={<SipCalculator />} />
                <Route path="calculators/lumpsum" element={<LumpsumCalculator />} />
                <Route path="calculators/ppf" element={<PpfCalculator />} />
                <Route path="goal-planner" element={<GoalPlanner />} />
                <Route path="real-returns" element={<RealReturns />} />
                <Route path="inflation" element={<Inflation />} />
                <Route path="rates" element={<Rates />} />
                <Route path="learn" element={<Learn />} />
                <Route path="methodology" element={<Methodology />} />

                {/* Authentication & Profile */}
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
                <Route path="verify" element={<Verify />} />
                <Route
                  path="profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                {/* Legal & Statutory Pages */}
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="about" element={<About />} />
                <Route path="data-sources" element={<DataSources />} />
                <Route path="disclaimer" element={<Disclaimer />} />

                {/* Catch-all 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Route>
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
