import { ImageResponse } from "next/og";

export const alt = "LogiCek — Deteksi & Pelacakan Logical Fallacy";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f7f4ee",
          color: "#1f1b16",
          padding: "72px 84px",
          fontFamily: "sans-serif",
          border: "1px solid rgba(31,27,22,0.09)",
        }}
      >
        {/* Brand row */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              backgroundColor: "#0f4c5c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="30"
              height="30"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g
                stroke="#fdfbf7"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 6v20" />
                <path d="M11 26h10" />
                <path d="M7.5 11h17" />
                <path d="M7.5 11 5 18a3.2 3.2 0 0 0 5 0l-2.5-7Z" />
                <path d="M24.5 11 22 18a3.2 3.2 0 0 0 5 0l-2.5-7Z" />
              </g>
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "30px", fontWeight: 600, color: "#1f1b16" }}>
              LogiCek
            </span>
            <span style={{ fontSize: "17px", color: "#5e554a" }}>
              Audit logika argumen
            </span>
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
          <div
            style={{
              fontSize: "66px",
              lineHeight: 1.08,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              color: "#1f1b16",
            }}
          >
            Periksa struktur logika argumen dengan presisi
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.45,
              color: "#5e554a",
            }}
          >
            Deteksi dan sorot 15 jenis logical fallacy dalam teks Bahasa Indonesia &amp; Inggris. Mode Lokal Heuristik aktif langsung + Mode AI opsional.
          </div>
        </div>

        {/* Signature 4-category footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(31,27,22,0.12)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#5e554a",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "28px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "12px", height: "12px", borderRadius: "999px", backgroundColor: "#e11d48" }} />
              <span>Relevansi</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "12px", height: "12px", borderRadius: "999px", backgroundColor: "#d97706" }} />
              <span>Asumsi</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "12px", height: "12px", borderRadius: "999px", backgroundColor: "#0d9488" }} />
              <span>Induksi</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "12px", height: "12px", borderRadius: "999px", backgroundColor: "#4f46e5" }} />
              <span>Ambiguitas</span>
            </div>
          </div>
          <span style={{ color: "#7b7266" }}>logicek.vercel.app</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
