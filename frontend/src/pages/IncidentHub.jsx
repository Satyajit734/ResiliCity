
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const API_URL = "http://localhost:8080/api/incidents";
const REPORT_ROUTE = "/ReportHazard";

const DEFAULT_CENTER = [23.5204, 87.3119];

const CITY_COORDINATES = {
 
  Durgapur: [23.5204, 87.3119],
  Kolkata: [22.5726, 88.3639],
  Midnapore: [22.4250, 87.3190],
  Asansol: [23.6739, 86.9524],
  Bardhaman: [23.2324, 87.8615],
  Howrah: [22.5958, 88.2636],
  Bankura: [23.2324, 87.0786],
  Delhi: [28.6139, 77.2090],
  Mumbai: [19.0760, 72.8777],
  Bengaluru: [12.9716, 77.5946],
  Chennai: [13.0827, 80.2707],
  Hyderabad: [17.3850, 78.4867],
 
};

const RESOLVED_STATUSES = [
  "RESOLVED",
  "COMPLETED",
  "SOLVED",
  "CLOSED",
  "DONE",
];

const SEVERITY = {
  CRITICAL: {
    rank: 4,
    label: "Critical",
    hex: "#ef4444",
    dot: "bg-red-500",
    bar: "bg-red-500",
    strip: "bg-red-500",
    badge: "bg-red-500/15 text-red-300 ring-red-500/30",
  },
  HIGH: {
    rank: 3,
    label: "High",
    hex: "#f97316",
    dot: "bg-orange-500",
    bar: "bg-orange-500",
    strip: "bg-orange-500",
    badge: "bg-orange-500/15 text-orange-300 ring-orange-500/30",
  },
  MEDIUM: {
    rank: 2,
    label: "Medium",
    hex: "#fbbf24",
    dot: "bg-amber-400",
    bar: "bg-amber-400",
    strip: "bg-amber-400",
    badge: "bg-amber-400/15 text-amber-300 ring-amber-400/30",
  },
  LOW: {
    rank: 1,
    label: "Low",
    hex: "#34d399",
    dot: "bg-emerald-400",
    bar: "bg-emerald-400",
    strip: "bg-emerald-400",
    badge: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30",
  },
};

const SEVERITY_ORDER = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

const FILTERS = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "RESOLVED", label: "Resolved" },
];

const glass =
  "rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#131e33]/55 to-[#0d1627]/35 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] backdrop-blur-xl";

const sevOf = (incident) =>
  SEVERITY[String(incident.severity || "").toUpperCase()] ||
  SEVERITY.LOW;

const isResolved = (incident) =>
  RESOLVED_STATUSES.includes(
    String(incident.status || "").toUpperCase()
  );

