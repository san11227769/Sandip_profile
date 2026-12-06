import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Code2,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MoveUpRight,
  Sparkles,
  Youtube,
  Globe2,
} from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { getSkillCategoryIcon } from "@/lib/portfolio-defaults";
import type { SocialLink } from "@/lib/social-links";
import type { PortfolioSiteCopy } from "@/lib/portfolio-defaults";
import type { getPortfolioSettings, getPortfolioSkills } from "@/lib/portfolio-content";
import { services } from "@/lib/portfolio-data";

type Settings = Awaited<ReturnType<typeof getPortfolioSettings>>;
type SkillGroups = Awaited<ReturnType<typeof getPortfolioSkills>>;

const serviceCopyKeys = [
  ["service1Title", "service1Problem", "service1Value", "service1Stack"],
  ["service2Title", "service2Problem", "service2Value", "service2Stack"],
  ["service3Title", "service3Problem", "service3Value", "service3Stack"],
  ["service4Title", "service4Problem", "service4Value", "service4Stack"],
  ["service5Title", "service5Problem", "service5Value", "service5Stack"],
  ["service6Title", "service6Problem", "service6Value", "service6Stack"],
] as const;

const strengthCopyKeys = [
  ["strength1Title", "strength1Text"],
  ["strength2Title", "strength2Text"],
  ["strength3Title", "strength3Text"],
  ["strength4Title", "strength4Text"],
  ["strength5Title", "strength5Text"],
  ["strength6Title", "strength6Text"],
] as const;

const processCopyKeys = [
  ["process1Title", "process1Text", "process1Deliverable"],
  ["process2Title", "process2Text", "process2Deliverable"],
  ["process3Title", "process3Text", "process3Deliverable"],
  ["process4Title", "process4Text", "process4Deliverable"],
] as const;

function getInitials(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
}

