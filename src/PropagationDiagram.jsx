import React, { useId } from "react";

const ink = "var(--color-text-secondary)";
const ray = "var(--color-propagation-signal)";
const loss = "var(--color-propagation-loss)";
const field = "color-mix(in srgb, var(--color-background-surface), var(--color-text-secondary) 9%)";
const earthRadius = 1100;
const centerX = 200;
const centerY = earthRadius + 182;
const towerHeight = 24;
const thumbnailScale = 1.4;
const stationLeft = 35, stationRight = 365;
const earthY = (x, height = 0) => centerY - Math.sqrt((earthRadius + height) ** 2 - (x - centerX) ** 2);
const stationY = earthY(stationLeft) - towerHeight;
const thumbnailStationY = earthY(stationLeft) - towerHeight * thumbnailScale;
const layerColor = (layer) => `color-mix(in srgb, ${field}, var(--color-propagation-${layer}) 42%)`;

function layerArc(height, from, to) {
  const radius = earthRadius + height;
  return `A ${radius} ${radius} 0 0 ${from < to ? 1 : 0} ${to} ${earthY(to, height)}`;
}

function Tower({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke="var(--color-text-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M -9 24 L 0 0 L 9 24 M -6 16 L 5 10 M -5 10 L 6 16 M -8 23 L 6 16 M -6 16 L 8 23 M -8 24 H 8" />
      <circle r="2" fill="var(--color-text-primary)" stroke="none" />
    </g>
  );
}

function Trace({ path, marker, midMarker, color = ray, dash, opacity, width = 2.5 }) {
  return <path d={path} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} opacity={opacity}
    markerEnd={marker ? `url(#${marker})` : undefined} markerMid={midMarker ? `url(#${midMarker})` : undefined} strokeLinecap="round" />;
}

function Diagram({ title, compact, children }) {
  const marker = useId();
  return (
    <svg className={compact ? "propagation-mini" : "propagation-diagram"} viewBox={compact ? "0 13 400 192" : "0 0 400 205"}
      role={compact ? undefined : "img"} aria-label={compact ? undefined : title} aria-hidden={compact || undefined}>
      <defs>
        <marker id={marker} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M 0 0 L 8 4 L 0 8 L 2 4 Z" fill={ray} />
        </marker>
        <linearGradient id={`${marker}-merged`} x2="0" y2="1">
          <stop stopColor={layerColor("f2")} />
          <stop offset="1" stopColor={layerColor("f1")} />
        </linearGradient>
      </defs>
      {!compact && <rect width="400" height="205" rx="8" fill={field} />}
      {children(marker)}
    </svg>
  );
}

function Stations({ left = stationLeft, right = stationRight, y = stationY, scale = 1 }) {
  return <><Tower x={left} y={y} scale={scale} /><Tower x={right} y={y} scale={scale} /></>;
}

function Earth() {
  return <Trace path={`M 12 ${earthY(12)} ${layerArc(0, 12, 388)}`} color={ink} width={1.6} />;
}

const daytime = [["F2", 129, 32, "f2"], ["F1", 102, 22, "f1"], ["E", 73, 24, "e"], ["D", 35, 22, "d"]];
const nighttime = [["F", 101, 57, "f2"], ["E", 73, 14, "e", 0.54]];

function Layer({ label, altitude, depth, color, opacity = 1, compact, fill = layerColor(color) }) {
  const top = altitude + depth;
  const left = 13, right = 387;
  const outline = `M ${left} ${earthY(left, top)} ${layerArc(top, left, right)} L ${right} ${earthY(right, altitude)} ${layerArc(altitude, right, left)} Z`;
  return (
    <g>
      <path d={outline} fill={fill} opacity={opacity} />
      {!compact && <text x="371" y={earthY(371, altitude + depth / 2) + 5} textAnchor="end" fill="var(--color-text-primary)">{label}</text>}
    </g>
  );
}

function DaylightCue({ scene }) {
  return (
    <>
      {scene !== "night" && <g transform={`translate(${scene === "both" ? "268 57" : "345 81"}) scale(2.3)`} stroke={loss} strokeWidth="3" strokeLinecap="round">
        <circle r="8" fill={loss} stroke="none" />
        <path d="M -16 0 H -12 M 12 0 H 16 M 0 -16 V -12 M 0 12 V 16 M -11 -11 l 3 3 M 8 8 l 3 3 M -11 11 l 3 -3 M 8 -8 l 3 -3" />
      </g>}
      {scene !== "day" && <path transform="translate(356 57) rotate(-22) scale(2.6)" fill="color-mix(in srgb, var(--color-text-primary), var(--color-propagation-f1) 20%)" d="M 7 -13 A 15 15 0 1 0 7 13 C -11 11 -11 -11 7 -13 Z" />}
    </>
  );
}

