import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { Project } from "./types";

const ProjectTable = lazy(() => import("./ProjectTable"));

const featuredProjects: Project[] = [
  {
    id: "angular-progressive-web-app",
    title: "Angular Progressive Web App",
    description: "An Angular project exploring the building blocks of installable, resilient web experiences.",
    url: "https://github.com/akiskolar/angular-progressive-web-app",
    visual: "pwa",
    featured: true,
    sortOrder: 1,
  },
  {
    id: "angular-table-checkbox-formarray",
    title: "Table & Form Array",
    description: "A focused Angular example combining selectable table rows with dynamic form controls.",
    url: "https://github.com/akiskolar/angular-table-checkbox-formarray",
    visual: "table",
    featured: false,
    sortOrder: 2,
  },
  {
    id: "angularproject",
    title: "Angular Project",
    description: "A small Angular application experiment and a place to explore interface ideas.",
    url: "https://github.com/akiskolar/angularproject",
    visual: "angular",
    featured: false,
    sortOrder: 3,
  },
];

const skills = ["Angular", "TypeScript", "JavaScript", "HTML & CSS", "Responsive UI", "Web APIs"];

function ProjectArtwork({ visual, number }: { visual: Project["visual"]; number: number }) {
  return (
    <div className={`project-visual visual-${visual}`} aria-hidden="true">
      {visual === "pwa" && (
        <div className="browser-frame">
          <div className="browser-bar"><i /><i /><i /></div>
          <div className="browser-content">
            <div className="browser-sidebar" />
            <div className="browser-main"><span /><span /><span /></div>
          </div>
        </div>
      )}
      {visual === "table" && (
        <div className="table-card">
          <div className="table-head"><span>Item</span><span>Status</span></div>
          <div className="table-row"><i /><span /><b /></div>
          <div className="table-row"><i /><span /><b /></div>
          <div className="table-row"><i /><span /><b /></div>
        </div>
      )}
      {visual === "angular" && <div className="angle-mark"><span>NG</span></div>}
      <span className="artwork-caption">{String(number).padStart(2, "0")} / BUILD</span>
    </div>
  );
}

