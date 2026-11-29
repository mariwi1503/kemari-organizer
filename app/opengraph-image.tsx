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
          alignItems: "center",
          justifyContent: "center",
          background: "#FCF9F4",
          border: "16px solid #E4D8C3",
          padding: "48px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid #B6893E",
            padding: "48px 72px",
            background: "#FFFFFF",
          }}
        >
          <div
            style={{
              fontSize: 20,
              letterSpacing: "0.35em",
              color: "#8E6421",
              textTransform: "uppercase",
              marginBottom: 16,
            }}
          >
            SURABAYA • JAWA TIMUR
          </div>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              color: "#1C1815",
              marginBottom: 12,
            }}
          >
            Kemari
          </div>
          <div
            style={{
              fontSize: 22,
              letterSpacing: "0.28em",
              color: "#4A4139",
              marginBottom: 24,
            }}
          >
            WEDDING ORGANIZER
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#75695E",
              textAlign: "center",
            }}
          >
            Bespoke Luxury Wedding Planning & Client Monitoring Portal
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
