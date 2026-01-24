import { useEffect, useState, useRef } from "react";
import { GeoJSON, useMap } from "react-leaflet";
import "./MilitaryLayer.css"; // Importujemy style z pliku CSS

type MilitaryType = "barracks" | "naval_base" | "airfield" | "training_area" | "range" | "primary" | "office" | "danger_area" | "shelter" | "bunker" | "all";

const MILITARY_TYPES: MilitaryType[] = ["barracks", "naval_base", "airfield", "training_area", "range", "primary", "office", "danger_area", "shelter", "bunker"];

const MILITARY_LABELS: Record<string, string> = {
  barracks: "Koszary",
  naval_base: "Baza morska",
  airfield: "Lotnisko wojskowe",
  training_area: "Poligon",
  range: "Strzelnica",
  primary: "Obiekt główny",
  office: "Biuro",
  danger_area: "Strefa niebezpieczna",
  shelter: "Schron",
  bunker: "Bunkier",
  all: "Wszystkie warstwy"
};

export default function MilitaryOSMLayer() {
  const [militaryType, setMilitaryType] = useState<MilitaryType>("naval_base");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const map = useMap();
  const layerRef = useRef<any>(null);

  const [color, setColor] = useState("#ff0000");
  const [weight, setWeight] = useState(6);
  const [opacity, setOpacity] = useState(0.5);

  const fetchData = async (type: MilitaryType) => {
    setLoading(true);
    setData(null);
    
   
    const url = type === "all" ? "/data/naval_base.json" : `/data/${type}.json`; 
    
    try {
      const result = await fetch(url);
      if (result.ok) {
        const geojson = await result.json();
        setData(geojson);
      }
    } catch (error) {
      console.error("Błąd ładowania:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(militaryType); }, [militaryType]);

  useEffect(() => {
    if (data && layerRef.current) {
      const bounds = layerRef.current.getBounds();
      if (bounds.isValid()) map.fitBounds(bounds);
    }
  }, [data]);

  return (
    <>
      {/* PANEL PRZYCISKÓW (Zadanie nr 3) */}
      <div className="controls-panel">
        <strong>Typ obiektu:</strong>
        {MILITARY_TYPES.map((type) => (
          <button key={type} onClick={() => setMilitaryType(type)} style={{ background: militaryType === type ? color : "#eee" }}>
            {MILITARY_LABELS[type]}
          </button>
        ))}
        {/* Przycisk Pokaż wszystkie (Zadanie nr 3) */}
        <button onClick={() => setMilitaryType("all")} style={{ background: militaryType === "all" ? "gold" : "#eee", marginTop: "10px", fontWeight: "bold" }}>
          Pokaż wszystkie warstwy naraz
        </button>
      </div>

      {/* LEGENDA (Zadanie nr 1) */}
      <div className="legend-panel">
        <h3 style={{ margin: "0 0 10px 0" }}>Legenda</h3>
        <p><strong>Typ:</strong> {MILITARY_LABELS[militaryType]}</p>
        <p><strong>Liczba obiektów:</strong> {data ? data.features.length : 0}</p>
      </div>

      {/* ZMIANA STYLU (Zadanie nr 2) */}
      <div className="style-panel">
        <strong>Styl warstwy</strong>
        <div className="style-input-group">
          <label>Kolor:</label>
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        </div>
        <div className="style-input-group">
          <label>Grubość: {weight}</label>
          <input type="range" min="1" max="20" value={weight} onChange={(e) => setWeight(parseInt(e.target.value))} />
        </div>
        <div className="style-input-group">
          <label>Przezroczystość: {opacity}</label>
          <input type="range" min="0" max="1" step="0.1" value={opacity} onChange={(e) => setOpacity(parseFloat(e.target.value))} />
        </div>
      </div>

      {data && (
        <GeoJSON
          key={`${militaryType}-${color}-${weight}-${opacity}`} 
          data={data}
          ref={layerRef}
          style={() => ({
            color: color,
            weight: weight,
            fillColor: color,
            fillOpacity: opacity,
          })}
        />
      )}
    </>
  );
}