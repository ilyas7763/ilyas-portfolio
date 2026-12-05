import { useEffect, useRef, useState } from "react";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import { defaultProfile, defaultProjects } from "./defaults";
import { parseSkills, parseStats, parseExperience } from "./utils";
import Background from "./Background";

// Smooth scroll (plain #links would clash with the HashRouter)
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

function Count({ value }) {
  const m = /^(\d+)(.*)$/.exec(value);
  const [n, setN] = useState(m ? 0 : null);
  useEffect(() => {
    if (!m) return;
    const to = +m[1];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(to);
    let t = 0;
    const id = setInterval(() => { t++; setN(Math.round(to * Math.min(t / 30, 1))); if (t >= 30) clearInterval(id); }, 30);
    return () => clearInterval(id);
  }, [value]);
  return <>{m ? n + m[2] : value}</>;
}

function Roles({ list }) {
  const [txt, setTxt] = useState(list[0] || "");
  const key = list.join("|");
  useEffect(() => {
    if (!list.length || matchMedia("(prefers-reduced-motion: reduce)").matches) { setTxt(list[0] || ""); return; }
    let r = 0, c = 0, del = false, t;
    const tick = () => {
      const full = list[r];
      c += del ? -1 : 1;
      setTxt(full.slice(0, c));
      let wait = del ? 35 : 70;
      if (!del && c === full.length) { del = true; wait = 1600; }
      else if (del && c === 0) { del = false; r = (r + 1) % list.length; wait = 350; }
      t = setTimeout(tick, wait);
    };
    setTxt("");
    t = setTimeout(tick, 900);
    return () => clearTimeout(t);
  }, [key]);
  return <p className="roles" aria-label={list[0]}>{txt}<span className="caret" aria-hidden="true" /></p>;
}

