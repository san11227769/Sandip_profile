"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  ImagePlus,
  Inbox,
  Layers3,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Save,
  Share2,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  ContactSubmission,
  Project as ProjectRecord,
  Skill,
  SkillCategory,
  SiteSettings,
} from "@prisma/client";
import {
  defaultSiteSettings,
  siteCopyFields,
  type PortfolioSiteCopy,
} from "@/lib/portfolio-defaults";
import type { SocialLink } from "@/lib/social-links";

type CategoryRecord = SkillCategory & { skills: Skill[] };
type SocialLinkDraft = Omit<SocialLink, "id"> & { id?: string };
type ProjectRecordWithImage = ProjectRecord & {
  image: { id: string; fileName: string } | null;
};
type MediaAsset = { id: string; fileName: string; mimeType: string; size: number };
type Section = "overview" | "submissions" | "site" | "skills" | "projects" | "social";
type ProjectDraft = {
  id?: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  problem: string;
  solution: string;
  results: string;
  technologies: string;
  filter: "Web apps" | "E-commerce" | "Corporate";
  imageAlt: string;
  imageId: string | null;
  fallbackImage: string;
  published: boolean;
  sortOrder: number;
};

const navigation: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "submissions", label: "Submissions", icon: Inbox },
  { id: "site", label: "Site content", icon: Layers3 },
  { id: "skills", label: "Skills", icon: Eye },
  { id: "projects", label: "Projects & images", icon: ImagePlus },
  { id: "social", label: "Footer social links", icon: Share2 },
];

const emptySocialLink: SocialLinkDraft = { label: "", url: "", icon: "website" };

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  let body: { error?: string } & Record<string, unknown>;
  try {
    body = (await response.json()) as typeof body;
  } catch {
    throw new Error("The server returned an invalid response.");
  }
  if (!response.ok) throw new Error(body.error ?? "The request could not be completed.");
  return body as T;
}

function projectToDraft(project?: ProjectRecordWithImage, sortOrder = 0): ProjectDraft {
  return project
    ? {
        id: project.id,
        slug: project.slug,
        title: project.title,
        category: project.category,
        summary: project.summary,
        problem: project.problem,
        solution: project.solution,
        results: project.results.join("\n"),
        technologies: project.technologies.join("\n"),
        filter: project.filter as ProjectDraft["filter"],
        imageAlt: project.imageAlt,
        imageId: project.imageId,
        fallbackImage: project.fallbackImage,
        published: project.published,
        sortOrder: project.sortOrder,
      }
    : {
        slug: "",
        title: "",
        category: "Web app / SaaS",
        summary: "",
        problem: "",
        solution: "",
        results: "",
        technologies: "",
        filter: "Web apps",
        imageAlt: "",
        imageId: null,
        fallbackImage: "/images/insightpro-dashboard.jpg",
        published: true,
        sortOrder,
      };
}