function SkywaveThumbnail({ scene, marker }) {
  return (
    <>
      <Layer altitude={73} depth={22} color="f2" compact />
      <DaylightCue scene={scene === "skywave" ? "day" : scene} />
      <Earth />
      <Stations y={thumbnailStationY} scale={thumbnailScale} />
      <Trace path={`M 35 ${thumbnailStationY} C 86 120 144 99 200 99 C 256 99 314 120 365 ${thumbnailStationY}`}
        midMarker={marker} width={5} />
    </>
  );
}

function Skywave({ scene, compact, marker }) {
  if (compact) return <SkywaveThumbnail scene={scene} marker={marker} />;
  const day = scene === "day" || scene === "absorbed";
  const layers = day ? daytime : nighttime;
  return (
    <>
      {layers.map(([label, altitude, depth, color, opacity]) =>
        <Layer key={label} {...{ label, altitude, depth, color, opacity }} fill={label === "F" ? `url(#${marker}-merged)` : undefined} />)}
      {!day && <text x="27" y="57" fontSize="0.9em" fill="var(--color-text-primary)">F1 + F2 → F</text>}
      <Earth />
      {scene === "escape" || scene === "absorbed" ? <Tower x={stationLeft} y={stationY} /> : <Stations />}
      {scene === "absorbed" ? (
        <>
          <Trace path={`M 35 ${stationY} L 78 151`} marker={marker} />
          <Trace path="M 78 151 L 96 143" color={loss} dash="5 3" opacity="0.8" />
          <Trace path="M 96 143 L 118 133" color={loss} dash="3 5" opacity="0.4" />
        </>
      ) : scene === "escape" ? <Trace path={`M 35 ${stationY} L 186 80 Q 249 42 326 16`} marker={marker} /> : day ? (
        <>
          <Trace path={`M 35 ${stationY} Q 45 150 56 143`} />
          <Trace path="M 56 143 C 94 105 145 43 200 43 C 255 43 306 105 344 143" midMarker={marker} opacity="0.78" />
          <Trace path={`M 344 143 Q 355 150 365 ${stationY}`} color={loss} dash="3 3" opacity="0.8" />
          <circle cx="56" cy="143" r="3" fill={loss} />
          <circle cx="344" cy="143" r="3" fill={loss} />
        </>
      ) : <Trace path={`M 35 ${stationY} C 98 94 143 51 200 51 C 257 51 302 94 365 ${stationY}`} marker={marker} />}
    </>
  );
}

function Local({ kind, marker, compact }) {
  const width = compact ? 5 : 2.5;
  const scale = compact ? thumbnailScale : 1;
  const station = compact ? thumbnailStationY : stationY;
  const relay = 108 - towerHeight * scale;
  if (kind === "sporadic") {
    return (
      <>
        <Earth /><Stations y={station} scale={scale} />
        <path transform={compact ? "translate(0 26)" : undefined} d="M 146 64 Q 200 48 254 64 M 154 73 Q 200 59 246 73 M 162 82 Q 200 70 238 82"
          fill="none" stroke="var(--color-propagation-e)" strokeDasharray={compact ? "4 4" : "1 4"} strokeLinecap="round" strokeWidth={width} />
        {compact
          ? <Trace path={`M 35 ${station} C 97 128 153 101 200 101 C 247 101 303 128 365 ${station}`} midMarker={marker} width={width} />
          : <Trace path={`M 35 ${station} C 102 121 152 77 192 76 C 236 70 300 123 365 ${station}`} marker={marker} width={width} />}
        {!compact && <text x="200" y="44" textAnchor="middle" fill="var(--color-text-primary)">Sporadični E</text>}
      </>
    );
  }
  if (kind === "direct" && !compact) {
    const nearY = earthY(175) - towerHeight;
    return <><Earth /><Tower x={35} y={station} /><Tower x={175} y={nearY} />
      <Trace path={`M 35 ${station} L 175 ${nearY}`} marker={marker} />
      <text x="106" y="115" textAnchor="middle" fill="var(--color-text-primary)">Bliske postaje</text>
    </>;
  }
  const obstructed = kind !== "direct";
  return (
    <>
      {obstructed && <path d={`M 106 ${earthY(106)} C 146 176 174 108 200 108 C 230 108 251 177 294 ${earthY(294)} ${layerArc(0, 294, 106)} Z`} fill="var(--color-background-muted)" stroke={ink} strokeWidth="1.5" />}
      <Earth />
      <Stations y={station} scale={scale} />
      {kind === "repeater" ? (
        <>
          <Tower x={200} y={relay} scale={scale} />
          <Trace path={`M 35 ${station} L 200 ${relay}`} marker={marker} width={width} />
          <Trace path={`M 200 ${relay} L 365 ${station}`} marker={marker} width={width} />
          {!compact && <text x="200" y="62" textAnchor="middle" fill="var(--color-text-primary)">Repetitor</text>}
        </>
      ) : kind === "blocked" ? (
        <>
          <Trace path={`M 35 ${station} H 134`} color={loss} dash="6 5" />
          <path d={`M 130 ${station - 4} l 8 8 m 0 -8 l -8 8`} stroke={loss} strokeWidth="2" />
        </>
      ) : <Trace path={`M 35 ${station} H 200 H 365`} marker={compact ? undefined : marker} midMarker={compact ? marker : undefined} width={width} />}
    </>
  );
}

