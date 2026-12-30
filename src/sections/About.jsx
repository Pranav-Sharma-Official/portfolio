import { motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import p from "../assets/p.png";
import { FaLinkedin, FaClock, FaStar, FaUsers, FaGithub, FaCodeBranch } from "react-icons/fa";
import { FaMusic } from "react-icons/fa";

// ─── Live IST Clock ──────────────────────────────────────────────────────────
function LiveClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 50);
    return () => clearInterval(id);
  }, []);

  // 1. Generate the time string (which defaults to a dot for ms)
  let timeStr = time.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    fractionalSecondDigits: 3,
  });

  // 2. Replace the first dot it finds with a colon
  timeStr = timeStr.replace(".", ":");

  const dateStr = time.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <StatCard
      icon={<FaClock className="text-[#1CD8D2]" size={16} />}
      title="Local Time · IST"
    >
      <p className="text-2xl font-bold text-white font-mono tracking-widest">
        {timeStr}
      </p>
      <p className="text-xs text-gray-400 mt-0.5">{dateStr}</p>
    </StatCard>
  );
}
// ─── ListenBrainz Now Playing ─────────────────────────────────────────────────────
function NowPlayingWidget() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchNowPlaying = async () => {
    try {
      const res = await fetch("/api/now-playing");
      const json = await res.json();
      setData(json);
    } catch {
      setData({ isPlaying: false, error: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  let fetching = false;

  const refresh = async () => {
    if (document.hidden || fetching) return;

    fetching = true;

    try {
      await fetchNowPlaying();
    } finally {
      fetching = false;
    }
  };

  refresh();

  const id = setInterval(refresh, 5000);

  document.addEventListener("visibilitychange", refresh);

  return () => {
    clearInterval(id);
    document.removeEventListener("visibilitychange", refresh);
  };
}, []);

  return (
    <StatCard
      icon={<FaMusic className="text-[#EB743B]" size={16} />}
      title={data?.isPlaying ? "Currently Listening" : "Last Listened"}
    >
      {loading ? (
        <p className="text-xs text-gray-500 animate-pulse">Fetching…</p>
      ) : data?.isPlaying || data?.title ? (
        <div className="flex items-center gap-3 w-full">
          {data.albumArt && (
            <img
              key={data.albumArt}
              src={data.albumArt}
              alt={data.album || "Album Cover"}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="w-12 h-12 rounded-lg object-cover shrink-0 shadow-lg"
              style={{
                boxShadow: data.isPlaying
                  ? "0 0 12px rgba(235,116,59,0.5)"
                  : "none",
              }}
            />
          )}
          <div className="flex-1 min-w-0">
            <a
              href={data.songUrl ?? "#"}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-white truncate block hover:text-[#EB743B] transition-colors"
            >
              {data.title}
            </a>
            <p className="text-xs text-gray-400 truncate">{data.artist}</p>
            {data.album && (
              <p className="text-[10px] text-gray-600 truncate mt-0.5">
                {data.album}
              </p>
            )}
          </div>
          {/* Animated bars — only when actively playing */}
          {data.isPlaying && (
            <span
              className="flex items-end gap-[2px] shrink-0"
              style={{ height: "14px" }}
            >
              {[1, 2, 3].map((i) => (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    width: "3px",
                    borderRadius: "2px",
                    background: "#EB743B",
                    animation: `musicBar${i} 0.${4 + i}s ease-in-out infinite alternate`,
                  }}
                />
              ))}
            </span>
          )}
        </div>
      ) : data?.error ? (
        <p className="text-xs text-gray-500 italic">
          Music temporarily unavailable
        </p>
      ) : !data?.configured ? (
        <p className="text-xs text-gray-500 italic">
          Music feed not configured
        </p>
      ) : (
        <p className="text-xs text-gray-500 italic">
          Nothing playing right now
        </p>
      )}
    </StatCard>
  );
}

