import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCharacterById } from "../services/api";

function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}

function saveFavorites(favs: any[]) {
  localStorage.setItem("favorites", JSON.stringify(favs));
}

function CharacterDetailPage() {
  const { id } = useParams();
  const [character, setCharacter] = useState<any>(null);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [, setRefresh] = useState(false);

  useEffect(() => {
    loadCharacter();
  }, [id]);

  useEffect(() => {
    if (character) {
      loadEpisodes();
    }
  }, [character]);

  async function loadCharacter() {
    try {
      setLoading(true);
      setError("");
      const res = await getCharacterById(id);
      setCharacter(res);
    } catch {
      setError("Error al cargar el personaje");
    } finally {
      setLoading(false);
    }
  }

  async function loadEpisodes() {
    if (!character || !character.episode.length) return;
    try {
      const episodeIds = character.episode.map((url: string) =>
        url.split("/").pop()
      );
      const res = await fetch(
        `https://rickandmortyapi.com/api/episode/${episodeIds}`
      );
      const data = await res.json();
      setEpisodes(
        Array.isArray(data)
          ? data
          : [data] // Si es solo un episodio, devuelve objeto
      );
    } catch {
      setEpisodes([]);
    }
  }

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

  if (loading)
    return <p style={{ textAlign: "center" }}>Cargando...</p>;

  if (error)
    return (
      <div style={{ textAlign: "center" }}>
        <p>{error}</p>
        <button onClick={loadCharacter}>Reintentar</button>
      </div>
    );

  if (!character) return null;

  const favorites = getFavorites();
  const isFav = favorites.some((f: any) => f.id === character.id);

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      <Link
        to="/characters"
        style={{
          display: "inline-block",
          marginBottom: "20px",
          color: "#1e90ff",
          textDecoration: "none",
          fontWeight: "bold",
        }}
      >
        ⬅ Volver
      </Link>

      <div
        style={{
          display: "flex",
          gap: "30px",
          flexWrap: "wrap",
          alignItems: "flex-start",
        }}
      >
        {/* Imagen del personaje */}
        <div style={{ flexShrink: 0 }}>
          <img
            src={character.image}
            alt={character.name}
            width={260}
            style={{
              borderRadius: "12px",
              objectFit: "cover",
              height: "auto",
            }}
          />
        </div>

        {/* Información y episodios */}
        <div style={{ flex: 1, minWidth: "260px" }}>
          <h2 style={{ marginBottom: "12px" }}>{character.name}</h2>
          <p>Estado: {character.status}</p>
          <p>Especie: {character.species}</p>
          <p>Género: {character.gender}</p>
          <p>Origen: {character.origin?.name}</p>
          <p>Ubicación: {character.location?.name}</p>

          <button
            onClick={() => toggleFavorite(character)}
            style={{
              marginTop: "12px",
              padding: "8px 14px",
              borderRadius: "6px",
              background: isFav ? "gold" : "#333",
              color: isFav ? "black" : "white",
              border: "none",
              cursor: "pointer",
              fontWeight: "bold",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              const target = e.currentTarget;
              target.style.transform = "translateY(-2px)";
              target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
            }}
            onMouseLeave={(e) => {
              const target = e.currentTarget;
              target.style.transform = "translateY(0)";
              target.style.boxShadow = "none";
            }}
          >
            {isFav ? "Quitar de favoritos ⭐" : "Agregar a favoritos ⭐"}
          </button>

          {/* Lista de episodios como mini-tarjetas */}
          {episodes.length > 0 && (
            <div style={{ marginTop: "20px" }}>
              <h3>Episodios:</h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                  gap: "10px",
                  maxHeight: "300px",
                  overflowY: "auto",
                  paddingTop: "8px",
                }}
              >
                {episodes.map((ep: any) => (
                  <div
                    key={ep.id}
                    style={{
                      background: "#2b2b2b",
                      color: "white",
                      padding: "6px 8px",
                      borderRadius: "6px",
                      textAlign: "center",
                      fontSize: "13px",
                      cursor: "default",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      const target = e.currentTarget;
                      target.style.transform = "translateY(-2px)";
                      target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
                    }}
                    onMouseLeave={(e) => {
                      const target = e.currentTarget;
                      target.style.transform = "translateY(0)";
                      target.style.boxShadow = "none";
                    }}
                  >
                    {ep.name} ({ep.episode})
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CharacterDetailPage;
