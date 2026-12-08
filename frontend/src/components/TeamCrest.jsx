import { useState } from "react";

export default function TeamCrest({ team, size = 44 }) {
  const [failedUrl, setFailedUrl] = useState(null);

  // Display the official club crest if available
  if (team.crest && failedUrl !== team.crest) {
    return (
      <img
        className="crest"
        src={team.crest}
        alt={`${team.name} crest`}
        width={Math.round(size * 0.86)}
        height={size}
        style={{
          objectFit: "contain",
          flexShrink: 0,
        }}
        onError={() => setFailedUrl(team.crest)}
      />
    );
  }

  // Fallback placeholder crest
  return (
    <svg
      className="crest"
      width={Math.round(size * 0.86)}
      height={size}
      viewBox="0 0 48 56"
      role="img"
      aria-label={`${team.name} crest`}
    >
      <path
        d="M24 2 44 8v20c0 12-9 21-20 26C13 49 4 40 4 28V8Z"
        fill={team.colour}
        stroke="rgba(239,236,229,0.3)"
        strokeWidth="1.5"
      />

      <text
        x="24"
        y="33"
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill={team.textColour}
      >
        {team.short}
      </text>
    </svg>
  );
}
