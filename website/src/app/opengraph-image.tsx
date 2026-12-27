import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export const alt = "krdfont — Kurdish Unicode Font Library";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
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
          backgroundColor: "#000000",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="96"
          height="96"
          viewBox="0 0 24 24"
        >
          <path
            fill="#F59E0B"
            d="M12 18a6 6 0 1 1 0-12a6 6 0 0 1 0 12M11 1h2v3h-2zm0 19h2v3h-2zM3.515 4.929l1.414-1.414L7.05 5.636L5.636 7.05zM16.95 18.364l1.414-1.414l2.121 2.121l-1.414 1.414zm2.121-14.85l1.414 1.415l-2.121 2.121l-1.414-1.414zM5.636 16.95l1.414 1.414l-2.121 2.121l-1.414-1.414zM23 11v2h-3v-2zM4 11v2H1v-2z"
          />
        </svg>
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            color: "#ffffff",
            letterSpacing: -3,
            marginTop: 24,
          }}
        >
          krdfont
        </div>
        <div
          style={{
            fontSize: 28,
            color: "#737373",
            marginTop: 8,
          }}
        >
          Kurdish Unicode Font Library
        </div>
        <div
          style={{
            fontSize: 18,
            color: "#525252",
            marginTop: 32,
            fontFamily: "monospace",
          }}
        >
          npx @yad-qasim/krdfonts install &lt;category&gt;/&lt;font&gt;
        </div>
      </div>
    ),
    { ...size }
  );
}