const hasCoords = (incident) => {
  const lat = Number(incident.latitude);
  const lng = Number(incident.longitude);

  return (
    incident.latitude != null &&
    incident.longitude != null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};

const getTime = (incident) =>
  Date.parse(
    incident.createdAt ||
      incident.reportedAt ||
      incident.createdDate ||
      incident.timestamp ||
      ""
  ) || 0;

function timeAgo(incident) {
  const time = getTime(incident);
  if (!time) return "";

  const minutes = Math.max(
    0,
    Math.floor((Date.now() - time) / 60000)
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;

  return new Date(time).toLocaleDateString();
}

function sortIncidents(list, mode) {
  const copy = [...list];

  if (mode === "NEWEST") {
    return copy.sort(
      (a, b) =>
        getTime(b) - getTime(a) ||
        Number(b.id || 0) - Number(a.id || 0)
    );
  }

  return copy.sort(
    (a, b) =>
      sevOf(b).rank - sevOf(a).rank ||
      Number(isResolved(a)) - Number(isResolved(b)) ||
      getTime(b) - getTime(a)
  );
}

function markerIcon(incident, selected) {
  const size = selected ? 32 : 26;

  if (isResolved(incident)) {
    return L.divIcon({
      className: "",
      html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:#10b981;border:3px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,.55)">
        <span style="color:white;font-size:17px;font-weight:bold">✓</span>
      </div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
  }

  const hex = sevOf(incident).hex;

  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${hex}33;display:flex;align-items:center;justify-content:center">
      <div style="width:${size - 12}px;height:${size - 12}px;border-radius:50%;background:${hex};border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,.55)"></div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function StatCard({ label, value, hint, accent }) {
  return (
    <div className={`${glass} p-4`}>
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${accent}`}>
        {value}
      </p>
      <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
    </div>
  );
}

function SeverityBreakdown({ levels, total }) {
  return (
    <div className={`${glass} p-4`}>
      <h2 className="text-sm font-semibold text-white">By severity</h2>

      <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {levels.map((level) => (
          <div key={level.key}>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className={`h-2.5 w-2.5 rounded-full ${level.dot}`} />
              {level.label}
            </div>

            <p className="mt-1 text-xl font-bold text-white">
              {level.count}
              <span className="ml-1.5 text-xs font-normal text-slate-500">
                {level.open} open
              </span>
            </p>

            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full ${level.bar}`}
                style={{
                  width: total
                    ? `${(level.count / total) * 100}%`
                    : "0%",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ incident }) {
  const resolved = isResolved(incident);
  const raw = String(incident.status || "PENDING").toUpperCase();
  const pending = raw === "PENDING";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        resolved
          ? "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30"
          : pending
          ? "bg-amber-400/10 text-amber-300 ring-amber-400/30"
          : "bg-sky-400/10 text-sky-300 ring-sky-400/30"
      }`}
    >
      {resolved
        ? "Resolved"
        : pending
        ? "Pending"
        : raw.charAt(0) + raw.slice(1).toLowerCase().replace(/_/g, " ")}
    </span>
  );
}

function IncidentCard({ incident, selected, onSelect }) {
  const sev = sevOf(incident);
  const resolved = isResolved(incident);

  const street = [
    incident.roadName,
    incident.streetName,
    incident.areaName,
  ]
    .filter(Boolean)
    .join(", ");

  const region = [incident.city, incident.district]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      type="button"
      onClick={() => onSelect(incident)}
      className={`${glass} relative flex h-full w-full gap-4 overflow-hidden p-4 pl-5 text-left transition hover:border-white/20 ${
        selected ? "!border-cyan-400/60 ring-1 ring-cyan-400/30" : ""
      } ${resolved ? "opacity-75" : ""}`}
    >
      <span
        className={`absolute inset-y-0 left-0 w-1 ${
          resolved ? "bg-emerald-400/60" : sev.strip
        }`}
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${sev.badge}`}
          >
            {sev.label}
          </span>
          <StatusBadge incident={incident} />
        </div>

        <h3 className="mt-2.5 text-base font-semibold text-white">
          {incident.title || "Untitled report"}
        </h3>

        {incident.description && (
          <p className="mt-1 line-clamp-2 text-sm text-slate-400">
            {incident.description}
          </p>
        )}

        <p className="mt-2.5 text-xs text-slate-500">
          {incident.hazardType && `${incident.hazardType} · `}
          {[street, region].filter(Boolean).join(" · ")}
          {timeAgo(incident) && ` · ${timeAgo(incident)}`}
        </p>
      </div>

      {incident.photoData && (
        <img
          src={incident.photoData}
          alt="Incident"
          className="hidden h-20 w-20 shrink-0 rounded-xl object-cover sm:block"
        />
      )}
    </button>
  );
}

function ErrorPanel({ error, onRetry, loading }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5"
    >
      <p className="text-sm font-semibold text-red-200">
        {error.message}
      </p>

      {error.network && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-red-300/90">
          <li>
            Check that Spring Boot is running on port 8080.
          </li>
          <li>
            Open{" "}
            <a
              href={API_URL}
              target="_blank"
              rel="noreferrer"
              className="break-all underline"
            >
              {API_URL}
            </a>{" "}
            in a new tab. It should return JSON.
          </li>
          <li>
            If the API works in a new tab but not here, check CORS
            configuration for your frontend origin.
          </li>
        </ul>
      )}

      <button
        type="button"
        onClick={onRetry}
        disabled={loading}
        className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-100 hover:bg-red-500/30 disabled:opacity-50"
      >
        {loading ? "Retrying..." : "Try again"}
      </button>
    </div>
  );
}

function LocateUser({ enabled, onLocated, onFailure }) {
  const map = useMap();

  useEffect(() => {
    if (!enabled) return;

    if (!navigator.geolocation) {
      onFailure("Your browser does not support geolocation.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const position = [coords.latitude, coords.longitude];
        map.flyTo(position, 13, { duration: 1 });
        onLocated(position);
      },
      () => {
        onFailure(
          "Location permission denied or unavailable. Showing the selected city instead."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [enabled, map, onLocated, onFailure]);

  return null;
}

function FlyToSelected({ target }) {
  const map = useMap();

  useEffect(() => {
    if (target) {
      map.flyTo(target, Math.max(map.getZoom(), 15), {
        duration: 0.7,
      });
    }
  }, [target, map]);

  return null;
}

function IncidentMap({
  incidents,
  selectedId,
  onSelect,
  mapCenter,
  locateUser,
  onLocated,
  onLocationFailure,
}) {
  const mapped = useMemo(
    () => incidents.filter(hasCoords),
    [incidents]
  );

  const selected = mapped.find(
    (incident) => String(incident.id) === String(selectedId)
  );

  const flyTarget = selected
    ? [Number(selected.latitude), Number(selected.longitude)]
    : null;

  return (
    <div className={`${glass} flex flex-col overflow-hidden`}>
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <h2 className="text-sm font-semibold text-white">Incident map</h2>
        <span className="text-xs text-slate-400">
          {mapped.length} on map
        </span>
      </div>

      <div className="p-3">
        <div className="overflow-hidden rounded-xl ring-1 ring-white/15 [&_.leaflet-container]:bg-[#08101d]/60">
          <MapContainer
            key={`${mapCenter[0]}-${mapCenter[1]}`}
            center={mapCenter}
            zoom={13}
            scrollWheelZoom={false}
            className="!h-[280px] !w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              opacity={0.85}
            />

            <LocateUser
              enabled={locateUser}
              onLocated={onLocated}
              onFailure={onLocationFailure}
            />

            <FlyToSelected target={flyTarget} />

            {mapped.map((incident) => (
              <Marker
                key={
                  incident.id ??
                  `${incident.latitude}-${incident.longitude}`
                }
                position={[
                  Number(incident.latitude),
                  Number(incident.longitude),
                ]}
                icon={markerIcon(
                  incident,
                  String(incident.id) === String(selectedId)
                )}
                eventHandlers={{
                  click: () => onSelect(incident),
                }}
              >
                <Popup>
                  <strong>{incident.title || "Incident report"}</strong>
                  <br />
                  {isResolved(incident)
                    ? "Resolved"
                    : `${sevOf(incident).label} · Open`}
                  <br />
                  {incident.city || ""}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
          {SEVERITY_ORDER.map((key) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${SEVERITY[key].dot}`}
              />
              {SEVERITY[key].label}
            </span>
          ))}
          <span className="text-emerald-300">✓ Resolved</span>
        </div>
      </div>
    </div>
  );
}

function IncidentHub() {
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [sortMode, setSortMode] = useState("SEVERITY");
  const [selectedId, setSelectedId] = useState(null);

  const [selectedCity, setSelectedCity] = useState("Durgapur");
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER);
  const [locateUser, setLocateUser] = useState(true);
  const [locationMessage, setLocationMessage] = useState("");

  const loadIncidents = useCallback(async (signal) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        signal,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(
          `The server replied with HTTP ${response.status}.`
        );
      }

      const data = await response.json();

      const reports = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
        ? data.content
        : null;

      if (!reports) {
        throw new Error(
          "The API response is not a report list. Check your backend response."
        );
      }

      setIncidents(reports);
    } catch (err) {
      if (err.name === "AbortError") return;

      const network =
        err instanceof TypeError ||
        /failed to fetch|networkerror/i.test(err.message || "");

      setError({
        network,
        message: network
          ? "Cannot connect to the incident API. Check the backend and CORS settings."
          : err.message || "Could not load reports.",
      });
    } finally {
      if (signal?.aborted) return;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadIncidents(controller.signal);

    return () => controller.abort();
  }, [loadIncidents]);

  const stats = useMemo(() => {
    const total = incidents.length;
    const resolved = incidents.filter(isResolved).length;

    const levels = SEVERITY_ORDER.map((key) => {
      const list = incidents.filter(
        (incident) => sevOf(incident) === SEVERITY[key]
      );

      return {
        key,
        ...SEVERITY[key],
        count: list.length,
        open: list.filter((incident) => !isResolved(incident)).length,
      };
    });

    return {
      total,
      resolved,
      pending: total - resolved,
      criticalOpen: incidents.filter(
        (incident) =>
          !isResolved(incident) &&
          sevOf(incident) === SEVERITY.CRITICAL
      ).length,
      rate: total ? Math.round((resolved / total) * 100) : 0,
      levels,
    };
  }, [incidents]);

  const visible = useMemo(() => {
    const filtered = incidents.filter((incident) => {
      if (filter === "RESOLVED") return isResolved(incident);
      if (filter === "PENDING") return !isResolved(incident);
      return true;
    });

    return sortIncidents(filtered, sortMode);
  }, [incidents, filter, sortMode]);

  const filterCount = {
    ALL: stats.total,
    PENDING: stats.pending,
    RESOLVED: stats.resolved,
  };

  const handleLocated = useCallback((position) => {
    setMapCenter(position);
    setLocateUser(false);
    setLocationMessage("Showing your current location.");
  }, []);

  const handleLocationFailure = useCallback((message) => {
    setLocateUser(false);
    setLocationMessage(message);
  }, []);

  const handleCityChange = (event) => {
    const city = event.target.value;

    setSelectedCity(city);
    setLocateUser(false);
    setLocationMessage(`Showing ${city}.`);
    setMapCenter(CITY_COORDINATES[city] || DEFAULT_CENTER);
    setSelectedId(null);
  };

  const handleUseLocation = () => {
    setLocationMessage("Finding your location...");
    setLocateUser(true);
  };

  return (
    <main className="min-h-screen bg-[#060b15] bg-[radial-gradient(ellipse_70%_45%_at_50%_-10%,rgba(34,211,238,0.14),transparent),radial-gradient(ellipse_40%_30%_at_100%_100%,rgba(56,189,248,0.07),transparent)] px-4 pb-12 pt-7 text-white antialiased sm:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              ResiliCity · Emergency response
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
              Incident hub
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadIncidents()}
              disabled={loading}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-slate-300 hover:bg-white/[0.07] disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>

            <button
              type="button"
              onClick={() => navigate(REPORT_ROUTE)}
              className="rounded-xl bg-gradient-to-r from-cyan-300 to-sky-400 px-5 py-2.5 text-sm font-bold text-slate-950"
            >
              Report a hazard
            </button>
          </div>
        </header>

        <section className={`${glass} flex flex-wrap items-center gap-3 p-4`}>
          <label htmlFor="map-city" className="text-sm text-slate-300">
            Map location
          </label>

          <select
            id="map-city"
            value={selectedCity}
            onChange={handleCityChange}
            className="rounded-lg border border-white/10 bg-[#08101d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
          >
            {Object.keys(CITY_COORDINATES).map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleUseLocation}
            className="rounded-lg border border-cyan-400/30 px-3 py-2 text-sm text-cyan-300 hover:bg-cyan-400/10"
          >
            Use my location
          </button>

          {locationMessage && (
            <p className="text-xs text-slate-400" role="status">
              {locationMessage}
            </p>
          )}
        </section>

        <section className="grid items-start gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="grid grid-cols-2 gap-4">
              <StatCard
                label="Total reports"
                value={stats.total}
                hint="Submitted by residents"
                accent="text-white"
              />
              <StatCard
                label="Critical"
                value={stats.criticalOpen}
                hint="Open and need action now"
                accent="text-red-400"
              />
              <StatCard
                label="Pending"
                value={stats.pending}
                hint="Waiting to be solved"
                accent="text-amber-300"
              />
              <StatCard
                label="Resolved"
                value={stats.resolved}
                hint={`${stats.rate}% of all reports`}
                accent="text-emerald-300"
              />
            </div>

            <SeverityBreakdown
              levels={stats.levels}
              total={stats.total}
            />
          </div>

          <div className="lg:col-span-5">
            <IncidentMap
              incidents={incidents}
              selectedId={selectedId}
              onSelect={(incident) => setSelectedId(incident.id)}
              mapCenter={mapCenter}
              locateUser={locateUser}
              onLocated={handleLocated}
              onLocationFailure={handleLocationFailure}
            />
          </div>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-semibold text-white">Reports</h2>

              <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
                {FILTERS.map((item) => {
                  const active = filter === item.value;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setFilter(item.value)}
                      className={`rounded-lg px-3.5 py-1.5 text-sm ${
                        active
                          ? "bg-cyan-400/15 font-semibold text-cyan-200"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {item.label}
                      <span className="ml-1.5 text-xs opacity-70">
                        {filterCount[item.value]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-400">
              Sort by
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value)}
                className="rounded-lg border border-white/10 bg-[#08101d] px-3 py-2 text-sm text-slate-200"
              >
                <option value="SEVERITY">Most severe first</option>
                <option value="NEWEST">Newest first</option>
              </select>
            </label>
          </div>

          {error ? (
            <ErrorPanel
              error={error}
              onRetry={() => loadIncidents()}
              loading={loading}
            />
          ) : loading && incidents.length === 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className={`${glass} h-32 animate-pulse`}
                />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className={`${glass} px-6 py-14 text-center`}>
              <p className="text-base font-semibold text-white">
                {incidents.length === 0
                  ? "No hazard reports yet"
                  : "No reports in this view"}
              </p>

              <p className="mt-1 text-sm text-slate-400">
                {incidents.length === 0
                  ? "Reports submitted by residents will show up here."
                  : "Try a different filter."}
              </p>

              {incidents.length === 0 && (
                <button
                  type="button"
                  onClick={() => navigate(REPORT_ROUTE)}
                  className="mt-5 rounded-xl bg-cyan-400/10 px-4 py-2.5 text-sm font-semibold text-cyan-300"
                >
                  Report a hazard
                </button>
              )}
            </div>
          ) : (
            <>
              {loading && (
                <p className="mb-3 text-xs text-slate-400">
                  Refreshing reports...
                </p>
              )}

              <div className="grid gap-3 md:grid-cols-2">
                {visible.map((incident) => (
                  <IncidentCard
                    key={
                      incident.id ??
                      `${incident.title}-${getTime(incident)}`
                    }
                    incident={incident}
                    selected={
                      String(incident.id) === String(selectedId)
                    }
                    onSelect={(item) => setSelectedId(item.id)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default IncidentHub;
