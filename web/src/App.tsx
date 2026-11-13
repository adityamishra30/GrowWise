import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./store/theme";
import { Layout } from "./components/Layout";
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
import { Privacy, Terms, About, DataSources } from "./pages/StaticPages";

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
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
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="about" element={<About />} />
            <Route path="data-sources" element={<DataSources />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