export function PropagationDiagram({ scene, title, compact = false }) {
  return <Diagram title={title} compact={compact}>{(marker) =>
    ["day", "night", "both", "skywave", "escape", "absorbed"].includes(scene)
      ? <Skywave scene={scene} compact={compact} marker={marker} />
      : <Local kind={scene} marker={marker} compact={compact} />
  }</Diagram>;
}

export function MufDiagram({ angle, returns }) {
  const radians = angle * Math.PI / 180;
  const altitude = 90;
  const entry = centerX;
  const boundary = earthY(entry, altitude);
  const incomingRadius = earthRadius + altitude;
  const antennaRadius = earthRadius + towerHeight;
  const distance = incomingRadius * Math.cos(radians) - Math.sqrt(antennaRadius ** 2 - (incomingRadius * Math.sin(radians)) ** 2);
  const offset = distance * Math.sin(radians);
  const left = centerX - offset;
  const antennaY = boundary + distance * Math.cos(radians);
  const rotation = Math.asin((stationLeft - centerX) / antennaRadius) + Math.asin(offset / antennaRadius);
  const rotatePoint = (x, y) => ({
    x: centerX + (x - centerX) * Math.cos(rotation) - (y - centerY) * Math.sin(rotation),
    y: centerY + (x - centerX) * Math.sin(rotation) + (y - centerY) * Math.cos(rotation),
  });
  // Symmetric, illustrative bend with straight legs tangent to the curve.
  const halfBend = 35 / incomingRadius;
  const turn = 2 * halfBend;
  const mirror = (x, y) => ({
    x: centerX - (x - centerX) * Math.cos(turn) - (y - centerY) * Math.sin(turn),
    y: centerY - (x - centerX) * Math.sin(turn) + (y - centerY) * Math.cos(turn),
  });
  const exit = mirror(entry, boundary);
  const target = mirror(left, antennaY);
  const receiver = rotatePoint(target.x, target.y);
  const handle = incomingRadius * Math.sin(halfBend) / Math.sin(radians - halfBend);
  const angleLabel = rotatePoint(entry - 60 * Math.sin(radians / 2), boundary + 60 * Math.cos(radians / 2));
  const radius = 34;
  const arcX = entry - radius * Math.sin(radians);
  const arcY = boundary + radius * Math.cos(radians);
  const tangent = Math.tan(radians);
  const path = `M ${left} ${antennaY} L ${entry} ${boundary} ` + (returns
    ? `Q ${entry + handle * Math.sin(radians)} ${boundary - handle * Math.cos(radians)} ${exit.x} ${exit.y} L ${target.x} ${target.y}`
    : `Q ${entry + 32 * tangent} ${boundary - 32} ${entry + 68 * tangent + 14} ${boundary - 68}`);
  const title = `${angle} stupnjeva prema okomici. ${returns ? "Signal se može vratiti prema tlu." : "Signal prolazi kroz sloj F2."}`;
  return <Diagram title={title}>{(marker) => (
    <>
      <Layer label="F2" altitude={altitude} depth={48} color="f2" />
      <Earth />
      <Tower x={stationLeft} y={earthY(stationLeft, towerHeight)} />
      {returns && <Tower x={receiver.x} y={receiver.y} />}
      <g transform={`rotate(${rotation * 180 / Math.PI} ${centerX} ${centerY})`}>
        <path d={`M ${entry} ${boundary} v 68`} stroke="var(--color-text-primary)" strokeDasharray="5 5" strokeWidth="1.7" />
        <Trace path={path} marker={marker} />
        <path d={`M ${entry} ${boundary + radius} A ${radius} ${radius} 0 0 1 ${arcX} ${arcY}`} fill="none" stroke="var(--color-text-primary)" strokeWidth="1.5" />
      </g>
      <text x={angleLabel.x} y={angleLabel.y} textAnchor="middle" dominantBaseline="middle" fill="var(--color-text-primary)">{angle}°</text>
    </>
  )}</Diagram>;
}