export default function Home() {
  const [profile, setProfile] = useState(defaultProfile);
  const [projects, setProjects] = useState(defaultProjects);
  const [repos, setRepos] = useState([]);
  const stage = useRef(null);
  const phone = useRef(null);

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

  // The phone tilts toward the mouse
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e) => {
      if (!stage.current || !phone.current) return;
      const r = stage.current.getBoundingClientRect();
      phone.current.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 30 + "deg");
      phone.current.style.setProperty("--rx", ((e.clientY - r.top) / r.height - 0.5) * -16 + "deg");
    };
    addEventListener("mousemove", move);
    return () => removeEventListener("mousemove", move);
  }, []);

  const mainProjects = projects.filter((p) => p.category !== "tool");
  const tools = projects.filter((p) => p.category === "tool");
  const stats = parseStats(profile.stats);
  const skills = parseSkills(profile.skills);
  const jobs = parseExperience(profile.experience);
  const orbit = (profile.techOrbit || "").split(",").map((s) => s.trim()).filter(Boolean);
  const roleList = (profile.rotatingRoles || "").split(",").map((r) => r.trim()).filter(Boolean);
  const first = mainProjects[0]?.title || "My app";
  const contacts = [
    profile.email && { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    profile.phone && { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    profile.linkedin && { label: "LinkedIn", value: "View profile", href: profile.linkedin },
    profile.githubUsername && { label: "GitHub", value: `@${profile.githubUsername}`, href: `https://github.com/${profile.githubUsername}` },
    profile.cvUrl && { label: "CV", value: "Download", href: profile.cvUrl },
  ].filter(Boolean);

  return (
    <>
      <Background />
      <div className="w">
        <nav className="nav">
          <b>{profile.name}</b>
          <span>
            <button onClick={() => go("work")}>Work</button>
            <button onClick={() => go("about")}>About</button>
            <button onClick={() => go("contact")}>Contact</button>
          </span>
        </nav>

        <section className="namehero">
          <p className="hello">Hello, I'm</p>
          <h1 className="name">
            {profile.name.split(" ").map((word, i) => <span key={i} style={{ "--i": i }}>{word}</span>)}
          </h1>
          <div className="nameline" aria-hidden="true" />
          <Roles list={roleList} />
        </section>

        <section className="hero">
          <div className="rise">
            <span className="pill">{profile.pill}</span>
            <h2 className="hero-title">{profile.heroTitle} <em>{profile.heroAccent}</em></h2>
            <p className="lead">{profile.headline}</p>
            <div className="cta">
              <button className="btn primary" onClick={() => go("work")}>View projects</button>
              <button className="btn" onClick={() => go("contact")}>Say hello</button>
            </div>
            <p className="status"><span className="live" />{profile.statusLabel}. {profile.statusText}</p>
          </div>

          <div className="stage" ref={stage} aria-hidden="true">
            <div className="orbit o3" /><div className="orbit o2" />
            <div className="orbit">
              {orbit.map((t, i) => (
                <div className="slot" key={t} style={{ "--a": `${(i * 360) / orbit.length}deg` }}><div className="chip">{t}</div></div>
              ))}
            </div>
            <div className="base" />
            <div className="phone" ref={phone}>
              <div className="scr">
                {profile.appScreenshotUrl ? (
                  <img className="shot" src={profile.appScreenshotUrl} alt="" />
                ) : (
                  <>
                    <h4>{first}</h4><small>Live app preview</small>
                    <div className="trk"><span className="live2">Live tracking</span><b>Order on the way</b><div className="bar"><i /></div></div>
                    <div className="item"><i /><div><b>Order #1042</b>Preparing</div></div>
                    <div className="item"><i /><div><b>Order #1043</b>Out for delivery</div></div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {stats.length > 0 && (
          <section className="stats" aria-label="Highlights">
            {stats.map((s) => (
              <div key={s.label}><b><Count value={s.value} /></b><span>{s.label}</span></div>
            ))}
          </section>
        )}

        <section id="work" className="block">
          <h2>Selected work</h2>
          <ul className="glass">
            {mainProjects.map((p, i) => (
              <li key={p.id || p.title} className={i === 0 ? "gc big" : "gc"}>
                {p.status && <span className={/progress|wip|soon/i.test(p.status) ? "badge wip" : "badge"}>{p.status}</span>}
                <h3>{p.link ? <a href={p.link}>{p.title}</a> : p.title}</h3>
                <p>{p.description}</p>
                {p.image && <img src={p.image} alt={`${p.title} screenshot`} loading="lazy" />}
                <div>{(p.tech || "").split(",").map((t) => t.trim()).filter(Boolean).map((t) => <span className="tag" key={t}>{t}</span>)}</div>
              </li>
            ))}
          </ul>
        </section>

        {tools.length > 0 && (
          <section id="tools" className="block">
            <h2>Tools and experiments</h2>
            <p className="muted sect-note">Smaller utilities I build on the side. More on the way.</p>
            <ul className="glass">
            {tools.map((p, i) => (
              <li key={p.id || p.title} className={"gc"}>
                {p.status && <span className={/progress|wip|soon/i.test(p.status) ? "badge wip" : "badge"}>{p.status}</span>}
                <h3>{p.link ? <a href={p.link}>{p.title}</a> : p.title}</h3>
                <p>{p.description}</p>
                {p.image && <img src={p.image} alt={`${p.title} screenshot`} loading="lazy" />}
                <div>{(p.tech || "").split(",").map((t) => t.trim()).filter(Boolean).map((t) => <span className="tag" key={t}>{t}</span>)}</div>
              </li>
            ))}
            </ul>
          </section>
        )}

        {repos.length > 0 && (
          <section className="block">
            <h2>Public repositories</h2>
            <ul className="repos">
              {repos.map((r) => (
                <li key={r.id}><a href={r.html_url}>{r.name}</a><span>{r.description || r.language || ""}</span></li>
              ))}
            </ul>
          </section>
        )}

        <section id="about" className="block">
          <h2>About</h2>
          <p className="bio">{profile.bio}</p>
          <div className="skills">
            {skills.map((g) => (
              <div className="panel" key={g.group}>
                <h3>{g.group}</h3>
                <div>{g.items.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
              </div>
            ))}
          </div>
          {jobs.length > 0 && (
            <div className="jobs">
              {jobs.map((j) => (
                <article className="panel" key={j.role + j.company}>
                  <div><h3>{j.role}</h3><p className="muted">{j.company}{j.period ? `, ${j.period}` : ""}</p></div>
                  <p>{j.description}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="contact" className="cta-panel">
          <h2>Let's build something.</h2>
          {contacts.length ? (
            <div className="links">
              {contacts.map((c) => <a key={c.label} className="btn" href={c.href}>{c.label}: {c.value}</a>)}
            </div>
          ) : (
            <p className="muted">Contact details are coming soon.</p>
          )}
          {profile.location && <p className="muted">Based in {profile.location}</p>}
        </section>

        <footer className="foot">
          <span>{new Date().getFullYear()} {profile.name}</span>
          <a href="#/admin">Admin</a>
        </footer>
      </div>
    </>
  );
}
