import { useEffect, useState } from "react";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { motion } from "framer-motion";
import { db } from "./firebase";
import { defaultProfile, defaultProjects } from "./defaults";
import { parseSkills, parseStats, parseExperience } from "./utils";

export default function Home() {
  const [profile, setProfile] = useState(defaultProfile);
  const [projects, setProjects] = useState(defaultProjects);
  const [repos, setRepos] = useState([]);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "light");

  useEffect(() => {
    if (!db) return;
    getDoc(doc(db, "site", "profile"))
      .then((s) => s.exists() && setProfile({ ...defaultProfile, ...s.data() }))
      .catch(() => {});
    getDocs(collection(db, "projects"))
      .then((s) => {
        if (s.empty) return;
        const list = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProjects(list.sort((a, b) => (a.order ?? 99) - (b.order ?? 99)));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!profile.githubUsername) return;
    fetch(`https://api.github.com/users/${profile.githubUsername}/repos?sort=updated&per_page=30`)
      .then((r) => r.json())
      .then((list) => Array.isArray(list) && setRepos(list.filter((r) => !r.fork).slice(0, 6)))
      .catch(() => {});
  }, [profile.githubUsername]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    setTheme(next);
  };

  const stats = parseStats(profile.stats);
  const skills = parseSkills(profile.skills);
  const jobs = parseExperience(profile.experience);
  const initials = profile.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  const contacts = [
    profile.email && { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    profile.phone && { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    profile.linkedin && { label: "LinkedIn", value: "View profile", href: profile.linkedin },
    profile.githubUsername && { label: "GitHub", value: `@${profile.githubUsername}`, href: `https://github.com/${profile.githubUsername}` },
    profile.cvUrl && { label: "CV", value: "Download", href: profile.cvUrl },
  ].filter(Boolean);

  return (
    <>
      <header className="nav wrap">
        <a href="#top" className="brand">{profile.name}</a>
        <nav>
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <button className="theme" onClick={toggleTheme} aria-label="Switch light or dark theme">
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </nav>
      </header>

      <main id="top">
        <section className="hero wrap">
          <motion.div className="hero-text" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <h1>{profile.name}</h1>
            <p className="lead">{profile.headline}</p>
            <p className="status"><span className="dot" aria-hidden="true" /><span><strong>{profile.statusLabel}.</strong> {profile.statusText}</span></p>
            <div className="cta">
              <a className="btn primary" href="#work">See my work</a>
              <a className="btn" href="#contact">Get in touch</a>
            </div>
          </motion.div>
          <motion.div className="photo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.15 }}>
            {profile.photoUrl ? <img src={profile.photoUrl} alt={profile.name} /> : <span>{initials}</span>}
          </motion.div>
        </section>

        {stats.length > 0 && (
          <section className="wrap stats" aria-label="Highlights">
            {stats.map((s) => (
              <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>
            ))}
          </section>
        )}

        <section id="work" className="wrap block">
          <h2>Selected work</h2>
          <ul className="projects">
            {projects.map((p, i) => (
              <li key={p.id || p.title} className={i === 0 ? "project featured" : "project"}>
                <div className="p-main">
                  <h3>{p.link ? <a href={p.link}>{p.title}</a> : p.title}</h3>
                  <p>{p.description}</p>
                </div>
                <div className="p-side">
                  <span className="tech">{p.tech}</span>
                  {p.image && <img src={p.image} alt={`${p.title} screenshot`} loading="lazy" />}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {repos.length > 0 && (
          <section className="wrap block">
            <h2>Public repositories</h2>
            <ul className="repos">
              {repos.map((r) => (
                <li key={r.id}>
                  <a href={r.html_url}>{r.name}</a>
                  <span>{r.description || r.language || ""}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="about" className="wrap block about">
          <h2>About</h2>
          <div className="about-grid">
            <p className="bio">{profile.bio}</p>
            <dl className="skills">
              {skills.map((g) => (
                <div key={g.group}>
                  <dt>{g.group}</dt>
                  <dd>{g.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
          {jobs.length > 0 && (
            <div className="jobs">
              {jobs.map((j) => (
                <article key={j.role + j.company}>
                  <div><h3>{j.role}</h3><p className="muted">{j.company}{j.period ? `, ${j.period}` : ""}</p></div>
                  <p>{j.description}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="contact" className="wrap block contact">
          <h2>Contact</h2>
          {contacts.length ? (
            <ul>
              {contacts.map((c) => (
                <li key={c.label}><span>{c.label}</span><a href={c.href}>{c.value}</a></li>
              ))}
            </ul>
          ) : (
            <p className="muted">Contact details are coming soon.</p>
          )}
          {profile.location && <p className="muted">Based in {profile.location}</p>}
        </section>
      </main>

      <footer className="wrap foot">
        <span>{new Date().getFullYear()} {profile.name}</span>
        <a href="#/admin">Admin</a>
      </footer>
    </>
  );
}
