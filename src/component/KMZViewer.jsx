import React, { useState } from "react";
import JSZip from "jszip";
import { kml } from "@tmcw/togeojson";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function KMZViewer() {
  const [geoData, setGeoData] = useState(null);

  const handleFile = async (event) => {
    const file = event.target.files[0];

    const zip = await JSZip.loadAsync(file);
    const kmlFile = Object.values(zip.files).find(f =>
      f.name.endsWith(".kml")
    );

    const kmlText = await kmlFile.async("text");

    const parser = new DOMParser();
    const kmlDom = parser.parseFromString(kmlText, "text/xml");

    const geoJson = kml(kmlDom);

    setGeoData(geoJson);
  };

  return (
    <div>
      <input type="file" accept=".kmz" onChange={handleFile} />

      {geoData && (
        <MapContainer
          center={[20.5937, 78.9629]}
          zoom={6}
          style={{ height: "500px", width: "100%" }}
        >
          <TileLayer
            attribution="© OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <GeoJSON data={geoData} />
        </MapContainer>
      )}
    </div>
  );
}

export default KMZViewer;