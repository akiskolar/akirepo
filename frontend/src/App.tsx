import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { Project } from "./types";

const ProjectTable = lazy(() => import("./ProjectTable"));

function ProjectDetailsDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
  }, [project]);

  return (
    <dialog
      className="project-dialog"
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      {project && (
        <div className="project-dialog-content">
          <div className="project-dialog-heading">
            <p className="section-index">Project details</p>
            <button className="dialog-close" type="button" aria-label="Close project details" onClick={() => dialogRef.current?.close()}>
              ×
            </button>
          </div>
          <h2>{project.title}</h2>
          <p className="dialog-description">{project.description}</p>
          <dl className="dialog-fields">
            <div><dt>Category</dt><dd>{project.visual}</dd></div>
            <div><dt>Featured</dt><dd>{project.featured ? "Yes" : "No"}</dd></div>
            <div><dt>Display order</dt><dd>{project.sortOrder}</dd></div>
          </dl>
          <a className="button button-dark dialog-link" href={project.url} target="_blank" rel="noreferrer">
            Open project <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </dialog>
  );
}

function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProjects() {
      try {
        const response = await fetch("/api/projects", { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Projects request failed (${response.status})`);
        }
        const data: Project[] = await response.json();
        setProjects(data);
        setError(null);
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Could not load projects.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadProjects();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const updateNavigation = () => {
      document.querySelector(".nav-wrap")?.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", updateNavigation, { passive: true });
    updateNavigation();

    const revealTargets = document.querySelectorAll<HTMLElement>(
      ".hero-copy, .hero-card, .section-heading, .project-table, .about-label, .about-copy, .contact-section",
    );
    revealTargets.forEach((target) => target.classList.add("reveal"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((target) => observer.observe(target));

    return () => {
      window.removeEventListener("scroll", updateNavigation);
      observer.disconnect();
    };
  }, [loading, projects.length]);

  return (
    <>
      <header className="nav-wrap">
        <nav className="nav" aria-label="Main navigation">
          <a className="brand" href="#top" aria-label="Aklilu home">
            <span className="brand-mark">A</span><span>Aklilu</span>
          </a>
          <div className="nav-links"><a href="#work">Work</a><a href="#about">About</a></div>
          <a className="nav-contact" href="mailto:hello@aklilu.com">Let&apos;s talk <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" />Available for select projects</p>
            <h1 id="hero-title">Building thoughtful<br /><em>digital products.</em></h1>
            <p className="hero-intro">I&apos;m Aklilu — a software engineer focused on creating clear, useful, and enduring experiences for the web.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#work">Explore my work <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="https://github.com/akiskolar" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <aside className="hero-card" aria-label="Profile summary">
            <div className="portrait" role="img" aria-label="Abstract monogram for Aklilu">
              <div className="orb orb-one" /><div className="orb orb-two" /><span>A</span>
            </div>
            <div className="profile-meta">
              <div><span className="meta-label">Based in</span><strong>Worldwide</strong></div>
              <div><span className="meta-label">Focus</span><strong>Frontend &amp; Web</strong></div>
            </div>
          </aside>
        </section>

        <section className="work-section" id="work" aria-labelledby="work-title">
          <div className="section-heading">
            <div><p className="section-index">01 / Selected work</p><h2 id="work-title">Things I&apos;ve built</h2></div>
            <p>Experiments and projects across modern web technologies.</p>
          </div>
          {loading && <p className="project-status" role="status">Loading projects…</p>}
          {error && (
            <p className="project-status project-error" role="alert">
              Projects are temporarily unavailable. {error}
            </p>
          )}
          {!loading && !error && projects.length === 0 && (
            <p className="project-status">Projects will be featured here soon.</p>
          )}
          {!loading && !error && projects.length > 0 && (
            <Suspense fallback={<p className="project-status" role="status">Loading interactive project grid…</p>}>
              <ProjectTable projects={projects} onSelect={setSelectedProject} />
            </Suspense>
          )}
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="about-label"><p className="section-index">02 / About</p></div>
          <div className="about-copy">
            <h2 id="about-title">I turn complex ideas into <em>simple, useful</em> digital experiences.</h2>
            <div className="about-details">
              <p>My approach combines strong engineering fundamentals with an eye for thoughtful detail. I enjoy making products that feel straightforward to use and solid beneath the surface.</p>
              <div className="skills">
                <span>Angular</span><span>TypeScript</span><span>JavaScript</span>
                <span>HTML &amp; CSS</span><span>Responsive UI</span><span>Web APIs</span>
              </div>
            </div>
          </div>
        </section>

        <section className="contact-section" aria-labelledby="contact-title">
          <p className="section-index">03 / Contact</p>
          <div>
            <h2 id="contact-title">Have something<br />in mind?</h2>
            <a className="contact-link" href="mailto:hello@aklilu.com">hello@aklilu.com <span aria-hidden="true">↗</span></a>
          </div>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#top"><span className="brand-mark">A</span><span>Aklilu</span></a>
        <p>© {new Date().getFullYear()} Aklilu. All rights reserved.</p>
        <a href="https://github.com/akiskolar" target="_blank" rel="noreferrer">GitHub ↗</a>
      </footer>
      <ProjectDetailsDialog project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  );
}

export default App;
