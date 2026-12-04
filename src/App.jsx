import { HashRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Admin from "./Admin";

// HashRouter keeps routing working on GitHub Pages: the admin lives at /#/admin
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </HashRouter>
  );
}
