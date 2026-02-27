import React, { useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { kml } from "@tmcw/togeojson";
import MarkerClusterGroup from "react-leaflet-cluster";
import * as turf from "@turf/turf";


function FitBounds({ data }) {
  const map = useMap();

  React.useEffect(() => {
    if (data) {
      const layer = L.geoJSON(data);
      map.fitBounds(layer.getBounds(), { padding: [40, 40] });
    }
  }, [data, map]);

  return null;
}

function App() {
  const [geoData, setGeoData] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [area, setArea] = useState(null);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const text = await file.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, "text/xml");
    const converted = kml(xml);

    setGeoData(converted);

    // Calculate Area (if polygon)
    const polygons = converted.features.filter(
      (f) => f.geometry.type.includes("Polygon")
    );

    if (polygons.length > 0) {
      const totalArea = polygons.reduce((acc, poly) => {
        return acc + turf.area(poly);
      }, 0);

      setArea((totalArea / 1000000).toFixed(2)); // in sq km
    }
  };

  const { polygons, points } = useMemo(() => {
    if (!geoData) return { polygons: [], points: [] };

    return {
      polygons: geoData.features.filter((f) =>
        f.geometry.type.includes("Polygon")
      ),
      points: geoData.features.filter(
        (f) => f.geometry.type === "Point"
      ),
    };
  }, [geoData]);

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <div
        style={{
          width: "300px",
          background: "#1e293b",
          color: "white",
          padding: "15px",
          overflowY: "auto",
        }}
      >
        <h3>GIS Dashboard</h3>
        <input type="file" accept=".kml" onChange={handleUpload} />

        {area && (
          <p style={{ marginTop: "10px" }}>
            <strong>Total Area:</strong> {area} sq.km
          </p>
        )}

        <hr />

        <h4>Features</h4>
        {geoData &&
          geoData.features.map((f, i) => (
            <div
              key={i}
              style={{
                padding: "5px",
                cursor: "pointer",
                background:
                  selectedFeature === i ? "#334155" : "transparent",
              }}
              onClick={() => setSelectedFeature(i)}
            >
              {f.properties?.name || `Feature ${i + 1}`}
            </div>
          ))}
      </div>

      {/* Map */}
      <div style={{ flex: 1 }}>
        <MapContainer
          center={[20.5937, 78.9629]}
          zoom={5}
          style={{ height: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Polygons */}
          {polygons.length > 0 && (
            <GeoJSON
              data={polygons}
              style={(feature) => ({
                color: "red",
                weight: 3,
                fillColor: "orange",
                fillOpacity: 0.4,
              })}
            />
          )}

          {/* Clustered Markers */}
          <MarkerClusterGroup>
            {points.map((point, i) => (
              <GeoJSON
                key={i}
                data={point}
                pointToLayer={(feature, latlng) =>
                  L.circleMarker(latlng, {
                    radius: 6,
                    fillColor: "blue",
                    color: "white",
                    weight: 1,
                    fillOpacity: 1,
                  })
                }
              />
            ))}
          </MarkerClusterGroup>

          {geoData && <FitBounds data={geoData} />}
        </MapContainer>
      </div>
    </div>
  );
}

export default App;