// ─── GitHub Contribution Heatmap ──────────────────
function GitHubHeatmap() {
  const [days, setDays] = useState([]);

  const colors = [
    "#161f20",
    "#064e46",
    "#008f72",
    "#00bf8f",
    "#1CD8D2",
  ];

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        const res = await fetch(
          "https://github-contributions-api.jogruber.de/v4/Pranav-Sharma-Official?y=last"
        );

        if (!res.ok) throw new Error("Heatmap unavailable");

        const data = await res.json();

        const contributions = data.contributions;

        if (!contributions?.length) return;

        const lastDate = new Date(
          contributions.at(-1).date
        );

        const length = 25 * 7 + lastDate.getUTCDay() + 1;

        setDays(contributions.slice(-length));

      } catch (error) {
        console.error("Heatmap error:", error);
      }
    };

    fetchContributions();

    const id = setInterval(fetchContributions, 3600000);

    return () => clearInterval(id);
  }, []);

  if (!days.length) return null;

  const total = days.reduce(
    (sum, day) => sum + day.count,
    0
  );

  return (
    <div className="mt-2 pt-3 border-t border-white/10">

      {/* Header */}
      <div className="flex justify-between items-center mb-3">

        <span className="text-[10px] text-gray-400">
          <span className="text-[#1CD8D2] font-semibold">
            {total.toLocaleString()}
          </span>{" "}
          contributions
        </span>

        <span className="text-[10px] text-gray-500">
          Last 26 weeks
        </span>

      </div>

      {/* Contribution grid */}
      <div
        className="grid gap-[3px] w-full"
        style={{
          gridTemplateRows: "repeat(7, auto)",
          gridTemplateColumns: "repeat(26, minmax(0, 1fr))",
          gridAutoFlow: "column",
        }}
      >
        {days.map((day) => (
          <div
            key={day.date}
            title={`${day.count} contributions on ${day.date}`}
            className="aspect-square rounded-[2px]
              transition-transform duration-200
              hover:scale-150 hover:z-10"
            style={{
              backgroundColor: colors[day.level],
              boxShadow:
                day.level === 4
                  ? "0 0 5px rgba(28,216,210,0.4)"
                  : "none",
            }}
          />
        ))}
      </div>

      {/* Colour legend */}
      <div className="flex items-center justify-end gap-1 mt-2">

        <span className="text-[9px] text-gray-500 mr-1">
          Less
        </span>

        {colors.map((color) => (
          <span
            key={color}
            className="w-2 h-2 rounded-[2px]"
            style={{ backgroundColor: color }}
          />
        ))}

        <span className="text-[9px] text-gray-500 ml-1">
          More
        </span>

      </div>
    </div>
  );
}

// ─── GitHub Live Stats ──────────────────────────
function GitHubCard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetch("/api/github-stats");

        if (!res.ok) throw new Error();

        const data = await res.json();

        setStats(data);
        setError(false);
      } catch {
        setError(true);
      }
    };

    loadStats();

    const id = setInterval(loadStats, 3600000);

    return () => clearInterval(id);
  }, []);

  return (
    <StatCard
      icon={<FaGithub size={18} className="text-white" />}
      title="GitHub"
      href="https://github.com/Pranav-Sharma-Official"
    >
      {stats ? (
        <>
          <div className="grid grid-cols-3 gap-2 py-2">

            <Metric
              icon={<FaCodeBranch className="text-[#1CD8D2]" />}
              label="Repos"
              value={stats.repos}
            />

            <Metric
              icon={<FaStar className="text-yellow-400" />}
              label="Stars"
              value={stats.stars}
            />

            <Metric
              icon={<FaUsers className="text-purple-400" />}
              label="Followers"
              value={stats.followers}
            />

          </div>

          <GitHubHeatmap />
          
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />

            <span className="text-[10px] text-gray-500">
              @Pranav-Sharma-Official
            </span>
          </div>
        </>
      ) : (
        <p className="text-xs text-gray-500">
          {error ? "Stats unavailable" : "Fetching..."}
        </p>
      )}
    </StatCard>
  );
}

// ─── LinkedIn Card ────────────────────────────────────────────────────────────
function LinkedInCard() {
  // LinkedIn has no public API — update this number manually
  // Go to your LinkedIn profile → followers count
  const FOLLOWER_COUNT = "8.8k+"; // ← update this manually

  return (
    <StatCard
      icon={<FaLinkedin className="text-[#0A66C2]" size={16} />}
      title="LinkedIn"
      href="https://www.linkedin.com/in/-pranav--sharma-/"
    >
      <p className="text-2xl font-bold text-white">{FOLLOWER_COUNT}</p>
      <p className="text-xs text-gray-400">Followers · Open to connect</p>
    </StatCard>
  );
}

// ─── Reusable Card Shell ──────────────────────────────────────────────────────
function StatCard({ icon, title, children, href }) {
  const inner = (
    <div
      className="rounded-2xl p-4 flex flex-col gap-2 w-full transition-all duration-300 group"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {title}
        </span>
        {href && (
          <span className="ml-auto text-[10px] text-gray-600 group-hover:text-[#1CD8D2] transition-colors">
            ↗
          </span>
        )}
      </div>
      {children}
    </div>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className="w-full block">
        {inner}
      </a>
    );
  }
  return <div className="w-full">{inner}</div>;
}

// ─── Small metric pill ────────────────────────────────────────────────────────
function Metric({ icon, label, value }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="flex items-center gap-1 text-gray-400">
        {icon}
        <span className="text-[10px] uppercase tracking-wide">{label}</span>
      </div>
      <span className="text-base font-bold text-white">{value ?? "—"}</span>
    </div>
  );
}

