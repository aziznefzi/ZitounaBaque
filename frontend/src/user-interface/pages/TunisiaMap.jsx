import React, { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import useTokens from '../../hocks/themeToken'
import { useTranslation } from 'react-i18next'

// Fix Leaflet default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Helper to determine status color
export const getBranchStatusColor = (status) => {
  switch ((status || '').toLowerCase()) {
    case 'operational':
    case 'open':
      return '#10b981' // Green (Open)
    case 'maintenance':
      return '#f59e0b' // Amber (Maintenance)
    case 'closed':
      return '#ef4444' // Red (Closed)
    default:
      return '#10b981'
  }
}

export const getBranchStatusText = (status, t) => {
  const translate = t || ((key, fallback) => fallback)
  switch ((status || '').toLowerCase()) {
    case 'operational':
    case 'open':
      return translate('user.map.statusOperational', 'Operational (Open)')
    case 'maintenance':
      return translate('user.map.statusMaintenance', 'Under Maintenance')
    case 'closed':
      return translate('user.map.statusClosed', 'Closed')
    default:
      return translate('user.map.statusOperationalDefault', 'Operational')
  }
}

// Custom colored marker factory based on status
const makeIcon = (statusColor, isSelected) => {
  const size = isSelected ? 36 : 28
  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="${size}" height="${size * 1.5}">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 24 12 24s12-15 12-24C24 5.373 18.627 0 12 0z"
        fill="${statusColor}" stroke="white" stroke-width="${isSelected ? 3 : 1.5}" opacity="${isSelected ? 1 : 0.95}"/>
      <circle cx="12" cy="12" r="5" fill="white" opacity="0.95"/>
    </svg>
  `)
  return L.divIcon({
    html: `<img src="data:image/svg+xml,${svg}" style="width:${size}px;height:${size * 1.5}px;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.4))"/>`,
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
    if (branch && branch.lat && branch.lng) {
      map.flyTo([branch.lat, branch.lng], 13, { duration: 1 })
    }
  }, [branch, map])
  return null
}

export default function TunisiaMap({ branches = [], selectedBranch, onSelectBranch }) {
  const { background, border, button, text, accent } = useTokens()
  const { t } = useTranslation()

  return (
    <div
      style={{
        border: `1px solid ${border?.default || '#e5e7eb'}`,
        borderRadius: 16,
        overflow: 'hidden',
        height: '100%',
        minHeight: 400,
        position: 'relative',
      }}
    >
      <MapContainer
        center={[34.0, 9.5]}   // Tunisia centre
        zoom={6}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%', minHeight: 400 }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FlyToSelected branch={selectedBranch} />

        {branches.map(branch => {
          const isSelected = selectedBranch?.name === branch.name || selectedBranch?._id === branch._id || selectedBranch?.id === branch.id
          const statusColor = getBranchStatusColor(branch.status)
          const statusText = getBranchStatusText(branch.status, t)

          return (
            <Marker
              key={branch._id || branch.id || branch.name}
              position={[branch.lat || 36.8002, branch.lng || 10.1865]}
              icon={makeIcon(statusColor, isSelected)}
              eventHandlers={{ click: () => onSelectBranch(branch) }}
            >
              <Popup>
                <div style={{ minWidth: 200, fontFamily: 'Inter, sans-serif', padding: 2 }}>
                  <div className="flex items-center justify-between gap-2" style={{ marginBottom: 6 }}>
                    <div style={{ fontWeight: 800, fontSize: 14, color: button?.primary || '#2e7d32' }}>
                      {branch.name}
                    </div>
                    <span
                      style={{
                        background: `${statusColor}20`,
                        color: statusColor,
                        padding: '2px 8px',
                        borderRadius: 12,
                        fontSize: 10,
                        fontWeight: 800,
                        textTransform: 'capitalize',
                      }}
                    >
                      {statusText}
                    </span>
                  </div>

                  <div style={{ fontSize: 11, color: '#4b5563', lineHeight: 1.6 }}>
                    <div>📍 <strong>{t('user.map.addressLabel')}</strong> {branch.address || branch.city}</div>
                    <div>👤 <strong>{t('user.map.managerLabel')}</strong> {branch.manager || t('user.map.defaultManager')}</div>
                    <div>📞 <strong>{t('user.map.phoneLabel')}</strong> {branch.phone || '+216 71 000 000'}</div>
                    <div>🕐 <strong>{t('user.map.hoursLabel')}</strong> {branch.hours || '08:00 - 16:30'}</div>
                  </div>

                  <button
                    onClick={() => onSelectBranch(branch)}
                    style={{
                      marginTop: 10,
                      background: button?.primary || '#2e7d32',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 8,
                      padding: '6px 12px',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      width: '100%',
                    }}
                  >
                    {t('user.map.selectBranchBtn')}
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
