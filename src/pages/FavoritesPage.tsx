import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}

function saveFavorites(favs: any[]) {
  localStorage.setItem("favorites", JSON.stringify(favs));
}

function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const [searchName, setSearchName] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const [, setRefresh] = useState(false);

  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  function toggleFavorite(character: any) {
    const favs = getFavorites();
    const exists = favs.find((f: any) => f.id === character.id);

    let updated;
    if (exists) {
      updated = favs.filter((f: any) => f.id !== character.id);
    } else {
      updated = [...favs, character];
    }

    saveFavorites(updated);
    setFavorites(updated);
    setRefresh((r) => !r);
    window.dispatchEvent(new Event("storage"));
  }

  const filteredFavorites = favorites.filter((c: any) => {
    const matchName = c.name.toLowerCase().includes(searchName.toLowerCase());
    const matchStatus =
      searchStatus === "" || c.status.toLowerCase() === searchStatus.toLowerCase();
    return matchName && matchStatus;
  });

  if (!favorites.length)
    return <p style={{ textAlign: "center" }}>No hay favoritos</p>;

  if (!filteredFavorites.length)
    return <p style={{ textAlign: "center" }}>No hay resultados</p>;

  return (
    <div
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "20px",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "24px" }}>
        Favoritos
      </h1>

      {/* Formulario de búsqueda */}
      <form
        onSubmit={(e) => e.preventDefault()}
        style={{
          display: "flex",
          gap: "12px",
          justifyContent: "center",
          marginBottom: "30px",
        }}
      >
        <input
          placeholder="Buscar por nombre"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          style={{
            padding: "10px",
            width: "220px",
            borderRadius: "6px",
            border: "1px solid #444",
            background: "#1f1f1f",
            color: "white",
          }}
        />
        <select
          value={searchStatus}
          onChange={(e) => setSearchStatus(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #444",
            background: "#1f1f1f",
            color: "white",
          }}
        >
          <option value="">Todos</option>
          <option value="Alive">Vivo</option>
          <option value="Dead">Muerto</option>
          <option value="unknown">Desconocido</option>
        </select>
      </form>

      {/* Grid de favoritos */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: "20px",
        }}
      >
        {filteredFavorites.map((c: any) => (
          <div
            key={c.id}
            style={{
              background: "#2b2b2b",
              borderRadius: "10px",
              padding: "14px",
              textAlign: "center",
              color: "white",
              position: "relative",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = "0 8px 18px rgba(0,0,0,0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <button
              onClick={() => toggleFavorite(c)}
              style={{
                position: "absolute",
                top: "8px",
                right: "10px",
                background: "transparent",
                border: "none",
                color: "gold",
                fontSize: "18px",
                cursor: "pointer",
              }}
              title="Quitar de favoritos"
            >
              ★
            </button>

            <img
              src={c.image}
              alt={c.name}
              width={120}
              style={{ borderRadius: "8px", marginBottom: "10px" }}
            />
            <p style={{ fontWeight: "bold", margin: "6px 0" }}>{c.name}</p>
            <p style={{ margin: "2px 0", fontSize: "14px" }}>{c.species}</p>
            <p style={{ margin: "2px 0", fontSize: "13px", opacity: 0.8 }}>
              {c.status}
            </p>

         <Link
  to={`/characters/${c.id}`}
  style={{
    display: "inline-block",
    marginTop: "10px",
    padding: "6px 12px",
    borderRadius: "6px",
    background: "#3a3a3a",
    color: "white",
    textDecoration: "none",
    fontWeight: "bold",
    cursor: "pointer",
    border: "1px solid #555",
    transition: "all 0.2s ease",
  }}
  onMouseEnter={(e) => {
    const target = e.currentTarget as HTMLAnchorElement;
    target.style.background = "#505050";
    target.style.transform = "translateY(-2px)";
  }}
  onMouseLeave={(e) => {
    const target = e.currentTarget as HTMLAnchorElement;
    target.style.background = "#3a3a3a";
    target.style.transform = "translateY(0)";
  }}
>
  Ver detalle
</Link>

          </div>
        ))}
      </div>
    </div>
  );
}

export default FavoritesPage;
