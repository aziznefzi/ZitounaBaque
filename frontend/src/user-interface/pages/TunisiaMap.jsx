import React, { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import useTokens from '../../hocks/themeToken'

// Fix Leaflet default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom colored marker factory
const makeIcon = (color, isSelected) => {
  const size = isSelected ? 36 : 28
  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="${size}" height="${size * 1.5}">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 24 12 24s12-15 12-24C24 5.373 18.627 0 12 0z"
        fill="${color}" stroke="white" stroke-width="${isSelected ? 2.5 : 1.5}" opacity="${isSelected ? 1 : 0.9}"/>
      <circle cx="12" cy="12" r="5" fill="white" opacity="0.9"/>
    </svg>
  `)
  return L.divIcon({
    html: `<img src="data:image/svg+xml,${svg}" style="width:${size}px;height:${size * 1.5}px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35))"/>`,
    className: '',
    iconSize: [size, size * 1.5],
    iconAnchor: [size / 2, size * 1.5],
    popupAnchor: [0, -size * 1.5],
  })
}

// Auto-fly to selected branch
function FlyToSelected({ branch }) {
  const map = useMap()
  useEffect(() => {
    if (branch) {
      map.flyTo([branch.lat, branch.lng], 13, { duration: 1 })
    }
  }, [branch, map])
  return null
}

export default function TunisiaMap({ branches, selectedBranch, onSelectBranch }) {
  const { background, border, button, text, accent } = useTokens()

  return (
    <div
      style={{
        border: `1px solid ${border.default}`,
        borderRadius: 16,
        overflow: 'hidden',
        height: '100%',
        minHeight: 380,
        position: 'relative',
      }}
    >
      <MapContainer
        center={[33.8869, 9.5375]}   // Tunisia centre
        zoom={6}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%', minHeight: 380 }}
        zoomControl={true}
      >
        {/* Dark / light tile */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FlyToSelected branch={selectedBranch} />

        {branches.map(branch => {
          const isSelected = selectedBranch?.id === branch.id
          const color = isSelected ? button.primary : accent.main
          return (
            <Marker
              key={branch.id}
              position={[branch.lat, branch.lng]}
              icon={makeIcon(color, isSelected)}
              eventHandlers={{ click: () => onSelectBranch(branch) }}
            >
              <Popup>
                <div style={{ minWidth: 180, fontFamily: 'Inter, sans-serif' }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: button.primary, marginBottom: 4 }}>
                    {branch.name}
                  </div>
                  <div style={{ fontSize: 11, color: '#555', lineHeight: 1.6 }}>
                    <div>📍 {branch.address}</div>
                    <div>📞 {branch.phone}</div>
                    <div>🕐 {branch.hours}</div>
                  </div>
                  <button
                    onClick={() => onSelectBranch(branch)}
                    style={{
                      marginTop: 8,
                      background: button.primary,
                      color: '#fff',
                      border: 'none',
                      borderRadius: 8,
                      padding: '5px 12px',
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: 'pointer',
                      width: '100%',
                    }}
                  >
                    Select this branch
                  </button>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
