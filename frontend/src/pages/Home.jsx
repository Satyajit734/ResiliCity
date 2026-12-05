import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from "react-leaflet";

const API_URL = "http://localhost:8080/api/incidents";

const demoIncidents = [
  {
    id: "demo-1",
    title: "Severe Waterlogging",
    hazardType: "Waterlogging",
    city: "City Centre, Durgapur",
    severity: "HIGH",
    status: "ACTIVE",
    latitude: 23.5204,
    longitude: 87.3119,
  },
  {
    id: "demo-2",
    title: "Damaged Road",
    hazardType: "Bad Road",
    city: "Benachity, Durgapur",
    severity: "MEDIUM",
    status: "ACTIVE",
    latitude: 23.535,
    longitude: 87.29,
  },
  {
    id: "demo-3",
    title: "Fallen Electric Pole",
    hazardType: "Electric Pole",
    city: "Bidhannagar, Durgapur",
    severity: "HIGH",
    status: "ACTIVE",
    latitude: 23.55,
    longitude: 87.31,
  },
];

const severityColors = {
  LOW: "#34d399",
  MEDIUM: "#fbbf24",
  HIGH: "#fb7185",
  CRITICAL: "#ef4444",
};

function getSeverity(incident) {
  return (incident.severity || "MEDIUM").toUpperCase();
}

function getSeverityColor(severity) {
  return severityColors[severity] || "#38bdf8";
}

function getTitle(incident) {
  return incident.title || incident.hazardType || "Reported Incident";
}

function getLocation(incident) {
  return (
    incident.areaName ||
    incident.city ||
    incident.district ||
    incident.location ||
    "Location unavailable"
  );
}

function getStatus(incident) {
  return (incident.status || "ACTIVE").toUpperCase();
}

function getIcon(incident) {
  const type = (incident.hazardType || "").toLowerCase();

  if (type.includes("water")) return "🌊";
  if (type.includes("road")) return "🚧";
  if (type.includes("electric") || type.includes("wire")) return "⚡";
  if (type.includes("fire")) return "🔥";
  if (type.includes("collapse")) return "🏚️";

  return "🚨";
}

function formatTime(date) {
  if (!date) return "Recently reported";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Recently reported";
  }

  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ---------------- MAP ----------------

function MiniMap({ incidents }) {
  const mapIncidents = incidents.filter(
    (incident) =>
      incident.latitude !== null &&
      incident.longitude !== null &&
      incident.latitude !== undefined &&
      incident.longitude !== undefined &&
      Number.isFinite(Number(incident.latitude)) &&
      Number.isFinite(Number(incident.longitude))
  );

  return (
    // FIX: `isolate` creates its own stacking context, so Leaflet's
    // internal z-indexes (200-800) can never escape and cover the navbar.
    <div className="relative isolate z-0 h-[210px] overflow-hidden rounded-xl border border-white/10 sm:h-[235px]">
      <MapContainer
        center={[23.5204, 87.3119]}
        zoom={12}
        scrollWheelZoom={false}
        className="relative z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {mapIncidents.map((incident, index) => (
          <CircleMarker
            key={incident.id || index}
            center={[Number(incident.latitude), Number(incident.longitude)]}
            radius={7}
            pathOptions={{
              color: getSeverityColor(getSeverity(incident)),
              fillColor: getSeverityColor(getSeverity(incident)),
              fillOpacity: 0.9,
              weight: 2,
            }}
          >
            <Popup>
              <strong>{getTitle(incident)}</strong>
              <br />
              {getLocation(incident)}
              <br />
              Severity: {getSeverity(incident)}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* FIX: z-[500] -> z-10 (only needs to be above the map inside this box) */}
      <div className="pointer-events-none absolute left-2.5 top-2.5 z-10">
        <div className="rounded-lg border border-white/10 bg-[#0B1220]/95 px-3 py-2 backdrop-blur-xl">
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-cyan-400">
            Geographic intelligence
          </p>

          <p className="mt-1 text-[11px] font-semibold text-white">
            Durgapur, West Bengal
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 flex gap-2">
        <span className="rounded-md bg-[#0B1220]/95 px-2 py-1 text-[9px] text-white">
          <span className="mr-1 text-red-400">●</span>
          High
        </span>

        <span className="rounded-md bg-[#0B1220]/95 px-2 py-1 text-[9px] text-white">
          <span className="mr-1 text-yellow-400">●</span>
          Medium
        </span>
      </div>
    </div>
  );
}