export function HeroSection({
  settings,
  copy,
}: {
  settings: Settings;
  copy: PortfolioSiteCopy;
}) {
  const stats = [
    [settings.stat1Value, settings.stat1Label],
    [settings.stat2Value, settings.stat2Label],
    [settings.stat3Value, settings.stat3Label],
    [settings.stat4Value, settings.stat4Label],
  ];

  return (
    <section className="hero-section" id="hero">
      <div className="container hero-layout">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow">
            <span className="status-dot" />
            {settings.heroBadge}
          </div>
          <h1>
            {settings.heroBlackText}{" "}
            <span className="text-highlight">{settings.heroColorText}</span>
          </h1>
          <p className="hero-description">{settings.heroDescription}</p>
          <div className="hero-actions">
            <Link href="/#contact" className="button button-primary button-large">
              {settings.heroPrimaryCta} <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/#projects" className="button button-secondary button-large">
              {settings.heroSecondaryCta} <ArrowDown size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="hero-stats">
            {stats.map(([value, label]) => (
              <div className="stat" key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-glow" />
          <div className="profile-card">
            <div className="profile-card-top">
              <span className="window-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>{copy.heroProfileLabel}</span>
              <Code2 size={16} aria-hidden="true" />
            </div>
            <div className="profile-photo-wrap">
              <Image
                src={settings.profileImageId ? `/api/media/${settings.profileImageId}` : "/images/sandip-profile.jpg"}
                alt={copy.profileImageAlt}
                fill
                priority
                sizes="(max-width: 800px) 82vw, 460px"
              />
              <div className="profile-overlay">
                <span className="available-pill">
                  <span className="status-dot" /> {settings.availabilityText}
                </span>
              </div>
            </div>
            <div className="profile-card-bottom">
              <div>
                <span className="profile-label">{copy.heroCoreTechLabel}</span>
                <div className="profile-tech">
                  {settings.profileTech.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
              <div className="profile-sparkle">
                <Sparkles size={20} aria-hidden="true" />
              </div>
            </div>
          </div>
          <div className="floating-note">
            <span className="floating-note-icon">
              <Check size={17} aria-hidden="true" />
            </span>
            <span>
              <strong>{copy.heroFloatingTitle}</strong>
              <small>{copy.heroFloatingText}</small>
            </span>
          </div>
        </div>
      </div>
      <div className="hero-grid-pattern" aria-hidden="true" />
    </section>
  );
}

export function AboutSection({
  copy,
  skills,
}: {
  copy: PortfolioSiteCopy;
  skills: SkillGroups;
}) {
  return (
    <section className="section section-muted" id="about">
      <div className="container about-layout">
        <div className="section-intro">
          <span className="eyebrow">{copy.aboutEyebrow}</span>
          <h2>{copy.aboutTitle}</h2>
          <p>{copy.aboutParagraphOne}</p>
          <p>{copy.aboutParagraphTwo}</p>
          <div className="about-principles">
            <div>
              <span className="principle-icon"><Sparkles size={17} /></span>
              <span><strong>{copy.productMindsetTitle}</strong><small>{copy.productMindsetText}</small></span>
            </div>
            <div>
              <span className="principle-icon"><Check size={17} /></span>
              <span><strong>{copy.handoffTitle}</strong><small>{copy.handoffText}</small></span>
            </div>
          </div>
        </div>
        <div className="expertise-panel">
          <div className="expertise-heading">
            <div>
              <span className="eyebrow">{copy.expertiseEyebrow}</span>
              <h3>{copy.expertiseTitle}</h3>
            </div>
            <span className="version-pill">{copy.expertiseVersion}</span>
          </div>
          <div className="expertise-grid">
            {skills.map((group) => {
              const Icon = getSkillCategoryIcon(group.icon);
              return (
                <div className="expertise-group" key={group.id}>
                  <div className="expertise-group-title">
                    <Icon size={16} aria-hidden="true" />
                    <h4>{group.title}</h4>
                  </div>
                  <div className="tag-list">
                    {group.skills.map((skill) => (
                      <span className="tag" key={skill.id}>{skill.name}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServicesSection({ copy }: { copy: PortfolioSiteCopy }) {
  return (
    <section className="section" id="services">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">{copy.servicesEyebrow}</span>
          <h2>{copy.servicesTitle}</h2>
          <p>{copy.servicesIntro}</p>
        </div>
        <div className="services-grid">
          {serviceCopyKeys.map(([titleKey, problemKey, valueKey, stackKey], index) => {
            const service = services[index];
            if (!service) return null;
            const Icon = service.icon;
            return (
              <article className="service-card" key={service.title}>
                <div className="service-icon"><Icon size={22} aria-hidden="true" /></div>
                <span className="service-number">0{index + 1}</span>
                <h3>{copy[titleKey]}</h3>
                <p><strong>{copy.serviceChallengeLabel}</strong> {copy[problemKey]}</p>
                <p className="service-value"><strong>{copy.serviceValueLabel}</strong> {copy[valueKey]}</p>
                <div className="service-footer">
                  <span>{copy[stackKey]}</span>
                  <Link href="/#contact" aria-label={`${copy.serviceLinkAriaPrefix} ${copy[titleKey]}`}>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection({ copy }: { copy: PortfolioSiteCopy }) {
  return (
    <section className="section testimonial-section">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">{copy.testimonialsEyebrow}</span>
          <h2>{copy.testimonialsTitle}</h2>
          <p>{copy.testimonialsIntro}</p>
        </div>
        <div className="testimonials-grid">
          <figure className="quote-card">
            <div className="quote-mark">“</div>
            <blockquote>{copy.testimonialOneQuote}</blockquote>
            <figcaption>
              <span className="avatar">{getInitials(copy.testimonialOneName)}</span>
              <span><strong>{copy.testimonialOneName}</strong><small>{copy.testimonialOneRole}</small></span>
            </figcaption>
          </figure>
          <figure className="quote-card">
            <div className="quote-mark">“</div>
            <blockquote>{copy.testimonialTwoQuote}</blockquote>
            <figcaption>
              <span className="avatar avatar-green">{getInitials(copy.testimonialTwoName)}</span>
              <span><strong>{copy.testimonialTwoName}</strong><small>{copy.testimonialTwoRole}</small></span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

export function WhyMeSection({ copy }: { copy: PortfolioSiteCopy }) {
  return (
    <section className="section why-section" id="why-me">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow eyebrow-light">{copy.whyEyebrow}</span>
          <h2>{copy.whyTitle}</h2>
          <p>{copy.whyIntro}</p>
        </div>
        <div className="strengths-grid">
          {strengthCopyKeys.map(([titleKey, textKey], index) => (
            <article className="strength-card" key={titleKey}>
              <span className="strength-number">0{index + 1}</span>
              <h3>{copy[titleKey]}</h3>
              <p>{copy[textKey]}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProcessSection({ copy }: { copy: PortfolioSiteCopy }) {
  return (
    <section className="section section-muted" id="process">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">{copy.processEyebrow}</span>
          <h2>{copy.processTitle}</h2>
          <p>{copy.processIntro}</p>
        </div>
        <div className="process-grid">
          {processCopyKeys.map(([titleKey, textKey, deliverableKey], index) => (
            <article className="process-step" key={titleKey}>
              <div className="process-marker">
                <span>0{index + 1}</span>
                {index < processCopyKeys.length - 1 && <i />}
              </div>
              <h3>{copy[titleKey]}</h3>
              <p>{copy[textKey]}</p>
              <div className="deliverable"><Check size={14} aria-hidden="true" /> {copy[deliverableKey]}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ copy }: { copy: PortfolioSiteCopy }) {
  return (
    <section className="section contact-section" id="contact">
      <div className="container contact-layout">
        <div className="contact-copy">
          <span className="eyebrow eyebrow-light">{copy.contactEyebrow}</span>
          <h2>{copy.contactTitle}</h2>
          <p>{copy.contactIntro}</p>
          <a className="contact-email" href={`mailto:${copy.contactEmail}`}>
            <span><Mail size={18} aria-hidden="true" /></span>
            <span><small>{copy.contactDirectEmailLabel}</small><strong>{copy.contactEmail}</strong></span>
            <MoveUpRight size={16} aria-hidden="true" />
          </a>
          <div className="contact-availability">
            <span className="status-dot" />
            {copy.contactAvailability}
          </div>
        </div>
        <ContactForm copy={copy} />
      </div>
    </section>
  );
}

const socialIcons = {
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
  website: Globe2,
} as const;

export function SiteFooter({
  copy,
  socialLinks,
}: {
  copy: PortfolioSiteCopy;
  socialLinks: SocialLink[];
}) {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <Link href="/" className="brand footer-brand" aria-label={copy.homeLinkAriaLabel}>
          <span className="brand-mark">{copy.brandMark}</span>
          <span className="brand-copy">
            <strong>{copy.brandName}</strong>
            <small>{copy.brandRole}</small>
          </span>
        </Link>
        <nav className="footer-nav" aria-label={copy.footerNavAriaLabel}>
          <Link href="/#about">{copy.footerAboutLabel}</Link>
          <Link href="/#services">{copy.footerServicesLabel}</Link>
          <Link href="/#projects">{copy.footerProjectsLabel}</Link>
          <Link href="/#process">{copy.footerProcessLabel}</Link>
          <Link href="/#contact">{copy.footerContactLabel}</Link>
        </nav>
        <div className="social-links">
          {socialLinks.map(({ id, label, url, icon }) => {
            const Icon = socialIcons[icon];
            return (
              <a key={id} href={url} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                <Icon size={18} aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {copy.brandName} {copy.footerCopyright}</span>
        <span>{copy.footerCredit}</span>
      </div>
    </footer>
  );
}
