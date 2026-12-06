import { SiteHeader } from "@/components/site-header";
import {
  AboutSection,
  ContactSection,
  HeroSection,
  ProcessSection,
  ServicesSection,
  SiteFooter,
  TestimonialsSection,
  WhyMeSection,
} from "@/components/portfolio-sections";
import { ProjectGallery } from "@/components/project-gallery";
import {
  getPortfolioProjects,
  getPortfolioSettings,
  getPortfolioSocialLinks,
  getPortfolioSkills,
  getSiteCopy,
} from "@/lib/portfolio-content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, skills, projects, copy, socialLinks] = await Promise.all([
    getPortfolioSettings(),
    getPortfolioSkills(),
    getPortfolioProjects(),
    getSiteCopy(),
    getPortfolioSocialLinks(),
  ]);

  return (
    <>
      <SiteHeader copy={copy} />
      <main>
        <HeroSection settings={settings} copy={copy} />
        <AboutSection copy={copy} skills={skills} />
        <ServicesSection copy={copy} />
        <ProjectGallery projects={projects} copy={copy} />
        <TestimonialsSection copy={copy} />
        <WhyMeSection copy={copy} />
        <ProcessSection copy={copy} />
        <ContactSection copy={copy} />
      </main>
      <SiteFooter copy={copy} socialLinks={socialLinks} />
    </>
  );
}
