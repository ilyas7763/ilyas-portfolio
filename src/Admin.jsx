import { useEffect, useState } from "react";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, collection, addDoc, getDocs, deleteDoc } from "firebase/firestore";
import { auth, db, configured } from "./firebase";
import { defaultProfile, defaultProjects } from "./defaults";

const FIELDS = [
  ["name", "Full name"],
  ["rotatingRoles", "Typing roles under your name, comma separated"],
  ["pill", "Small tag above the title"],
  ["heroTitle", "Hero title (first part)"],
  ["heroAccent", "Hero title (glowing part)"],
  ["headline", "Hero paragraph", "area"],
  ["techOrbit", "Orbiting technologies, comma separated"],
  ["appScreenshotUrl", "App screenshot link (shown inside the floating phone)"],
  ["statusLabel", "Status label (e.g. Live in production)"],
  ["statusText", "Status text"],
  ["bio", "Bio", "area"],
  ["photoUrl", "Photo link (image URL)"],
  ["location", "Location"],
  ["email", "Email"],
  ["phone", "Phone number"],
  ["linkedin", "LinkedIn link"],
  ["githubUsername", "GitHub username (shows your public repos)"],
  ["cvUrl", "CV download link"],
  ["stats", "Highlights, one per line: value | label", "area"],
  ["skills", "Skills, one group per line: Group: a, b, c", "area"],
  ["experience", "Experience, one per line: Role | Company | Period | Description", "area"],
];
const emptyProject = { title: "", description: "", tech: "", status: "", category: "", image: "", link: "" };

export default function Admin() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [profile, setProfile] = useState(defaultProfile);
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyProject);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!auth) return setReady(true);
    return onAuthStateChanged(auth, (u) => { setUser(u); setReady(true); });
  }, []);

  const loadProjects = () =>
    getDocs(collection(db, "projects")).then((s) => {
      const list = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      setProjects(list.sort((a, b) => (a.order ?? 99) - (b.order ?? 99)));
    });

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, "site", "profile")).then((s) => s.exists() && setProfile({ ...defaultProfile, ...s.data() }));
    loadProjects();
  }, [user]);

  const run = async (fn, ok) => {
    try { await fn(); setMsg(ok); } catch (e) { setMsg("Error: " + e.message); }
  };

  if (!configured)
    return (
      <div className="wrap admin">
        <h1>Admin</h1>
        <p>Firebase is not set up yet. Add your keys to a <code>.env</code> file (see README), then rebuild.</p>
        <a href="#/">Back to site</a>
      </div>
    );

  if (!ready) return <div className="wrap admin"><p>Loading...</p></div>;

  if (!user)
    return (
      <div className="wrap admin narrow">
        <h1>Admin login</h1>
        <form onSubmit={(e) => { e.preventDefault(); run(() => signInWithEmailAndPassword(auth, login.email, login.password), ""); }}>
          <label>Email<input type="email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} /></label>
          <label>Password<input type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} /></label>
          <button className="btn primary">Log in</button>
        </form>
        {msg && <p className="msg">{msg}</p>}
        <a href="#/">Back to site</a>
      </div>
    );

  return (
    <div className="wrap admin">
      <div className="admin-top">
        <h1>Edit portfolio</h1>
        <span><a href="#/">View site</a> <button className="btn" onClick={() => signOut(auth)}>Log out</button></span>
      </div>
      {msg && <p className="msg" role="status">{msg}</p>}

      <h2>Profile and contact</h2>
      {FIELDS.map(([key, label, type]) => (
        <label key={key}>{label}
          {type === "area"
            ? <textarea rows={key === "bio" ? 5 : 4} value={profile[key] || ""} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />
            : <input value={profile[key] || ""} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />}
        </label>
      ))}
      <button className="btn primary" onClick={() => run(() => setDoc(doc(db, "site", "profile"), profile), "Profile saved.")}>Save profile</button>

      <h2>Projects</h2>
      {projects.length === 0 && (
        <p>No projects saved yet, so the site shows the default list.{" "}
          <button className="btn" onClick={() => run(async () => {
            for (let i = 0; i < defaultProjects.length; i++) await addDoc(collection(db, "projects"), { ...defaultProjects[i], order: i });
            await loadProjects();
          }, "Default projects added. You can now delete or add your own.")}>Add the default projects</button>
        </p>
      )}
      <ul className="admin-list">
        {projects.map((p) => (
          <li key={p.id}>
            <span>{p.title}</span>
            <button className="btn" onClick={() => run(async () => { await deleteDoc(doc(db, "projects", p.id)); await loadProjects(); }, "Project deleted.")}>Delete</button>
          </li>
        ))}
      </ul>

      <p><button className="btn" onClick={() => window.confirm("Replace ALL saved projects with the default list?") && run(async () => {
        for (const p of projects) await deleteDoc(doc(db, "projects", p.id));
        for (let i = 0; i < defaultProjects.length; i++) await addDoc(collection(db, "projects"), { ...defaultProjects[i], order: i });
        await loadProjects();
      }, "Projects reset to the default list.")}>Reset to the default list</button></p>

      <h3>Add a project</h3>
      {[["title", "Title"], ["description", "Description"], ["tech", "Tech (e.g. Flutter, Laravel)"], ["status", "Badge (e.g. LIVE or IN PROGRESS, optional)"], ["category", "Section: type tool for Tools and experiments, or leave empty"], ["image", "Screenshot link"], ["link", "Project or store link"]].map(([k, l]) => (
        <label key={k}>{l}<input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>
      ))}
      <button className="btn primary" disabled={!form.title} onClick={() => run(async () => {
        await addDoc(collection(db, "projects"), { ...form, order: projects.length });
        setForm(emptyProject);
        await loadProjects();
      }, "Project added.")}>Add project</button>
    </div>
  );
}
