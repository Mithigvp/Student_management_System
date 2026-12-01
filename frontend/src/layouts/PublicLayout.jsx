import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

export default function PublicLayout() {
  return (
    <div className="app">
      <Navbar />
      <main className="content wide public-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
