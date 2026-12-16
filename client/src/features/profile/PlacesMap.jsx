import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../../contexts/ThemeContext';
import { formatMoney, formatMonthYear } from '../../utils/formatNumber';

// TV1 – Bản đồ Leaflet các nơi đã đi. File này được tải lười (React.lazy) từ ProfilePlaces,
// nên thư viện Leaflet chỉ tải về khi người xem mở tab "Bản đồ đã đi".

// Nền bản đồ CARTO (dữ liệu OpenStreetMap): bản sáng cho giao diện sáng, bản tối cho chế độ tối
const TILES = {
  light: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
};
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

// Màu chấm theo màu nhấn của giao diện (giống --noma-primary trong index.css)
const MARKER = {
  light: { fill: '#0e7bbd', active: '#0a679f', stroke: '#ffffff' },
  dark: { fill: '#d97b3f', active: '#c4652f', stroke: '#0a0a0a' },
};

const FIT_OPTIONS = { padding: [36, 36], maxZoom: 9 };
const FOCUS_ZOOM = 11;

// Chấm to dần theo số nhật ký ở nơi đó, tối đa 18px
const radiusFor = (count) => Math.min(7 + Math.sqrt(count) * 3, 18);

// Nằm trong MapContainer để lấy được đối tượng map qua useMap().
// Chọn một nơi: bay tới và mở popup. Bỏ chọn: thu về toàn bộ các nơi.
const MapFocus = ({ bounds, selectedPlace, markerRefs }) => {
  const map = useMap();

  useEffect(() => {
    if (!selectedPlace) {
      map.closePopup();
      map.flyToBounds(bounds, FIT_OPTIONS);
      return;
    }
    map.flyTo([selectedPlace.lat, selectedPlace.lng], Math.max(map.getZoom(), FOCUS_ZOOM));
    markerRefs.current.get(selectedPlace.name)?.openPopup();
  }, [map, bounds, selectedPlace, markerRefs]);

  return null;
};

const PlacePopup = ({ place }) => (
  <div className="flex min-w-[180px] flex-col gap-1">
    <p className="font-display text-base font-semibold text-ink">{place.name}</p>
    <p className="text-xs text-muted">
      {place.postCount} nhật ký · {formatMoney(place.totalCost)}
      {place.lastTravelDate && ` · lần gần nhất ${formatMonthYear(place.lastTravelDate)}`}
    </p>
    {place.latestPost && (
      <Link to={`/posts/${place.latestPost._id}`} className="noma-map-link mt-1 text-sm font-semibold">
        {place.latestPost.title} →
      </Link>
    )}
  </div>
);

const PlacesMap = ({ places, selected, onSelect }) => {
  const { isDark } = useTheme();
  const markerRefs = useRef(new Map());
  const markerColor = isDark ? MARKER.dark : MARKER.light;

  const bounds = useMemo(() => places.map((p) => [p.lat, p.lng]), [places]);
  const selectedPlace = places.find((p) => p.name === selected) ?? null;

  return (
    // isolate: các lớp của Leaflet (z-index tới 1000) không đè lên header, menu hay modal của trang
    <div className="noma-map isolate h-full overflow-hidden rounded-[18px] border border-line bg-surface">
      <MapContainer
        bounds={bounds}
        boundsOptions={FIT_OPTIONS}
        scrollWheelZoom={false}
        className="h-full w-full"
        aria-label="Bản đồ các nơi đã đi"
      >
        <TileLayer key={isDark ? 'dark' : 'light'} url={isDark ? TILES.dark : TILES.light} attribution={ATTRIBUTION} />

        {places.map((place) => {
          const active = place.name === selected;
          return (
            <CircleMarker
              key={place.name}
              center={[place.lat, place.lng]}
              radius={radiusFor(place.postCount) + (active ? 3 : 0)}
              pathOptions={{
                color: markerColor.stroke,
                weight: 2,
                fillColor: active ? markerColor.active : markerColor.fill,
                fillOpacity: 0.9,
              }}
              ref={(marker) => {
                if (marker) markerRefs.current.set(place.name, marker);
                else markerRefs.current.delete(place.name);
              }}
              eventHandlers={{ click: () => onSelect(place.name) }}
            >
              <Popup>
                <PlacePopup place={place} />
              </Popup>
            </CircleMarker>
          );
        })}

        <MapFocus bounds={bounds} selectedPlace={selectedPlace} markerRefs={markerRefs} />
      </MapContainer>
    </div>
  );
};

export default PlacesMap;
