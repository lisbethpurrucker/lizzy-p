import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// The pixel smiley, green on the dark mode's black: the home-screen icon on iPhone and iPad.
const PX: [number, number, number, number][] = [
  [1, 1, 1, 1], [2, 0, 2, 1], [4, 1, 1, 1], [7, 1, 1, 1], [8, 0, 2, 1], [10, 1, 1, 1],
  [0, 5, 1, 2], [11, 5, 1, 2], [1, 7, 1, 1], [10, 7, 1, 1], [2, 8, 8, 1],
]
const U = 10 // pixel size

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#040704' }}>
        <div style={{ position: 'relative', display: 'flex', width: 12 * U, height: 10 * U }}>
          {PX.map(([x, y, w, h]) => (
            <div key={`${x}-${y}`} style={{ position: 'absolute', left: x * U, top: y * U, width: w * U, height: h * U, background: '#9dff7a' }} />
          ))}
        </div>
      </div>
    ),
    size,
  )
}
