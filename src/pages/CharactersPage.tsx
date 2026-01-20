import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getCharacters } from "../services/api";

function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}

function saveFavorites(favs: any[]) {
  localStorage.setItem("favorites", JSON.stringify(favs));
}

function CharactersPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [params, setParams] = useSearchParams();
  const [, setRefresh] = useState(false);

  const initialName = params.get("name") || "";
  const initialStatus = params.get("status") || "";
  const initialPage = params.get("page") || "1";

  const [inputName, setInputName] = useState(initialName);
  const [status, setStatus] = useState(initialStatus);
  const [page, setPage] = useState(initialPage);

  async function loadCharacters(queryName = inputName, queryStatus = status, queryPage = page) {
    try {
      setLoading(true);
      setError("");
      const query = `?name=${queryName}&status=${queryStatus}&page=${queryPage}`;
      const res = await getCharacters(query);
      setData(res);
    } catch (err: any) {
      setData(null);
      if (err.message.includes("404")) {
        setError("No se encontraron personajes");
      } else {
        setError("Error al cargar los personajes");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage("1");
      loadCharacters(inputName, status, "1");
      setParams({ name: inputName, status, page: "1" });
    }, 500);
    return () => clearTimeout(timer);
  }, [inputName, status]);

  function toggleFavorite(character: any) {
    const favorites = getFavorites();
    const exists = favorites.find((f: any) => f.id === character.id);
    let updated;
    if (exists) {
      updated = favorites.filter((f: any) => f.id !== character.id);
    } else {
      updated = [...favorites, character];
    }
    saveFavorites(updated);
    setRefresh((r) => !r);
    window.dispatchEvent(new Event("storage"));
  }

  if (loading) return <p style={{ textAlign: "center" }}>Cargando...</p>;

  const favorites = getFavorites();

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ textAlign: "center", marginBottom: "24px" }}>Personajes</h1>

      <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginBottom: "30px", flexWrap: "wrap" }}>
        <input
          placeholder="Buscar por nombre"
          value={inputName}
          onChange={(e) => setInputName(e.target.value)}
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
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #444",
            background: "#1f1f1f",
            color: "white",
          }}
        >
          <option value="">Todos</option>
          <option value="alive">Vivo</option>
          <option value="dead">Muerto</option>
          <option value="unknown">Desconocido</option>
        </select>
      </div>

      {error && (
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <p>{error}</p>
          <button
            onClick={() => loadCharacters(inputName, status, page)}
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              background: "#333",
              color: "white",
              border: "1px solid #555",
              cursor: "pointer",
            }}
          >
            Reintentar
          </button>
        </div>
      )}

      {data?.results && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: "20px",
          }}
        >
          {data.results.map((c: any) => {
            const isFav = favorites.some((f: any) => f.id === c.id);
            return (
              <Link
                key={c.id}
                to={`/characters/${c.id}`}
                style={{
                  background: "#2b2b2b",
                  borderRadius: "10px",
                  padding: "14px",
                  textAlign: "center",
                  textDecoration: "none",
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
                  onClick={(e) => {
                    e.preventDefault();
                    toggleFavorite(c);
                  }}
                  style={{
                    position: "absolute",
                    top: "8px",
                    right: "10px",
                    background: "transparent",
                    border: "none",
                    color: isFav ? "gold" : "white",
                    fontSize: "18px",
                    cursor: "pointer",
                  }}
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
                <p style={{ margin: "2px 0", fontSize: "13px", opacity: 0.8 }}>{c.status}</p>
              </Link>
            );
          })}
        </div>
      )}

      {data?.info && (
        <div style={{ marginTop: "30px", display: "flex", justifyContent: "center", gap: "14px" }}>
          <button
            disabled={!data.info.prev}
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              background: "#333",
              color: "white",
              border: "1px solid #555",
              opacity: data.info.prev ? 1 : 0.4,
            }}
            onClick={() => {
              const newPage = String(Number(page) - 1);
              setPage(newPage);
              loadCharacters(inputName, status, newPage);
              setParams({ name: inputName, status, page: newPage });
            }}
          >
            Anterior
          </button>
          <button
            disabled={!data.info.next}
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              background: "#333",
              color: "white",
              border: "1px solid #555",
              opacity: data.info.next ? 1 : 0.4,
            }}
            onClick={() => {
              const newPage = String(Number(page) + 1);
              setPage(newPage);
              loadCharacters(inputName, status, newPage);
              setParams({ name: inputName, status, page: newPage });
            }}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}

export default CharactersPage;