function FeaturedProjectCard({
  project,
  onSelect,
}: {
  project: Project;
  onSelect: (project: Project) => void;
}) {
  const projectSkills = project.visual === "table"
    ? ["Angular", "Reactive forms", "TypeScript"]
    : project.visual === "pwa"
      ? ["Angular", "Progressive web app", "TypeScript"]
      : ["Angular", "Web development"];

  return (
    <article className={`featured-project featured-${project.visual}`}>
      <button className="featured-project-open" type="button" onClick={() => onSelect(project)} aria-label={`Read about ${project.title}`}>
        <ProjectArtwork visual={project.visual} number={project.sortOrder} />
        <div className="featured-project-copy">
          <div className="featured-project-topline">
            <span>{project.featured ? "Featured project" : "Personal project"}</span>
            <span aria-hidden="true">↗</span>
          </div>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <div className="project-tags">
            {projectSkills.map((skill) => <span key={skill}>{skill}</span>)}
          </div>
        </div>
      </button>
      <a className="featured-project-link" href={project.url} target="_blank" rel="noreferrer">
        Explore repository <span aria-hidden="true">↗</span>
      </a>
    </article>
  );
}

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
            <div><dt>Focus</dt><dd>{project.visual === "pwa" ? "Progressive web app" : project.visual === "table" ? "Forms & data tables" : "Web development"}</dd></div>
            <div><dt>Featured</dt><dd>{project.featured ? "Yes" : "No"}</dd></div>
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
  const [projects, setProjects] = useState<Project[]>(featuredProjects);
  const [loading, setLoading] = useState(true);
  const [showingLocalProjects, setShowingLocalProjects] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectIndexOpen, setProjectIndexOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProjects() {
      try {
        const response = await fetch("/api/projects", { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Projects request failed (${response.status})`);
        }
        const data: Project[] = await response.json();
        if (data.length > 0) {
          setProjects(data);
        } else {
          setShowingLocalProjects(true);
        }
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setShowingLocalProjects(true);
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
      ".hero-copy, .hero-card, .section-heading, .featured-project, .project-table, .about-label, .about-copy, .process-card, .contact-section",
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
          <div className="nav-links">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#approach">Approach</a>
          </div>
          <a className="nav-contact" href="mailto:hello@aklilu.com">Let&apos;s talk <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" />Software engineer · Web development</p>
            <h1 id="hero-title">I make the web<br /><em>work better.</em></h1>
            <p className="hero-intro">I&apos;m Aklilu. I build practical web experiences with a focus on frontend engineering, thoughtful interfaces, and the details that make software easier to use.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#work">See selected work <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="https://github.com/akiskolar" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
            </div>
            <p className="hero-footnote"><span>01</span> Angular&nbsp; / &nbsp;TypeScript&nbsp; / &nbsp;The web</p>
          </div>
          <aside className="hero-card" aria-label="Profile summary">
            <div className="portrait" role="img" aria-label="Abstract monogram for Aklilu">
              <div className="orb orb-one" /><div className="orb orb-two" /><span>A</span>
            </div>
            <div className="profile-meta">
              <div><span className="meta-label">Working with</span><strong>Angular &amp; TypeScript</strong></div>
              <div><span className="meta-label">Interested in</span><strong>Useful web products</strong></div>
            </div>
          </aside>
        </section>

        <section className="work-section" id="work" aria-labelledby="work-title">
          <div className="section-heading">
            <div><p className="section-index">01 / Selected work</p><h2 id="work-title">Made to be useful.</h2></div>
            <p>A few hands-on projects exploring Angular, forms, and better web experiences.</p>
          </div>
          {showingLocalProjects && (
            <p className="project-source-note">A hand-picked preview of public projects. Visit GitHub for source code and more.</p>
          )}
          <div className="featured-project-grid">
            {projects.slice().sort((a, b) => a.sortOrder - b.sortOrder).map((project) => (
              <FeaturedProjectCard key={project.id} project={project} onSelect={setSelectedProject} />
            ))}
          </div>
          <div className="project-index-heading">
            <div>
              <p className="section-index">Project index</p>
              <h3>Browse the details</h3>
            </div>
            <div className="project-index-actions">
              <p>Sort the list or filter a column to find a project.</p>
              <button
                className="project-index-toggle"
                type="button"
                aria-expanded={projectIndexOpen}
                aria-controls="project-index-grid"
                onClick={() => setProjectIndexOpen((open) => !open)}
              >
                {projectIndexOpen ? "Hide project index" : "Open project index"}
                <span aria-hidden="true">{projectIndexOpen ? "−" : "+"}</span>
              </button>
            </div>
          </div>
          <div id="project-index-grid">
            {projectIndexOpen && !loading && projects.length > 0 && (
              <Suspense fallback={<p className="project-status" role="status">Loading interactive project grid…</p>}>
                <ProjectTable projects={projects} onSelect={setSelectedProject} />
              </Suspense>
            )}
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="about-label"><p className="section-index">02 / About</p></div>
          <div className="about-copy">
            <p className="about-kicker">A little about how I think</p>
            <h2 id="about-title">Good software should feel <em>clear, considered, and human.</em></h2>
            <div className="about-details">
              <p>I&apos;m drawn to the craft behind useful web products: understanding the problem, shaping a friendly interface, and building it on a solid technical foundation. I enjoy working across the frontend and learning how each layer fits together.</p>
              <div className="skills">
                <p className="skills-label">Tools &amp; areas I work with</p>
                {skills.map((skill) => <span key={skill}>{skill}</span>)}
              </div>
            </div>
          </div>
        </section>

        <section className="process-section" id="approach" aria-labelledby="process-title">
          <div className="process-intro">
            <p className="section-index">03 / Approach</p>
            <h2 id="process-title">Thoughtful from<br /><em>first sketch to final detail.</em></h2>
            <p>Good work comes from caring about both the problem and the experience of using what you make.</p>
          </div>
          <div className="process-grid">
            <article className="process-card">
              <span className="process-number">01</span>
              <h3>Understand</h3>
              <p>Start with the people, the goal, and the details that matter most.</p>
            </article>
            <article className="process-card">
              <span className="process-number">02</span>
              <h3>Make it clear</h3>
              <p>Shape the simplest useful experience before adding extra complexity.</p>
            </article>
            <article className="process-card">
              <span className="process-number">03</span>
              <h3>Build with care</h3>
              <p>Bring the interface to life with responsive, maintainable frontend code.</p>
            </article>
          </div>
        </section>

        <section className="contact-section" aria-labelledby="contact-title">
          <p className="section-index">04 / Say hello</p>
          <div>
            <p className="contact-pretitle">Have a project, question, or idea?</p>
            <h2 id="contact-title">Let&apos;s make<br />it happen.</h2>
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
