"use client"

import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet"
import L from "leaflet"

// Component to recenter map when needed
function SetViewOnClick({ coords }) {
  const map = useMap()
  useEffect(() => {
    if (coords) {
      map.setView(coords, 15) // Increased zoom level for better view of Sasa area
    }
  }, [coords, map])
  return null
}

export default function VehicleMap({ vehicles, theme }) {
  // State to track which vehicle is selected
  const [selectedVehicle, setSelectedVehicle] = useState(null)

  // Set the map tile URL based on the theme
  const tileUrl =
    theme === "dark"
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

  // Fix Leaflet icon issues
  useEffect(() => {
    // This is needed to fix the marker icon issues with Leaflet in Next.js
    delete L.Icon.Default.prototype._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    })
  }, [])

  // Sasa, Davao City coordinates
  const sasaDavao = [7.1167, 125.65]

  return (
    <MapContainer
      center={sasaDavao}
      zoom={15} // Higher zoom level for better view of Sasa area
      style={{ height: "100%", width: "100%" }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url={tileUrl}
      />

      {/* Recenter map component */}
      <SetViewOnClick coords={selectedVehicle ? selectedVehicle.position : sasaDavao} />

      {/* Render vehicles */}
      {vehicles.map((vehicle) => (
        <Marker
          key={vehicle.id}
          position={vehicle.position}
          icon={L.divIcon({
            html: `<div class="flex items-center justify-center w-8 h-8 rounded-full ${
              vehicle.status === "idle" ? "bg-yellow-500" : "bg-blue-500"
            } text-white">
              ${vehicle.type === "delivery" ? "🚚" : "🚗"}
            </div>`,
            className: "custom-vehicle-icon",
            iconSize: [32, 32],
            iconAnchor: [16, 16],
          })}
          eventHandlers={{
            click: () => {
              setSelectedVehicle(vehicle)
            },
          }}
        >
          <Popup>
            <div className="p-2">
              <h3 className="font-bold">{vehicle.name}</h3>
              <p>Driver: {vehicle.driver}</p>
              <p>Status: {vehicle.status === "on-route" ? "On Route" : "Idle"}</p>
              <p>Destination: {vehicle.destination}</p>
              <p>ETA: {vehicle.eta}</p>
              <p>Speed: {Math.round(vehicle.speed)} mph</p>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Render geofence for selected vehicle */}
      {selectedVehicle && (
        <Circle
          center={selectedVehicle.position}
          radius={300} // 300 meters radius - smaller for Sasa's dense area
          pathOptions={{
            color: selectedVehicle.type === "delivery" ? "blue" : "green",
            fillColor: selectedVehicle.type === "delivery" ? "blue" : "green",
            fillOpacity: 0.2,
          }}
        />
      )}
    </MapContainer>
  )
}

