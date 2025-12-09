'use client'

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const markerIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

async function reverseGeocode(lat: number, lon: number) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
    { headers: { 'User-Agent': 'PKL-App/1.0 (contact: admin@smk.sch.id)' } }
  )
  const data = await res.json()
  return data.display_name || ''
}


export default function MapComponent({ latitude, longitude, setFormData, setLoadingAddr }: any) {
  function LocationPicker() {
    useMapEvents({
      click: async (e) => {
        setLoadingAddr(true)
        const addr = await reverseGeocode(e.latlng.lat, e.latlng.lng)
        setLoadingAddr(false)

        setFormData((prev: any) => ({
          ...prev,
          latitude: e.latlng.lat,
          longitude: e.latlng.lng,
          alamat: addr,
        }))
      },
    })
    return null
  }

  return (
    <MapContainer center={[latitude, longitude]} zoom={15} className="h-full w-full">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Marker position={[latitude, longitude]} icon={markerIcon} />
      <LocationPicker />
    </MapContainer>
  )
}