function lines(value: string) {
  return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

export function AdminConsole() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings as SiteSettings);
  const [copy, setCopy] = useState<PortfolioSiteCopy | null>(null);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecordWithImage[]>([]);
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [socialDraft, setSocialDraft] = useState<SocialLinkDraft>(emptySocialLink);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProjectDraft>(projectToDraft());
  const [newCategory, setNewCategory] = useState("");
  const [newSkills, setNewSkills] = useState<Record<string, string>>({});
  const [categoryIcon, setCategoryIcon] = useState("Code2");
  const [copySearch, setCopySearch] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId),
    [projects, selectedProjectId],
  );
  const copyGroups = useMemo(() => {
    const query = copySearch.trim().toLocaleLowerCase();
    return groupFields(siteCopyFields)
      .map((group) => ({
        ...group,
        fields: group.fields.filter((field) =>
          !query || `${field.label} ${field.key} ${group.label}`.toLocaleLowerCase().includes(query),
        ),
      }))
      .filter((group) => group.fields.length > 0);
  }, [copySearch]);

  const loadContent = useCallback(async () => {
    const [content, skillData, projectData, submissionData, socialData] = await Promise.all([
      requestJson<{ settings: SiteSettings; copy: PortfolioSiteCopy }>("/api/admin/content"),
      requestJson<{ categories: CategoryRecord[] }>("/api/admin/skills"),
      requestJson<{ records: ProjectRecordWithImage[] }>("/api/admin/projects"),
      requestJson<{ records: ContactSubmission[] }>("/api/admin/submissions"),
      requestJson<{ links: SocialLink[] }>("/api/admin/social-links"),
    ]);
    setSettings(content.settings);
    setCopy(content.copy);
    setCategories(skillData.categories);
    setProjects(projectData.records);
    setSubmissions(submissionData.records);
    setSocialLinks(socialData.links);
    setSelectedProjectId((current) =>
      current && projectData.records.some((project) => project.id === current)
        ? current
        : projectData.records[0]?.id ?? null,
    );
    setDraft((current) => {
      if (current.id && projectData.records.some((project) => project.id === current.id)) {
        return current;
      }
      return projectToDraft(projectData.records[0]);
    });
  }, []);

  useEffect(() => {
    let active = true;
    requestJson<{ authenticated: boolean }>("/api/admin/session")
      .then(({ authenticated: hasSession }) => {
        if (!active) return;
        setAuthenticated(hasSession);
        if (hasSession) {
          void loadContent().catch((reason: unknown) => {
            if (active) setError(reason instanceof Error ? reason.message : "Could not load admin content.");
          });
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setAuthenticated(false);
          setError(reason instanceof Error ? reason.message : "Could not check the admin session.");
        }
      });
    return () => {
      active = false;
    };
  }, [loadContent]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestJson("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      setAuthenticated(true);
      setPassword("");
      await loadContent();
      setNotice("Signed in successfully.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError("");
    try {
      await requestJson("/api/admin/logout", { method: "POST" });
      setAuthenticated(false);
      setCategories([]);
      setProjects([]);
      setSubmissions([]);
      setNotice("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out.");
    } finally {
      setBusy(false);
    }
  }

  async function refreshSubmissions() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { records } = await requestJson<{ records: ContactSubmission[] }>("/api/admin/submissions");
      setSubmissions(records);
      setNotice("Submissions refreshed.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load submissions.");
    } finally {
      setBusy(false);
    }
  }

  async function saveSocialLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestJson("/api/admin/social-links", {
        method: socialDraft.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(socialDraft),
      });
      await loadContent();
      setSocialDraft(emptySocialLink);
      setNotice(socialDraft.id ? "Social link updated." : "Social link added.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save the social link.");
    } finally {
      setBusy(false);
    }
  }

  async function removeSocialLink(id: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestJson("/api/admin/social-links", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (socialDraft.id === id) setSocialDraft(emptySocialLink);
      await loadContent();
      setNotice("Social link deleted.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete the social link.");
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestJson("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: {
            heroBadge: settings.heroBadge,
            heroBlackText: settings.heroBlackText,
            heroColorText: settings.heroColorText,
            heroDescription: settings.heroDescription,
            heroPrimaryCta: settings.heroPrimaryCta,
            heroSecondaryCta: settings.heroSecondaryCta,
            availabilityText: settings.availabilityText,
            profileImageId: settings.profileImageId,
            profileTech: lines(settings.profileTech.join("\n")),
            stat1Value: settings.stat1Value,
            stat1Label: settings.stat1Label,
            stat2Value: settings.stat2Value,
            stat2Label: settings.stat2Label,
            stat3Value: settings.stat3Value,
            stat3Label: settings.stat3Label,
            stat4Value: settings.stat4Value,
            stat4Label: settings.stat4Label,
          },
        }),
      });
      setNotice("Hero content and profile image saved.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save hero content.");
    } finally {
      setBusy(false);
    }
  }

  async function saveCopy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!copy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestJson("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ copy }),
      });
      setNotice("Site copy saved.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save site copy.");
    } finally {
      setBusy(false);
    }
  }

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestJson("/api/admin/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newCategory,
          icon: categoryIcon,
          sortOrder: categories.length,
          visible: true,
        }),
      });
      setNewCategory("");
      await loadContent();
      setNotice("Skill category added.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add the skill category.");
    } finally {
      setBusy(false);
    }
  }

  async function updateCategory(
    category: CategoryRecord,
    values: Partial<Pick<SkillCategory, "title" | "icon" | "visible" | "sortOrder">>,
  ) {
    setBusy(true);
    setError("");
    try {
      await requestJson(`/api/admin/skills/categories/${category.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      await loadContent();
      setNotice("Skill category updated.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update the category.");
    } finally {
      setBusy(false);
    }
  }

  async function removeCategory(category: CategoryRecord) {
    if (!window.confirm(`Delete "${category.title}" and all its skills?`)) return;
    setBusy(true);
    setError("");
    try {
      await requestJson(`/api/admin/skills/categories/${category.id}`, { method: "DELETE" });
      await loadContent();
      setNotice("Skill category deleted.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete the category.");
    } finally {
      setBusy(false);
    }
  }

  async function addSkill(event: FormEvent<HTMLFormElement>, categoryId: string) {
    event.preventDefault();
    const name = newSkills[categoryId]?.trim();
    if (!name) return;
    setBusy(true);
    setError("");
    try {
      await requestJson("/api/admin/skills", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId, name }),
      });
      setNewSkills((current) => ({ ...current, [categoryId]: "" }));
      await loadContent();
      setNotice("Skill added.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add the skill.");
    } finally {
      setBusy(false);
    }
  }

  async function updateSkill(skill: Skill, values: Partial<Pick<Skill, "name" | "visible">>) {
    setBusy(true);
    setError("");
    try {
      await requestJson(`/api/admin/skills/${skill.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      await loadContent();
      setNotice("Skill updated.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update the skill.");
    } finally {
      setBusy(false);
    }
  }

  async function removeSkill(skill: Skill) {
    if (!window.confirm(`Delete "${skill.name}"?`)) return;
    setBusy(true);
    setError("");
    try {
      await requestJson(`/api/admin/skills/${skill.id}`, { method: "DELETE" });
      await loadContent();
      setNotice("Skill deleted.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete the skill.");
    } finally {
      setBusy(false);
    }
  }

  function updateDraft<K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function saveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const missingFields = [
      { label: "URL slug", value: draft.slug },
      { label: "Project title", value: draft.title },
      { label: "Category label", value: draft.category },
      { label: "Summary", value: draft.summary },
      { label: "Image description (alt text)", value: draft.imageAlt },
      { label: "Client challenge", value: draft.problem },
      { label: "Work & solution", value: draft.solution },
    ]
      .filter(({ value }) => value.trim().length < 2)
      .map(({ label }) => label);
    if (missingFields.length) {
      setError(`Complete these project fields before saving: ${missingFields.join(", ")}.`);
      return;
    }
    setBusy(true);
    const payload = {
      ...draft,
      results: lines(draft.results),
      technologies: lines(draft.technologies),
      imageId: draft.imageId,
    };
    try {
      const endpoint = draft.id ? `/api/admin/projects/${draft.id}` : "/api/admin/projects";
      await requestJson(endpoint, {
        method: draft.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      await loadContent();
      setNotice(draft.id ? "Project changes saved." : "Project added.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save the project.");
    } finally {
      setBusy(false);
    }
  }

  async function removeProject() {
    if (!selectedProject) return;
    if (!window.confirm(`Delete "${selectedProject.title}"? This removes its public case study.`)) return;
    setBusy(true);
    setError("");
    try {
      await requestJson(`/api/admin/projects/${selectedProject.id}`, { method: "DELETE" });
      setSelectedProjectId(null);
      setDraft(projectToDraft());
      await loadContent();
      setNotice("Project deleted.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete the project.");
    } finally {
      setBusy(false);
    }
  }

  if (authenticated === null) {
    return <div className="admin-loading" role="status">Checking your admin session…</div>;
  }

  if (!authenticated) {
    return (
      <div className="admin-login-wrap">
        <form className="admin-login-card" onSubmit={login}>
          <div className="admin-brand-mark">S.</div>
          <p className="admin-kicker">Private area</p>
          <h2>Sign in to your portfolio.</h2>
          <p className="admin-muted">Manage the live site content, skills, projects, and images.</p>
          {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
          <label className="admin-field">
            Email
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="admin-field">
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button className="admin-primary-button" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="admin-setup-note">
            First time here? Set ADMIN_EMAIL and ADMIN_PASSWORD in your local .env file, then run <code>npm run admin:create</code>.
          </p>
          <Link className="admin-public-link" href="/">Return to portfolio <ArrowUpRight size={14} /></Link>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/">
          <span className="admin-brand-mark">S.</span>
          <span><strong>Portfolio CMS</strong><small>Sandip · Admin</small></span>
        </Link>
        <p className="admin-sidebar-label">Workspace</p>
        <nav className="admin-nav" aria-label="Admin sections">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              className={activeSection === id ? "admin-nav-item active" : "admin-nav-item"}
              type="button"
              key={id}
              onClick={() => {
                setActiveSection(id);
                setError("");
                setNotice("");
                if (id === "submissions") void refreshSubmissions();
              }}
            >
              <Icon size={17} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link href="/" target="_blank" rel="noreferrer">View live portfolio <ArrowUpRight size={14} /></Link>
          <button type="button" onClick={logout} disabled={busy}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-kicker">Portfolio management</p>
            <h1>{navigation.find((item) => item.id === activeSection)?.label}</h1>
          </div>
          <span className="admin-live-pill"><span /> Live site</span>
        </header>
        {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
        {notice && <p className="admin-alert admin-alert-success" role="status">{notice}</p>}

        {activeSection === "overview" && (
          <section className="admin-overview">
            <div className="admin-welcome-card">
              <span className="admin-welcome-icon"><LayoutDashboard size={20} /></span>
              <div>
                <p className="admin-kicker">Your content, your control</p>
                <h2>Keep your portfolio up to date.</h2>
                <p>Edit the hero, organize skills, update project case studies, and replace images without touching the public layout.</p>
              </div>
            </div>
            <div className="admin-stats-grid">
              <article><span>Skill categories</span><strong>{categories.length}</strong><small>Visible and hidden groups</small></article>
              <article><span>Portfolio projects</span><strong>{projects.length}</strong><small>{projects.filter((project) => project.published).length} currently published</small></article>
              <article><span>Public images</span><strong>{projects.filter((project) => project.imageId).length + Number(Boolean(settings.profileImageId))}</strong><small>Stored with PostgreSQL</small></article>
            </div>
            <div className="admin-quick-actions">
              <button type="button" onClick={() => setActiveSection("site")}><Layers3 size={17} /> Edit hero & site copy</button>
              <button type="button" onClick={() => setActiveSection("skills")}><Eye size={17} /> Manage skill categories</button>
              <button type="button" onClick={() => { setActiveSection("projects"); setSelectedProjectId(null); setDraft(projectToDraft(undefined, projects.length)); }}><Plus size={17} /> Add a project</button>
            </div>
          </section>
        )}

        {activeSection === "submissions" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <p className="admin-kicker">Contact inbox</p>
                <h2>Submitted project forms</h2>
              </div>
              <button
                type="button"
                className="admin-outline-button"
                onClick={() => void refreshSubmissions()}
                disabled={busy}
              >
                {busy ? "Refreshing…" : "Refresh"}
              </button>
            </div>
            <p className="admin-muted">{submissions.length} submission{submissions.length === 1 ? "" : "s"}</p>
            {submissions.length === 0 ? (
              <p className="admin-submissions-empty">No form submissions yet.</p>
            ) : (
              <div className="admin-submissions-table-wrap">
                <table className="admin-submissions-table">
                  <thead>
                    <tr>
                      <th scope="col">Submitted</th>
                      <th scope="col">Name</th>
                      <th scope="col">Email</th>
                      <th scope="col">Service</th>
                      <th scope="col">Budget</th>
                      <th scope="col">Project overview</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((submission) => (
                      <tr key={submission.id}>
                        <td>{new Date(submission.createdAt).toLocaleString()}</td>
                        <td>{submission.name}</td>
                        <td><a href={`mailto:${submission.email}`}>{submission.email}</a></td>
                        <td>{submission.service}</td>
                        <td>{submission.budget || "—"}</td>
                        <td className="admin-submission-overview">{submission.overview}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeSection === "site" && copy && (
          <div className="admin-content-stack">
            <form className="admin-panel" onSubmit={saveSettings}>
              <div className="admin-panel-heading">
                <div><p className="admin-kicker">Hero section</p><h2>Banner text & profile image</h2></div>
                <span className="admin-step-badge">01</span>
              </div>
              <p className="admin-muted">The first headline field is the dark text; the second is the blue accent text.</p>
              <div className="admin-form-grid">
                <AdminInput label="Badge" value={settings.heroBadge} onChange={(value) => setSettings({ ...settings, heroBadge: value })} />
                <AdminInput label="Black headline text" value={settings.heroBlackText} onChange={(value) => setSettings({ ...settings, heroBlackText: value })} />
                <AdminInput label="Colorful headline text" value={settings.heroColorText} onChange={(value) => setSettings({ ...settings, heroColorText: value })} />
                <AdminInput label="Hero description" multiline value={settings.heroDescription} onChange={(value) => setSettings({ ...settings, heroDescription: value })} />
                <AdminInput label="Primary button" value={settings.heroPrimaryCta} onChange={(value) => setSettings({ ...settings, heroPrimaryCta: value })} />
                <AdminInput label="Secondary button" value={settings.heroSecondaryCta} onChange={(value) => setSettings({ ...settings, heroSecondaryCta: value })} />
                <AdminInput label="Availability badge" value={settings.availabilityText} onChange={(value) => setSettings({ ...settings, availabilityText: value })} />
                <AdminInput label="Core technology tags (one per line)" multiline value={settings.profileTech.join("\n")} onChange={(value) => setSettings({ ...settings, profileTech: lines(value) })} />
              </div>
              <div className="admin-image-row">
                <ImagePreview id={settings.profileImageId} fallback="/images/sandip-profile.jpg" alt="Profile image preview" />
                <div>
                  <strong>Profile photograph</strong>
                  <p className="admin-muted">JPEG, PNG, or WebP · up to 6 MB. The uploaded image is stored in PostgreSQL.</p>
                  <ImageUpload onUploaded={(asset) => setSettings((current) => ({ ...current, profileImageId: asset.id }))} />
                </div>
              </div>
              <div className="admin-stats-editor">
                {[1, 2, 3, 4].map((number) => {
                  const valueKey = `stat${number}Value` as keyof SiteSettings;
                  const labelKey = `stat${number}Label` as keyof SiteSettings;
                  return (
                    <div className="admin-stat-fields" key={number}>
                      <AdminInput label={`Statistic ${number}`} value={String(settings[valueKey])} onChange={(value) => setSettings((current) => ({ ...current, [valueKey]: value }))} />
                      <AdminInput label={`Label ${number}`} value={String(settings[labelKey])} onChange={(value) => setSettings((current) => ({ ...current, [labelKey]: value }))} />
                    </div>
                  );
                })}
              </div>
              <div className="admin-form-footer">
                <span className="admin-muted">Changes publish directly to the existing homepage layout.</span>
                <button className="admin-primary-button" type="submit" disabled={busy}><Save size={16} /> Save hero</button>
              </div>
            </form>

            <form className="admin-panel" onSubmit={saveCopy}>
              <div className="admin-panel-heading">
                <div><p className="admin-kicker">Page content</p><h2>Section headings & copy</h2></div>
                <span className="admin-step-badge">02</span>
              </div>
              <p className="admin-muted">Update text in place; typography, colors, spacing, and section order stay unchanged.</p>
              <label className="admin-field admin-copy-search">
                Find a text field
                <input
                  type="search"
                  value={copySearch}
                  onChange={(event) => setCopySearch(event.target.value)}
                  placeholder="Search headings, labels, buttons…"
                />
              </label>
              <div className="admin-copy-groups" aria-live="polite">
                {copyGroups.map((group) => (
                  <details
                    className="admin-fieldset"
                    key={group.label}
                    open={Boolean(copySearch.trim()) || group.label === "Header & navigation"}
                  >
                    <summary>
                      <span>{group.label}</span>
                      <span className="admin-copy-count">{group.fields.length} fields</span>
                    </summary>
                  <div className="admin-form-grid">
                    {group.fields.map((field) => (
                      <AdminInput
                        key={field.key}
                        label={field.label}
                        multiline={"multiline" in field && field.multiline}
                        value={copy[field.key]}
                        required
                        onChange={(value) => setCopy((current) => current ? { ...current, [field.key]: value } : current)}
                      />
                    ))}
                  </div>
                  </details>
                ))}
                {copyGroups.length === 0 && <p className="admin-muted">No text fields match “{copySearch}”.</p>}
              </div>
              <div className="admin-form-footer">
                <span className="admin-muted">All text is validated and escaped as plain text.</span>
                <button className="admin-primary-button" type="submit" disabled={busy}><Save size={16} /> Save site copy</button>
              </div>
            </form>
          </div>
        )}

        {activeSection === "skills" && (
          <section className="admin-content-stack">
            <div className="admin-panel">
              <div className="admin-panel-heading">
                <div><p className="admin-kicker">Expertise</p><h2>Skill categories</h2></div>
                <span className="admin-step-badge">{String(categories.length).padStart(2, "0")}</span>
              </div>
              <p className="admin-muted">Hide a category without deleting it. Add as many skills as you need to each visible group.</p>
              {categories.map((category, index) => (
                <article className={category.visible ? "admin-category-card" : "admin-category-card is-hidden"} key={category.id}>
                  <div className="admin-category-header">
                    <div className="admin-category-fields">
                      <AdminInput label="Category name" value={category.title} onChange={(title) => setCategories((current) => current.map((item) => item.id === category.id ? { ...item, title } : item))} />
                      <label className="admin-field">Icon
                        <select value={category.icon} onChange={(event) => void updateCategory(category, { icon: event.target.value })}>
                          {["Activity", "Blocks", "Code2", "Database", "Globe2", "LayoutTemplate", "ShoppingBag", "Workflow"].map((icon) => <option key={icon}>{icon}</option>)}
                        </select>
                      </label>
                    </div>
                    <div className="admin-category-actions">
                      <button type="button" className="admin-icon-button" title={category.visible ? "Hide category" : "Show category"} onClick={() => void updateCategory(category, { visible: !category.visible })} disabled={busy}>
                        {category.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                      </button>
                      <button type="button" className="admin-icon-button danger" title="Delete category and its skills" onClick={() => void removeCategory(category)} disabled={busy}><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="admin-skill-list">
                    {category.skills.map((skill) => (
                      <SkillEditor
                        key={skill.id}
                        skill={skill}
                        busy={busy}
                        onSave={(name) => updateSkill(skill, { name })}
                        onToggle={() => updateSkill(skill, { visible: !skill.visible })}
                        onDelete={() => removeSkill(skill)}
                      />
                    ))}
                  </div>
                  <form className="admin-add-skill" onSubmit={(event) => void addSkill(event, category.id)}>
                    <input
                      aria-label={`Add skill to ${category.title}`}
                      placeholder="Add a skill to this category"
                      value={newSkills[category.id] ?? ""}
                      onChange={(event) => setNewSkills((current) => ({ ...current, [category.id]: event.target.value }))}
                      maxLength={60}
                    />
                    <button className="admin-outline-button" type="submit" disabled={busy}><Plus size={15} /> Add skill</button>
                  </form>
                  <div className="admin-category-footer">
                    <span>{category.skills.filter((skill) => skill.visible).length} visible · {category.skills.length} total</span>
                    <button type="button" className="admin-text-button" onClick={() => void updateCategory(category, { title: category.title, sortOrder: index })} disabled={busy}>Save category</button>
                  </div>
                </article>
              ))}
              <form className="admin-add-category" onSubmit={(event) => void addCategory(event)}>
                <label className="admin-field">New category
                  <input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="e.g. Cloud & DevOps" maxLength={80} required />
                </label>
                <label className="admin-field">Icon
                  <select value={categoryIcon} onChange={(event) => setCategoryIcon(event.target.value)}>
                    {["Activity", "Blocks", "Code2", "Database", "Globe2", "LayoutTemplate", "ShoppingBag", "Workflow"].map((icon) => <option key={icon}>{icon}</option>)}
                  </select>
                </label>
                <button className="admin-primary-button" type="submit" disabled={busy}><Plus size={16} /> Add category</button>
              </form>
            </div>
          </section>
        )}

        {activeSection === "projects" && (
          <div className="admin-project-layout">
            <aside className="admin-project-list admin-panel">
              <div className="admin-panel-heading">
                <div><p className="admin-kicker">Portfolio</p><h2>Case studies</h2></div>
                <button type="button" className="admin-icon-button" aria-label="Add project" onClick={() => { setSelectedProjectId(null); setDraft(projectToDraft(undefined, projects.length)); }}><Plus size={17} /></button>
              </div>
              {projects.map((project) => (
                <button
                  type="button"
                  className={selectedProjectId === project.id ? "admin-project-choice active" : "admin-project-choice"}
                  key={project.id}
                  onClick={() => { setSelectedProjectId(project.id); setDraft(projectToDraft(project)); }}
                >
                  <span>{project.imageId ? <Image src={`/api/media/${project.imageId}`} alt="" width={46} height={46} /> : <span className="admin-project-placeholder"><ImagePlus size={18} /></span>}</span>
                  <span><strong>{project.title}</strong><small>{project.published ? "Published" : "Hidden"} · {project.filter}</small></span>
                </button>
              ))}
            </aside>
            <form className="admin-panel admin-project-form" onSubmit={saveProject}>
              <div className="admin-panel-heading">
                <div><p className="admin-kicker">{draft.id ? "Edit case study" : "New case study"}</p><h2>{draft.title || "Project details"}</h2></div>
                <label className="admin-switch"><input type="checkbox" checked={draft.published} onChange={(event) => updateDraft("published", event.target.checked)} /><span />Published</label>
              </div>
              <div className="admin-form-grid">
                <AdminInput label="Project title" value={draft.title} onChange={(value) => updateDraft("title", value)} required />
                <AdminInput label="URL slug" value={draft.slug} onChange={(value) => updateDraft("slug", value)} required />
                <AdminInput label="Category label" value={draft.category} onChange={(value) => updateDraft("category", value)} required />
                <label className="admin-field">Project filter
                  <select value={draft.filter} onChange={(event) => updateDraft("filter", event.target.value as ProjectDraft["filter"])}>
                    <option>Web apps</option><option>E-commerce</option><option>Corporate</option>
                  </select>
                </label>
                <AdminInput label="Summary" multiline value={draft.summary} onChange={(value) => updateDraft("summary", value)} required />
                <AdminInput label="Image description (alt text)" value={draft.imageAlt} onChange={(value) => updateDraft("imageAlt", value)} required />
                <AdminInput label="Client challenge" multiline value={draft.problem} onChange={(value) => updateDraft("problem", value)} required />
                <AdminInput label="Work & solution" multiline value={draft.solution} onChange={(value) => updateDraft("solution", value)} required />
                <AdminInput label="Results (one per line)" multiline value={draft.results} onChange={(value) => updateDraft("results", value)} />
                <AdminInput label="Technology tags (one per line)" multiline value={draft.technologies} onChange={(value) => updateDraft("technologies", value)} />
              </div>
              <div className="admin-image-row">
                <ImagePreview id={draft.imageId} fallback={draft.fallbackImage} alt="Project image preview" />
                <div>
                  <strong>Project cover image</strong>
                  <p className="admin-muted">JPEG, PNG, or WebP · up to 6 MB. Stored in PostgreSQL and served from this project.</p>
                  <ImageUpload onUploaded={(asset) => updateDraft("imageId", asset.id)} />
                </div>
              </div>
              <div className="admin-form-footer">
                {draft.id ? <button type="button" className="admin-danger-button" onClick={() => void removeProject()} disabled={busy}><Trash2 size={15} /> Delete</button> : <span />}
                <button className="admin-primary-button" type="submit" disabled={busy}><Save size={16} /> {busy ? "Saving…" : "Save project"}</button>
              </div>
            </form>
          </div>
        )}

        {activeSection === "social" && (
          <section className="admin-content-stack">
            <div className="admin-panel">
              <div className="admin-panel-heading">
                <div><p className="admin-kicker">Footer</p><h2>Social media links</h2></div>
                <button
                  type="button"
                  className="admin-outline-button"
                  onClick={() => setSocialDraft(emptySocialLink)}
                  disabled={busy}
                >
                  <Plus size={15} /> Add link
                </button>
              </div>
              <p className="admin-muted">Manage the profiles shown as icons in the live portfolio footer.</p>
              {socialLinks.length ? (
                <div className="admin-social-list">
                  {socialLinks.map((link) => (
                    <article className="admin-social-card" key={link.id}>
                      <div>
                        <strong>{link.label}</strong>
                        <a href={link.url} target="_blank" rel="noreferrer">{link.url}</a>
                        <span className="admin-muted">{link.icon}</span>
                      </div>
                      <div className="admin-social-actions">
                        <button
                          type="button"
                          className="admin-outline-button"
                          onClick={() => setSocialDraft({ id: link.id, label: link.label, url: link.url, icon: link.icon })}
                          disabled={busy}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="admin-danger-button"
                          onClick={() => void removeSocialLink(link.id)}
                          disabled={busy}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="admin-submissions-empty">No social links are shown in the footer.</p>
              )}
            </div>

            <form className="admin-panel" onSubmit={(event) => void saveSocialLink(event)}>
              <div className="admin-panel-heading">
                <div>
                  <p className="admin-kicker">{socialDraft.id ? "Edit profile" : "New profile"}</p>
                  <h2>{socialDraft.id ? "Update social link" : "Add a social link"}</h2>
                </div>
              </div>
              <div className="admin-form-grid">
                <AdminInput
                  label="Profile name"
                  value={socialDraft.label}
                  onChange={(label) => setSocialDraft((current) => ({ ...current, label }))}
                  required
                />
                <AdminInput
                  label="Profile URL (HTTP or HTTPS)"
                  value={socialDraft.url}
                  onChange={(url) => setSocialDraft((current) => ({ ...current, url }))}
                  required
                />
                <label className="admin-field">
                  Footer icon
                  <select
                    value={socialDraft.icon}
                    onChange={(event) => setSocialDraft((current) => ({
                      ...current,
                      icon: event.target.value as SocialLink["icon"],
                    }))}
                  >
                    <option value="github">GitHub</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                    <option value="youtube">YouTube</option>
                    <option value="website">Website</option>
                  </select>
                </label>
              </div>
              <div className="admin-form-footer">
                <span className="admin-muted">Up to 20 links can be displayed.</span>
                <button className="admin-primary-button" type="submit" disabled={busy}>
                  <Save size={16} /> {busy ? "Saving…" : socialDraft.id ? "Update link" : "Add link"}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

function groupFields(fields: typeof siteCopyFields) {
  const groups = new Map<string, typeof siteCopyFields[number][]>();
  for (const field of fields) {
    const current = groups.get(field.group) ?? [];
    current.push(field);
    groups.set(field.group, current);
  }
  return Array.from(groups, ([label, groupFields]) => ({ label, fields: groupFields }));
}

function AdminInput({
  label,
  value,
  onChange,
  multiline = false,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  required?: boolean;
}) {
  return (
    <label className="admin-field">
      {label}
      {multiline ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} maxLength={1000} rows={3} required={required} />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} maxLength={600} required={required} />
      )}
    </label>
  );
}

function ImagePreview({ id, fallback, alt }: { id: string | null; fallback: string; alt: string }) {
  return (
    <div className="admin-image-preview">
      <Image src={id ? `/api/media/${id}` : fallback} alt={alt} fill sizes="160px" />
    </div>
  );
}

function ImageUpload({ onUploaded }: { onUploaded: (asset: MediaAsset) => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      onUploaded(await uploadImageRequest(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Image upload failed.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  async function uploadImageRequest(file: File) {
    const formData = new FormData();
    formData.set("file", file);
    const response = await fetch("/api/admin/media", { method: "POST", body: formData });
    const body = (await response.json()) as { asset?: MediaAsset; error?: string };
    if (!response.ok || !body.asset) throw new Error(body.error ?? "Image upload failed.");
    return body.asset;
  }

  return (
    <div className="admin-upload">
      <label className="admin-outline-button">
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void handleUpload(event)} disabled={uploading} />
        <Upload size={15} /> {uploading ? "Uploading…" : "Choose image"}
      </label>
      {error && <span className="admin-upload-error" role="alert">{error}</span>}
    </div>
  );
}

function SkillEditor({
  skill,
  busy,
  onSave,
  onToggle,
  onDelete,
}: {
  skill: Skill;
  busy: boolean;
  onSave: (name: string) => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(skill.name);
  return (
    <div className={skill.visible ? "admin-skill-row" : "admin-skill-row is-hidden"}>
      <input aria-label="Skill name" value={name} onChange={(event) => setName(event.target.value)} maxLength={60} />
      <button type="button" className="admin-icon-button" title={skill.visible ? "Hide skill" : "Show skill"} onClick={onToggle} disabled={busy}>
        {skill.visible ? <Eye size={15} /> : <EyeOff size={15} />}
      </button>
      <button type="button" className="admin-text-button" onClick={() => onSave(name.trim())} disabled={busy || !name.trim()}>Save</button>
      <button type="button" className="admin-icon-button danger" title="Delete skill" onClick={onDelete} disabled={busy}><Trash2 size={15} /></button>
    </div>
  );
}
