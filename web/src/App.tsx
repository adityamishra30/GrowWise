import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./store/theme";
import { AuthProvider } from "./store/auth";
import { Layout } from "./components/Layout";
import { ScrollToTop } from "./components/ScrollToTop";
import { ProtectedRoute } from "./components/ProtectedRoute";

import { Home } from "./pages/Home";
import { Compare } from "./pages/Compare";
import { FdCalculator } from "./pages/calculators/FdCalculator";
import { RdCalculator } from "./pages/calculators/RdCalculator";
import { SipCalculator } from "./pages/calculators/SipCalculator";
import { LumpsumCalculator } from "./pages/calculators/LumpsumCalculator";
import { PpfCalculator } from "./pages/calculators/PpfCalculator";
import { RealReturns } from "./pages/RealReturns";
import { Inflation } from "./pages/Inflation";
import { Rates } from "./pages/Rates";
import { Advisor } from "./pages/Advisor";
import { Learn } from "./pages/Learn";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Verify } from "./pages/Verify";
import { Profile } from "./pages/Profile";
import { Privacy, Terms, About, DataSources, Disclaimer } from "./pages/StaticPages";
import { ComingSoon } from "./pages/ComingSoon";
import { NotFound } from "./pages/NotFound";

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="compare" element={<Compare />} />
              <Route path="calculators/fd" element={<FdCalculator />} />
              <Route path="calculators/rd" element={<RdCalculator />} />
              <Route path="calculators/sip" element={<SipCalculator />} />
              <Route path="calculators/lumpsum" element={<LumpsumCalculator />} />
              <Route path="calculators/ppf" element={<PpfCalculator />} />
              <Route path="real-returns" element={<RealReturns />} />
              <Route path="inflation" element={<Inflation />} />
              <Route path="rates" element={<Rates />} />
              <Route path="advisor" element={<Advisor />} />
              <Route path="learn" element={<Learn />} />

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

              {/* Additional Calculators on Roadmap */}
              <Route path="calculators" element={<ComingSoon title="Calculators Live Directory" />} />
              <Route path="calculators/nsc" element={<ComingSoon title="NSC & Post Office Calculator" />} />
              <Route path="calculators/scss" element={<ComingSoon title="Senior Citizen Savings Scheme (SCSS)" />} />
              <Route path="calculators/step-up-sip" element={<ComingSoon title="Step-Up SIP Corpus Builder" />} />
              <Route path="calculators/elss" element={<ComingSoon title="ELSS Tax Saver Mutual Fund" />} />
              <Route path="calculators/nps" element={<ComingSoon title="National Pension System (NPS Tier-1)" />} />
              <Route path="calculators/sgb" element={<ComingSoon title="Sovereign Gold Bonds (SGB)" />} />
              <Route path="calculators/bonds" element={<ComingSoon title="Corporate & Government Bonds" />} />
              <Route path="calculators/swp" element={<ComingSoon title="Systematic Withdrawal Plan (SWP)" />} />
              <Route path="cagr-xirr" element={<ComingSoon title="CAGR / XIRR Diagnostics" />} />
              <Route path="goals" element={<ComingSoon title="Financial Goal Planner" />} />

              {/* Catch-all 404 Route */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
