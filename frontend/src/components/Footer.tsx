export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer style={{
      borderTop: "0.5px solid oklch(0.9 0.005 240)",
      padding: "40px 24px",
      background: "oklch(1 0 0)",
    }}>
      <div style={{
        maxWidth: 1160,
        margin: "0 auto",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        fontSize: "12.5px",
        color: "oklch(0.55 0.02 250)",
      }}>
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Wrench icon — same as landing page */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            width: 20, height: 20, borderRadius: 6,
            background: "oklch(0.32 0.03 250)",
            color: "oklch(0.97 0.003 240)",
            flexShrink: 0,
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
            </svg>
          </div>
          <span style={{ fontWeight: 600, color: "oklch(0.32 0.03 250)", fontSize: 13, letterSpacing: "-0.02em" }}>
            Sangrila Garage
          </span>
          <span style={{ marginLeft: 8 }}>&copy; {year} - Built in Kathmandu.</span>
        </div>

        {/* Links */}
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {[
            { label: "Privacy",      href: "#" },
            { label: "Terms",        href: "#" },
            { label: "Appointments", href: "/appointments" },
            { label: "Part Requests",href: "/part-requests" },
          ].map((l) => (
            <a
              key={l.label}
              href={l.href}
              style={{ color: "oklch(0.55 0.02 250)", textDecoration: "none", transition: "color .1s" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "oklch(0.32 0.03 250)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "oklch(0.55 0.02 250)")}
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
