import { useEffect, useState, useRef } from "react";
import { GeoJSON, useMap } from "react-leaflet";
import axios from "axios";
import osmtogeojson from "osmtogeojson";
import L from "leaflet";

// ---- TYPY ----
// TODO: Dodano typy wojskowe zgodnie z poleceniem
type MilitaryType = 
  | "barracks" | "naval_base" | "airfield" | "training_area" 
  | "range" | "primary" | "office" | "danger_area" 
  | "shelter" | "bunker";

type GeoJSONData = GeoJSON.FeatureCollection;

// ---- LISTA TYPÓW ----
const MILITARY_TYPES: MilitaryType[] = [
  "barracks", "naval_base", "airfield", "training_area", 
  "range", "primary", "office", "danger_area", "shelter", "bunker"
];

// ---- ETYKIETY (Tłumaczenia) ----
// TODO: Dodano polskie tłumaczenia
const MILITARY_LABELS: Record<MilitaryType, string> = {
  barracks: "Koszary",
  naval_base: "Baza morska",
  airfield: "Lotnisko wojskowe",
  training_area: "Obszar szkoleniowy",
  range: "Poligon",
  primary: "Główny obiekt",
  office: "Biuro/Dowództwo",
  danger_area: "Strefa niebezpieczna",
  shelter: "Schron",
  bunker: "Bunkier"
};

export default function MilitaryOSMLayer() {
  // TODO: Domyślnie ustawione na bazę morską
  const [militaryType, setMilitaryType] = useState<MilitaryType>("naval_base");
  const [data, setData] = useState<GeoJSONData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const layerRef = useRef<L.GeoJSON | null>(null);
  const map = useMap();

  // ---- FUNKCJA POBIERANIA DANYCH ----
  const fetchData = async (type: MilitaryType) => {
    setLoading(true);
    setError(null);
    setData(null);

    // Zapytanie do API Overpass - pobiera dane z OpenStreetMap dla Polski
    const query = `
      [out:json][timeout:60];
      area["ISO3166-1"="PL"]->.a;
      (
        way["military"="${type}"](area.a);
        relation["military"="${type}"](area.a);
      );
      out geom;
    `;
    const requestUrl = "https://overpass.kumi.systems/api/interpreter?data=" + encodeURIComponent(query);

    try {
      // TODO: Wykorzystanie axios do pobrania danych
      const res = await axios.get(requestUrl);
      // TODO: Konwersja danych z OSM na GeoJSON
      const geojson = osmtogeojson(res.data) as GeoJSONData;
      setData(geojson);
    } catch (e) {
      console.error("Błąd Overpass:", e);
      setError("Nie udało się pobrać danych.");
    } finally {
      setLoading(false);
    }
  };

  // Pobieraj dane za każdym razem, gdy zmienisz typ przyciskiem
  useEffect(() => {
    fetchData(militaryType);
  }, [militaryType]);

  // TODO: Automatyczne dopasowanie widoku mapy do znalezionych obiektów
  useEffect(() => {
    if (!data || !layerRef.current) return;
    const bounds = layerRef.current.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { animate: true });
    }
  }, [data, map]);

  return (
    <>
      {/* ---- LOADER (Pasek ładowania) ---- */}
      {loading && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
          background: "rgba(0,0,0,0.6)", zIndex: 99999, display: "flex",
          alignItems: "center", justifyContent: "center", color: "white",
          fontSize: "20px", fontWeight: "bold"
        }}>
          Szukam obiektów: {MILITARY_LABELS[militaryType]}...
        </div>
      )}

      {/* ---- PANEL Z PRZYCISKAMI ---- */}
      <div style={{
        position: "absolute", top: "20px", left: "60px", zIndex: 9999,
        background: "rgba(255,255,255,0.9)", padding: "10px", borderRadius: "8px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.3)", maxWidth: "300px"
      }}>
        <div style={{ fontWeight: "bold", marginBottom: "8px" }}>Wybierz typ obiektów:</div>
        {MILITARY_TYPES.map((type) => (
          <button
            key={type}
            title={`Kliknij, aby zobaczyć: ${MILITARY_LABELS[type]}`}
            onClick={() => setMilitaryType(type)}
            style={{
              margin: "2px", padding: "5px 8px", borderRadius: "4px", border: "1px solid #333",
              background: type === militaryType ? "#c62828" : "#fff",
              color: type === militaryType ? "#fff" : "#000",
              cursor: "pointer", fontSize: "12px"
            }}
          >
            {MILITARY_LABELS[type]}
          </button>
        ))}
        {error && <div style={{ color: "red", marginTop: "5px", fontSize: "11px" }}>{error}</div>}
      </div>

      {/* ---- WARSTWA MAPY (Czerwone obszary) ---- */}
      {data && (
        <GeoJSON
          key={militaryType}
          data={data}
          ref={layerRef}
          style={() => ({
            color: "#ff0000",
            weight: 3,
            fillColor: "#ff0000",
            fillOpacity: 0.3,
          })}
        />
      )}
    </>
  );
}