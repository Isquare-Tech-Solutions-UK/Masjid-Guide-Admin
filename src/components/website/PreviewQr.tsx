/** A QR-like square for the previews (the real codes are on the App card and the TV). */
export default function PreviewQr() {
  const cells = 21;
  const on = (x: number, y: number) => {
    const finder = (fx: number, fy: number) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7 && (x === fx || x === fx + 6 || y === fy || y === fy + 6 || (x >= fx + 2 && x <= fx + 4 && y >= fy + 2 && y <= fy + 4));
    if (x < 8 && y < 8) return finder(0, 0);
    if (x > 12 && y < 8) return finder(14, 0);
    if (x < 8 && y > 12) return finder(0, 14);
    return ((x * 7 + y * 13 + x * y) % 5) < 2;
  };
  const rects = [];
  for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) if (on(x, y)) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  return <svg viewBox={`0 0 ${cells} ${cells}`} className="size-full" fill="#1a1b25" shapeRendering="crispEdges">{rects}</svg>;
}

