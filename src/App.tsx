import { Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { PrefsProvider } from "./hooks/prefs";
import { About } from "./pages/About"; import { CaseStudy } from "./pages/CaseStudy"; import { Contact } from "./pages/Contact"; import { Experience } from "./pages/Experience";
import { Home } from "./pages/Home"; import { NotFound } from "./pages/NotFound"; import { Projects } from "./pages/Projects"; import { Research } from "./pages/Research"; import { Resume } from "./pages/Resume"; import { Summon } from "./pages/Summon";
export const App = () => <PrefsProvider><Routes><Route element={<Layout />}>
  <Route index element={<Home />} /><Route path="about" element={<About />} /><Route path="projects" element={<Projects />} /><Route path="projects/:slug" element={<CaseStudy />} />
  <Route path="experience" element={<Experience />} /><Route path="research" element={<Research />} /><Route path="resume" element={<Resume />} /><Route path="summon" element={<Summon />} /><Route path="contact" element={<Contact />} /><Route path="*" element={<NotFound />} />
</Route></Routes></PrefsProvider>;
