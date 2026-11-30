import { useState } from 'react';
import { ScrollProgress } from './components/ScrollProgress';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Lab3DSection } from './components/Lab3DSection';
import {
  FullViewport3DExperience,
  type ExperienceMode,
} from './components/FullViewport3DExperience';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { SkillsSection } from './components/SkillsSection';
import { StudioSection } from './components/StudioSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export default function App() {
  const [experienceMode, setExperienceMode] = useState<ExperienceMode | null>(null);

  return (
    <div className="min-h-screen bg-[#FCFBF9] text-[#18181B]">
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <AboutSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
        <StudioSection />
        <Lab3DSection
          paused={experienceMode !== null}
          onOpenLab={() => setExperienceMode('lab')}
          onOpenGame={() => setExperienceMode('game')}
        />
        <ContactSection />
      </main>
      <Footer />
      {experienceMode !== null && (
        <FullViewport3DExperience
          mode={experienceMode}
          onModeChange={setExperienceMode}
          onClose={() => setExperienceMode(null)}
        />
      )}
    </div>
  );
}