// ---------------- STAT CARD ----------------

function StatCard({ icon, label, value, color }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#101D2B] p-3 transition hover:border-white/15">
      <div className="flex items-center justify-between">
        <span className="text-lg">{icon}</span>

        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>

      <p className="mt-2 text-xl font-black tracking-tight text-white">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-slate-400">{label}</p>
    </div>
  );
}

// ---------------- INCIDENT CARD ----------------

function IncidentCard({ incident }) {
  const severity = getSeverity(incident);

  return (
    <div className="group rounded-xl border border-white/[0.07] bg-[#101D2B] p-3 transition-all duration-300 hover:border-cyan-400/30 hover:bg-[#142536]">
      <div className="flex items-start gap-2.5">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base"
          style={{
            backgroundColor: `${getSeverityColor(severity)}15`,
          }}
        >
          {getIcon(incident)}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs font-bold text-white">
            {getTitle(incident)}
          </h3>

          <p className="mt-1 truncate text-[10px] text-slate-400">
            📍 {getLocation(incident)}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className="rounded-md px-2 py-1 text-[9px] font-bold"
              style={{
                color: getSeverityColor(severity),
                backgroundColor: `${getSeverityColor(severity)}15`,
              }}
            >
              {severity}
            </span>

            <span className="text-[9px] text-slate-500">
              {formatTime(incident.createdAt)}
            </span>
          </div>
        </div>

        <span
          className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${
            getStatus(incident) === "RESOLVED"
              ? "bg-emerald-400"
              : "animate-pulse bg-red-400"
          }`}
        />
      </div>
    </div>
  );
}

// ---------------- QUICK ACTION ----------------

function ActionCard({ icon, title, description, label, to, color }) {
  return (
    <Link
      to={to}
      className="group rounded-xl border border-white/[0.07] bg-[#101D2B] p-4 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-[#142536]"
    >
      <div
        className="flex h-9 w-9 items-center justify-center rounded-lg text-lg"
        style={{
          backgroundColor: `${color}15`,
        }}
      >
        {icon}
      </div>

      <h3 className="mt-3 text-sm font-bold text-white">{title}</h3>

      <p className="mt-1.5 text-[11px] leading-5 text-slate-400">
        {description}
      </p>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[11px] font-bold" style={{ color }}>
          {label}
        </span>

        <span className="text-xs transition group-hover:translate-x-1">→</span>
      </div>
    </Link>
  );
}

// ---------------- HOME PAGE ----------------

export default function Home() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchIncidents() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load incidents");
        }

        const data = await response.json();

        if (active) {
          setIncidents(Array.isArray(data) ? data : []);
          setConnectionError(false);
        }
      } catch (error) {
        console.error("Incident fetch failed:", error);

        if (active) {
          setConnectionError(true);
          setIncidents([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchIncidents();

    return () => {
      active = false;
    };
  }, []);

  const activeIncidents = incidents.filter(
    (incident) => getStatus(incident) !== "RESOLVED"
  );

  const highPriority = incidents.filter((incident) =>
    ["HIGH", "CRITICAL"].includes(getSeverity(incident))
  );

  const resolvedIncidents = incidents.filter(
    (incident) => getStatus(incident) === "RESOLVED"
  );

  // Demo locations are only used when the database is empty.
  const displayIncidents = incidents.length
    ? [...incidents].slice(0, 3)
    : demoIncidents;

  return (
    <main className="bg-tactical-grid min-h-screen overflow-hidden text-white">
      <div className="relative mx-auto max-w-[1250px] px-4 pb-8 pt-5 sm:px-5 lg:px-7">
        {/* ================= HERO ================= */}

        <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#102437] via-[#0b1b2b] to-[#091521] px-5 py-6 sm:px-7 lg:px-9 lg:py-8">
          {/* Background decoration */}

          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-cyan-400/[0.09]" />

          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-cyan-400/[0.12]" />

          <div className="relative grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Hero content */}

            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.07] px-3 py-1.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />

                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-cyan-300">
                  Community-powered disaster response
                </span>
              </div>

              <h1 className="mt-4 max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Safer cities.
                <br />
                <span className="bg-gradient-to-r from-cyan-300 via-teal-300 to-blue-400 bg-clip-text text-transparent">
                  Faster response.
                </span>
              </h1>

              <p className="mt-3 max-w-lg text-xs leading-6 text-slate-400 sm:text-sm">
                Every report matters. Discover hazards, alert your community,
                and help emergency teams respond faster with ResiliCity.
              </p>

              {/* Hero buttons */}

              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  to="/ReportHazard"
                  className="group inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-teal-400 px-4 py-2.5 text-xs font-bold text-[#07111d] shadow-lg shadow-cyan-500/10 transition hover:-translate-y-0.5"
                >
                  <span>＋</span>
                  Report a Hazard
                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </Link>

                <Link
                  to="/IncidentHub"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-cyan-400/30 hover:bg-white/[0.08]"
                >
                  Explore Incidents
                  <span>↗</span>
                </Link>
              </div>

              {/* Hero benefits */}

              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-slate-400">
                <span>
                  <span className="mr-1 text-emerald-400">✓</span>
                  Community reporting
                </span>

                <span>
                  <span className="mr-1 text-emerald-400">✓</span>
                  Location-based alerts
                </span>

                <span>
                  <span className="mr-1 text-emerald-400">✓</span>
                  Emergency awareness
                </span>
              </div>
            </div>

            {/* Hero dashboard */}

            <div className="relative mx-auto w-full max-w-sm">
              <div className="absolute inset-0 rounded-2xl bg-cyan-400/[0.07] blur-2xl" />

              <div className="relative rounded-2xl border border-white/10 bg-[#0b1927]/90 p-4 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
                      Community safety
                    </p>

                    <h2 className="mt-1 text-sm font-bold">
                      Emergency overview
                    </h2>
                  </div>

                  <span className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[9px] font-bold text-emerald-300">
                    ● MONITORING
                  </span>
                </div>

                {/* Hero stats */}

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-base">🚨</span>

                      <span className="text-[12px] text-slate-500">
                        Reports
                      </span>
                    </div>

                    <p className="mt-2 text-2xl font-black">
                      {loading ? "—" : incidents.length}
                    </p>

                    <p className="mt-1 text-[12px] text-slate-400">
                      Total incidents
                    </p>
                  </div>

                  <div className="rounded-xl border border-red-400/10 bg-red-400/[0.04] p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-base">⚠️</span>

                      <span className="text-[12px] text-slate-500">
                        Priority
                      </span>
                    </div>

                    <p className="mt-2 text-2xl font-black text-red-300">
                      {loading ? "—" : highPriority.length}
                    </p>

                    <p className="mt-1 text-[12px] text-slate-400">
                      High / critical
                    </p>
                  </div>
                </div>

                {/* Activity visual */}

                <div className="mt-3 rounded-xl border border-white/[0.07] bg-[#101F2D] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-slate-300">
                      Response activity
                    </span>

                    <span className="text-[12px] text-cyan-300">Overview</span>
                  </div>

                  <div className="mt-3 flex h-10 items-end gap-1.5">
                    {[35, 55, 40, 75, 48, 90, 60, 42, 72, 52, 85, 65].map(
                      (height, index) => (
                        <div
                          key={index}
                          className="flex-1 rounded-t-sm bg-gradient-to-t from-cyan-500/30 to-cyan-300"
                          style={{
                            height: `${height}%`,
                            opacity: 0.45 + index * 0.045,
                          }}
                        />
                      )
                    )}
                  </div>

                  <div className="mt-2 flex justify-between text-[11px] text-slate-500">
                    <span>Community reports</span>
                    <span>Illustrative activity</span>
                  </div>
                </div>

                {/* Hero bottom */}

                <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-cyan-400/10 bg-cyan-400/[0.04] p-2.5">
                  <span className="text-lg">🛡️</span>

                  <div>
                    <p className="text-[12px] font-bold text-white">
                      Preparedness starts here
                    </p>

                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Help your community stay informed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= STATISTICS ================= */}

        <section className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatCard
            icon="📍"
            label="Total reported incidents"
            value={loading ? "—" : incidents.length}
            color="#38bdf8"
          />

          <StatCard
            icon="🚨"
            label="Active incidents"
            value={loading ? "—" : activeIncidents.length}
            color="#fb7185"
          />

          <StatCard
            icon="⚡"
            label="High priority"
            value={loading ? "—" : highPriority.length}
            color="#fbbf24"
          />

          <StatCard
            icon="✓"
            label="Resolved incidents"
            value={loading ? "—" : resolvedIncidents.length}
            color="#34d399"
          />
        </section>

        {/* ================= MAP + INCIDENTS ================= */}

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          {/* MAP SECTION */}

          <div className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#0c1926] p-4">
            {/* FIX: removed the extra nested div and the z-[60] / z-10 classes */}
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-cyan-400">
                  Geographic intelligence
                </p>

                <h2 className="mt-1 text-lg font-bold">Incident map</h2>

                <p className="mt-1 text-[10px] text-slate-400">
                  Explore reported hazards around your community
                </p>
              </div>

              <Link
                to="/IncidentHub"
                className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1.5 text-[12px] font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
              >
                View all →
              </Link>
            </div>

            <MiniMap incidents={displayIncidents} />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                Interactive map
              </div>

              <span className="text-[11px] text-slate-500">
                {displayIncidents.length} locations displayed
              </span>
            </div>
          </div>

          {/* RECENT INCIDENTS */}

          <div className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#0c1926] p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-cyan-400">
                  Community updates
                </p>

                <h2 className="mt-1 text-lg font-bold">Recent incidents</h2>
              </div>

              <span className="rounded-md bg-white/[0.04] px-2 py-1 text-[9px] text-slate-400">
                {loading ? "Loading" : `${incidents.length} reports`}
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {loading ? (
                [1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-[78px] animate-pulse rounded-xl bg-white/[0.04]"
                  />
                ))
              ) : displayIncidents.length > 0 ? (
                displayIncidents.map((incident, index) => (
                  <IncidentCard
                    key={incident.id || index}
                    incident={incident}
                  />
                ))
              ) : (
                <div className="rounded-xl border border-white/10 p-4 text-center">
                  <p className="text-sm font-semibold">
                    No incidents reported yet
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    Your community can start reporting hazards here.
                  </p>
                </div>
              )}
            </div>

            {connectionError && (
              <p className="mt-2 text-[10px] text-amber-300">
                Backend unavailable. Showing demo incidents.
              </p>
            )}

            <Link
              to="/IncidentHub"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] py-2.5 text-[11px] font-bold text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
            >
              Explore Incident Hub
              <span>→</span>
            </Link>
          </div>
        </section>

        {/* ================= QUICK ACTIONS ================= */}

        <section className="mt-7">
          <div className="mb-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-cyan-400">
              Take action
            </p>

            <h2 className="mt-1 text-xl font-bold">
              Make your community safer
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              A small action can make a big difference.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ActionCard
              icon="🚨"
              title="Report a hazard"
              description="Report waterlogging, damaged roads, fallen poles, and dangerous situations."
              label="Submit a report"
              to="/ReportHazard"
              color="#67e8f9"
            />

            <ActionCard
              icon="🗺️"
              title="Explore incidents"
              description="Discover community reports, check incident locations, and stay aware of local hazards."
              label="View incident hub"
              to="/IncidentHub"
              color="#93c5fd"
            />

            <ActionCard
              icon="👤"
              title="Join your community"
              description="Create your account and become part of a community working toward safer neighborhoods."
              label="Get started"
              to="/Account"
              color="#6ee7b7"
            />
          </div>
        </section>

        {/* ================= FOOTER ================= */}

        <footer className="mt-8 border-t border-white/[0.07] pt-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-black tracking-wide">
                Resili<span className="text-cyan-400">City</span>
              </p>

              <p className="mt-1 text-[9px] text-slate-500">
                Building safer, more resilient communities together.
              </p>
            </div>

            <p className="text-[9px] text-slate-500">
              Community-powered hazard awareness · West Bengal, India
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}