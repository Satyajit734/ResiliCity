
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/* ---------- Map helpers ---------- */

const locationIcon = L.divIcon({
  className: "",
  html: `
    <div style="position:relative;width:28px;height:28px;">
      <span style="position:absolute;inset:0;border-radius:50%;background:rgba(34,211,238,.25);"></span>
      <span style="position:absolute;left:7px;top:7px;width:14px;height:14px;border-radius:50%;background:#22d3ee;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.5);"></span>
    </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function LocationPicker({ position, setPosition }) {
  useMapEvents({
    click(event) {
      setPosition([event.latlng.lat, event.latlng.lng]);
    },
  });

  return position ? (
    <Marker position={position} icon={locationIcon} />
  ) : null;
}

function FlyToPosition({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, Math.max(map.getZoom(), 15), {
        duration: 0.8,
      });
    }
  }, [position, map]);

  return null;
}

/* ---------- Form options ---------- */

const HAZARD_TYPES = [
  "Waterlogging",
  "Bad Road",
  "Fallen Electric Pole",
  "Live Wire",
  "Building Collapse",
  "Flood",
  "Fire",
  "Other",
];

const SEVERITIES = [
  {
    value: "LOW",
    label: "Low",
    dot: "bg-emerald-400",
    active: "border-emerald-400 bg-emerald-400/10",
  },
  {
    value: "MEDIUM",
    label: "Medium",
    dot: "bg-amber-400",
    active: "border-amber-400 bg-amber-400/10",
  },
  {
    value: "HIGH",
    label: "High",
    dot: "bg-orange-500",
    active: "border-orange-500 bg-orange-500/10",
  },
  {
    value: "CRITICAL",
    label: "Critical",
    dot: "bg-red-500",
    active: "border-red-500 bg-red-500/10",
  },
];

/*
  Required: Road, City, District, State
  Optional: Area, Street / lane
*/

const ADDRESS_FIELDS = [
  ["areaName", "Area", "e.g. City Centre", false],
  ["roadName", "Road", "e.g. Main Road", true],
  ["streetName", "Street / lane", "e.g. Market Lane", false],
  ["city", "City", "e.g. Kolkata", true],
  ["district", "District", "e.g. Paschim Medinipur", true],
  ["state", "State", "e.g. West Bengal", true],
];

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0a1220] px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 hover:border-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20";

const ghostBtn =
  "rounded-lg bg-cyan-400/10 px-3.5 py-2 text-sm font-semibold text-cyan-300 ring-1 ring-cyan-400/40 transition hover:bg-cyan-400/20 disabled:opacity-60";

/* ---------- Reusable components ---------- */

function Card({
  title,
  action,
  children,
  className = "",
  bodyClassName = "",
}) {
  return (
    <section
      className={`flex flex-col rounded-2xl border border-slate-800 bg-[#0f1829] shadow-xl shadow-black/20 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
        <h2 className="text-sm font-semibold text-white">
          {title}
        </h2>

        {action}
      </div>

      <div className={`flex-1 p-5 ${bodyClassName}`}>
        {children}
      </div>
    </section>
  );
}

function Field({ label, required, children, className = "" }) {
  return (
    <label
      className={`block text-xs font-medium text-slate-400 ${className}`}
    >
      {label}
      {required && (
        <span className="ml-0.5 text-cyan-400">*</span>
      )}
      {children}
    </label>
  );
}

/* ---------- Main component ---------- */

function ReportHazard() {
  const navigate = useNavigate();
  const cameraRef = useRef(null);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    hazardType: "",
    description: "",
    severity: "",
    areaName: "",
    roadName: "",
    streetName: "",
    city: "",
    district: "",
    state: "",
    country: "",
  });

  const [position, setPosition] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoData, setPhotoData] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const steps = [
    Boolean(form.title.trim() && form.description.trim()),
    Boolean(
      form.roadName.trim() &&
      form.city.trim() &&
      form.district.trim() &&
      form.state.trim()
    ),
    Boolean(position),
  ];

  const doneCount = steps.filter(Boolean).length;

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  /* ---------- Photo upload ---------- */

  function handlePhoto(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError("Image size must be less than 4 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setPhoto(file);

    const reader = new FileReader();

    reader.onload = () => {
      setPhotoData(reader.result);
    };

    reader.readAsDataURL(file);
  }

  function removePhoto() {
    setPhoto(null);
    setPhotoData("");

    if (cameraRef.current) {
      cameraRef.current.value = "";
    }

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  }

  /* ---------- Current location ---------- */

  function handleUseMyLocation() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support location access."
      );
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition([
          result.coords.latitude,
          result.coords.longitude,
        ]);

        setLocationLoading(false);
      },
      (err) => {
        setLocationError(
          err.code === 1
            ? "Location permission denied. Allow location access in your browser."
            : "Could not get your location. Click the map instead."
        );

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }

  /* ---------- Submit report ---------- */

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required.");
      return;
    }

    if (
      !form.roadName.trim() ||
      !form.city.trim() ||
      !form.district.trim() ||
      !form.state.trim()
    ) {
      setError(
        "Road, City, District and State are required."
      );
      return;
    }

    if (!position) {
      setError("Click the map to mark the hazard location.");
      return;
    }

    setLoading(true);

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      areaName: form.areaName.trim(),
      roadName: form.roadName.trim(),
      streetName: form.streetName.trim(),
      city: form.city.trim(),
      district: form.district.trim(),
      state: form.state.trim(),
      latitude: position[0],
      longitude: position[1],
      status: "PENDING",
      photoData: photoData || null,
      photoFileName: photo?.name || null,
    };

    try {
      const response = await fetch(
        "http://localhost:8080/api/incidents",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Report submission failed (HTTP ${response.status}).`
        );
      }

      navigate("/IncidentHub");
    } catch (err) {
      setError(
        err.message ||
          "Could not submit report. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070d18] px-4 pb-32 pt-6 text-white sm:px-8">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-7xl"
      >
        {/* Header */}

        <header className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              ResiliCity · Emergency response
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Report a hazard
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
          >
            ← Back
          </button>
        </header>

        <div className="space-y-5">

          {/* Hazard details and photo */}

          <div className="grid items-stretch gap-5 lg:grid-cols-12">

            <Card
              title="What happened?"
              className="lg:col-span-7"
            >
              <div className="space-y-4">

                <Field label="Title" required>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Severe waterlogging near the market"
                    className={inputClass}
                    maxLength={120}
                    required
                  />
                </Field>

                <div>
                  <p className="text-sm font-medium text-slate-400">
                    Hazard type
                  </p>

                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {HAZARD_TYPES.map((type) => {
                      const active = form.hazardType === type;

                      return (
                        <button
                          key={type}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              hazardType: type,
                            }))
                          }
                          className={`rounded-full border px-3 py-1 text-xs transition ${
                            active
                              ? "border-cyan-400 bg-cyan-400/15 font-semibold text-cyan-200"
                              : "border-slate-700 text-slate-300 hover:border-slate-500 hover:bg-slate-800/60"
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-400">
                    Severity
                  </p>

                  <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {SEVERITIES.map((level) => {
                      const active =
                        form.severity === level.value;

                      return (
                        <button
                          key={level.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              severity: level.value,
                            }))
                          }
                          className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                            active
                              ? `${level.active} text-white`
                              : "border-slate-700 text-slate-400 hover:border-slate-500 hover:bg-slate-800/60"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${level.dot}`}
                          />
                          {level.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Field label="Description" required>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the hazard and any immediate danger to people nearby."
                    rows={3}
                    maxLength={600}
                    className={`${inputClass} resize-none`}
                    required
                  />
                </Field>

              </div>
            </Card>

            {/* Photo evidence */}

            <Card
              title="Photo evidence"
              className="lg:col-span-5"
              bodyClassName="flex flex-col"
              action={
                <span className="text-xs text-slate-500">
                  Optional · max 4 MB
                </span>
              }
            >
              {!photo ? (
                <div className="flex min-h-[220px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#0a1220] px-4 py-6 text-center">
                  <svg
                    className="h-9 w-9 text-slate-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 8a2 2 0 0 1 2-2h1.5l1.2-1.6A1 1 0 0 1 9.5 4h5a1 1 0 0 1 .8.4L16.5 6H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8z" />
                    <circle cx="12" cy="12.5" r="3.5" />
                  </svg>

                  <p className="mt-3 text-sm font-medium text-slate-300">
                    Add a photo of the hazard
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    It helps responders prepare before they arrive.
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => cameraRef.current?.click()}
                      className={ghostBtn}
                    >
                      Take photo
                    </button>

                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
                    >
                      Upload image
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-3">
                  <div className="relative min-h-[200px] flex-1 overflow-hidden rounded-xl border border-slate-700">
                    <img
                      src={photoData}
                      alt="Selected hazard"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-100">
                        {photo.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {(photo.size / 1024).toFixed(0)} KB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={removePhoto}
                      className="rounded-lg px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={cameraRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhoto}
                className="hidden"
              />

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                className="hidden"
              />
            </Card>

          </div>

          {/* Location details */}

          <Card
            title="Where is it?"
            action={
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={locationLoading}
                className={ghostBtn}
              >
                {locationLoading
                  ? "Finding location…"
                  : "Use my location"}
              </button>
            }
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {ADDRESS_FIELDS.map(
                ([name, label, placeholder, required]) => (
                  <Field
                    key={name}
                    label={label}
                    required={required}
                  >
                    <input
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                      placeholder={placeholder}
                      className={inputClass}
                      required={required}
                    />
                  </Field>
                )
              )}
            </div>

            {locationError && (
              <p className="mt-3 text-sm text-red-400">
                {locationError}
              </p>
            )}

            {/* Map: 500px height */}

            <div className="relative mt-4 overflow-hidden rounded-xl border border-slate-700">
              <MapContainer
                center={position || [23.5204, 87.3119]}
                zoom={13}
                scrollWheelZoom
                 className="relative z-0"
                style={{
                  height: "400px",
                  width: "100%",
                }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />

                <LocationPicker
                  position={position}
                  setPosition={setPosition}
                />

                <FlyToPosition position={position} />
              </MapContainer>

              <div className="pointer-events-none absolute left-3 top-3 z-[1000] rounded-lg bg-[#070d18]/90 px-3 py-1.5 text-xs shadow-lg backdrop-blur">
                {position ? (
                  <span className="font-mono text-cyan-300">
                    {position[0].toFixed(5)},{" "}
                    {position[1].toFixed(5)}
                  </span>
                ) : (
                  <span className="text-amber-300">
                    Click the map to drop a pin
                  </span>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Sticky submit bar */}

        <div className="fixed inset-x-0 bottom-0 z-[1100] border-t border-slate-800 bg-[#070d18]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-8">
            <div className="min-w-0 flex-1">
              {error ? (
                <p
                  role="alert"
                  className="text-sm font-medium text-red-400"
                >
                  {error}
                </p>
              ) : (
                <>
                  <div className="flex gap-1.5">
                    {steps.map((done, i) => (
                      <span
                        key={i}
                        className={`h-1.5 w-12 rounded-full transition-colors sm:w-16 ${
                          done ? "bg-cyan-400" : "bg-slate-700"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="mt-1.5 text-xs text-slate-400">
                    {doneCount === 3
                      ? "Ready to submit"
                      : `${doneCount} of 3 required sections complete`}
                  </p>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 px-7 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:shadow-cyan-400/40 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="3"
                        opacity="0.25"
                      />

                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>

                    Submitting…
                  </>
                ) : (
                  <>
                    Submit report

                    <svg
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 2 11 13" />
                      <path d="M22 2 15 22l-4-9-9-4 20-7z" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
}

export default ReportHazard;
