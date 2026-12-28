/** The site's pixel smiley, drawn in the current text colour. Size it with width/height or className. */
export default function PixelSmiley({ className, width = 64, height = 54 }: { className?: string; width?: number | string; height?: number | string }) {
  const px: [number, number, number, number][] = [
    [1, 1, 1, 1], [2, 0, 2, 1], [4, 1, 1, 1], [7, 1, 1, 1], [8, 0, 2, 1], [10, 1, 1, 1],
    [0, 5, 1, 2], [11, 5, 1, 2], [1, 7, 1, 1], [10, 7, 1, 1], [2, 8, 8, 1],
  ]
  return (
    <svg aria-hidden="true" viewBox="0 0 12 10" width={width} height={height} className={className} shapeRendering="crispEdges" fill="currentColor">
      {px.map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} />)}
    </svg>
  )
}
