import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

function Navbar() {
  const location = useLocation();
  const [count, setCount] = useState(0);

  function isActive(path: string) {
    return location.pathname.startsWith(path);
  }

  useEffect(() => {
    function updateCount() {
      const favs = JSON.parse(localStorage.getItem("favorites") || "[]");
      setCount(favs.length);
    }

    updateCount();
    window.addEventListener("storage", updateCount);

    return () => window.removeEventListener("storage", updateCount);
  }, []);

  return (
    <div
      style={{
        background: "#111",
        padding: "12px 20px",
        display: "flex",
        gap: "20px",
        alignItems: "center",
      }}
    >
      <Link
        to="/characters"
        style={{
          color: isActive("/characters") ? "gold" : "white",
          textDecoration: "none",
          fontWeight: "bold",
        }}
      >
        Personajes
      </Link>

      <Link
        to="/favorites"
        style={{
          color: isActive("/favorites") ? "gold" : "white",
          textDecoration: "none",
          fontWeight: "bold",
        }}
      >
        Favoritos ⭐ ({count})
      </Link>
    </div>
  );
}

export default Navbar;
