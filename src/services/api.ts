const BASE_URL = "https://rickandmortyapi.com/api";

export async function getCharacters(query = "") {
  const res = await fetch(`${BASE_URL}/character${query}`);
  if (!res.ok) {
    throw new Error("Error fetching characters");
  }
  return res.json();
}

export async function getCharacterById(id: any) {
  const res = await fetch(`${BASE_URL}/character/${id}`);
  if (!res.ok) {
    throw new Error(`Error fetching character with id ${id}`);
  }
  return res.json();
}
