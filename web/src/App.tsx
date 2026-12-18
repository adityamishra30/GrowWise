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
import { Learn } from "./pages/Learn";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Verify } from "./pages/Verify";
import { Profile } from "./pages/Profile";
import { Privacy, Terms, About, DataSources, Disclaimer } from "./pages/StaticPages";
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
