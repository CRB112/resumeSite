import { useLayoutEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from "react-router-dom";

import ParticleBackground from "./components/particles";
import ScrollChevron from "./components/chevron/ScrollChevron";
import Home from "./pages/Home";
import Projects from "./pages/Projects/Projects"
import Achievements  from "./pages/Achievements/Achievements"
import Experience from "./pages/Experience/Experience"

function Pages() {
  const { pathname } = useLocation();
  const navigation = useNavigationType();

  // New pages start at the top; back and forward keep the browser's own position.
  useLayoutEffect(() => {
    if (navigation !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigation]);

  return (
    <>
      {/* Outside the routes, so one particle scene carries over from page to page. */}
      <ParticleBackground page={pathname} />
      <ScrollChevron />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/Projects" element={<Projects />} />
        <Route path="/Achievements" element={<Achievements />} />
        <Route path="/Experience" element={<Experience />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Pages />
    </BrowserRouter>
  );
}