// ─── Main About Section ───────────────────────────────────────────────────────
export default function About() {
  return (
    <section
      id="about"
      className="min-h-screen w-full flex items-center justify-center relative bg-black text-white overflow-hidden"
      aria-label="About me"
    >
      {/* Neon background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-10 -left-10 w-[360px] h-[360px] rounded-full bg-gradient-to-r from-[#302b63] via-[#00bf8f] to-[#1CD8D2] opacity-20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 right-10 w-[420px] h-[420px] rounded-full bg-gradient-to-r from-[#1CD8D2] via-[#00bf8f] to-[#302b63] opacity-15 blur-[140px] animate-pulse delay-300" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-20 w-[220px] h-[220px] rounded-full bg-gradient-to-r from-[#00bf8f] to-[#1CD8D2] opacity-10 blur-[100px]" />
      </div>

      {/* Two-column layout */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 md:px-10 lg:px-12 py-20 flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">
        {/* ── LEFT — existing about content ─────────────────────────────── */}
        <motion.div
          className="flex-1 flex flex-col gap-10 min-w-0"
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, amount: 0.3 }}
        >
          {/* Profile header */}
          <div className="flex flex-col md:flex-row items-center md:items-stretch gap-8">
            {/* Avatar */}
            <motion.div
              className="relative w-[160px] h-[160px] md:w-[190px] md:h-[220px] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#1CD8D2]/20 to-[#302b63]/20 border border-[#1CD8D2]/25 shrink-0"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
              aria-hidden="true"
            >
              <img
                src={p}
                alt="Pranav Sharma"
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* Name + Role + Bio + CTAs */}
            <div className="flex-1 flex flex-col justify-center text-center md:text-left">
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#1CD8D2] via-[#00bf8f] to-[#302b63]">
                Pranav Sharma
              </h2>
              <p className="mt-2 text-lg sm:text-xl text-white/90 font-semibold">
                Full Stack Developer
              </p>
              <p className="mt-4 text-gray-300 leading-relaxed text-base sm:text-lg max-w-2xl">
                I build scalable, modern applications with a strong focus on
                clean architecture, delightful UX, and performance. My toolkit
                spans Java, React, Spring, SQL, and REST API—bringing ideas to
                life from concept to production with robust APIs and smooth
                interfaces.
              </p>

              {/* Quick stats */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-xl">
                {[
                  { label: "Experience", value: "1+ years" },
                  { label: "Specialty", value: "Backend" },
                  { label: "Focus", value: "Performance & UX" },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 * i }}
                    viewport={{ once: true, amount: 0.3 }}
                  >
                    <div className="text-sm text-gray-400">{item.label}</div>
                    <div className="text-base font-semibold text-white">
                      {item.value}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* CTAs */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center md:justify-start">
                <button
                  onClick={() =>
                    document
                      .querySelector("#projects")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="inline-flex items-center justify-center rounded-lg bg-white text-black font-semibold px-5 py-3 hover:bg-gray-200 transition cursor-pointer border-none outline-none"
                  aria-label="View my projects"
                >
                  View Projects
                </button>
                <button
                  onClick={() =>
                    document
                      .querySelector("#contact")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white px-5 py-3 hover:bg-white/20 transition cursor-pointer outline-none"
                  aria-label="Get in touch"
                >
                  Get in Touch
                </button>
              </div>
            </div>
          </div>

          {/* About Me body */}
          <motion.div
            className="text-center md:text-left"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true, amount: 0.4 }}
          >
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              About Me
            </h3>
            <p className="text-gray-300 leading-relaxed text-base sm:text-lg">
              I'm a Software Developer, Freelancer, and Tutor — passionate about
              building fast, resilient applications and sharing coding insights
              to students globally.
            </p>
            <p className="mt-4 text-gray-400 text-base sm:text-lg">
              I love turning ideas into scalable, user‑friendly products that
              make an impact.
            </p>
          </motion.div>
        </motion.div>

        {/* ── RIGHT — Live Stats Panel ───────────────────────────────────── */}
        <motion.div
          className="w-full lg:w-[300px] xl:w-[320px] flex flex-col gap-3 shrink-0"
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Panel header */}
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#1CD8D2] animate-pulse" />
            <span className="text-xs text-gray-500 uppercase tracking-widest font-semibold">
              Live Stats
            </span>
          </div>

          <NowPlayingWidget />
          <LinkedInCard />
          <GitHubCard />
          <LiveClock />
        </motion.div>
      </div>

      {/* Reuse music bar keyframes */}
      <style>{`
        @keyframes musicBar1 { from { height: 3px; } to { height: 14px; } }
        @keyframes musicBar2 { from { height: 6px; } to { height: 10px; } }
        @keyframes musicBar3 { from { height: 4px; } to { height: 14px; } }
      `}</style>
    </section>
  );
}
