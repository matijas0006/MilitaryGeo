import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import MilitaryOSMLayer from "./MilitaryLayer";

export default function App() {
  // Współrzędne środka Polski
  const center: [number, number] = [52.069167, 19.480556];

  return (
    <MapContainer center={center} zoom={6} style={{ height: "100vh", width: "100vw" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <MilitaryOSMLayer />
    </MapContainer>
  );
}