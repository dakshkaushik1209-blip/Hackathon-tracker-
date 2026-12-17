import { ImageResponse } from "next/og";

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
          padding: "72px 84px",
          backgroundColor: "#1C5675",
          color: "#FAF8F5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <svg
            width="52"
            height="52"
            viewBox="0 0 32 32"
            fill="none"
          >
            <rect
              x="2"
              y="2"
              width="28"
              height="28"
              rx="6"
              stroke="#FAF8F5"
              strokeWidth="2"
            />
            <rect
              x="8.2"
              y="10.2"
              width="15.6"
              height="14.2"
              rx="2"
              stroke="#FAF8F5"
              strokeWidth="1.9"
            />
            <path
              d="M11.8 7.6V10.6M20.2 7.6V10.6M8.6 13.8H23.4M12.6 16V21.8"
              stroke="#FAF8F5"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path d="M12.6 15.8L20 17.8L12.6 19.8V15.8Z" fill="#FAF8F5" />
          </svg>
          <span
            style={{
              fontSize: "22px",
              letterSpacing: "0.01em",
              color: "#DDEAF1",
            }}
          >
            Hackathon log
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "84px",
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
            }}
          >
            Hackathon Tracker
          </div>
          <div
            style={{
              fontSize: "30px",
              lineHeight: 1.4,
              color: "#DDEAF1",
              maxWidth: "820px",
            }}
          >
            Registration cutoffs, idea submissions, teammates, and overlapping dates in one place.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(250, 248, 245, 0.25)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#CBE0EB",
          }}
        >
          <span>Deadlines &amp; clash checks</span>
          <span>dd/MM/yyyy</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
