/**
 * Limmy's advent calendar: the only file to edit when publishing a day.
 *
 * To publish a new day:
 *   1. Drop the page into public/limmy/pages/NN.jpg (1600 × 2300, portrait).
 *   2. Set that day's `image` to '/limmy/pages/NN.jpg'.
 *   3. Paste the song link into `spotifyUrl` (https://open.spotify.com/track/<id>).
 *   4. Commit and push.
 *
 * TODO(LIZ): pages 2 to 24, one at a time.
 */

export type LimmyDay = {
  day: number
  /** ISO date, Johannesburg calendar day */
  date: string
  weekday: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'
  /** Public path to the comic page, or null while it is still drying. */
  image: string | null
  artist: string
  song: string
  /** https://open.spotify.com/track/<id>, or null until pasted in. */
  spotifyUrl: string | null
}

export const days: LimmyDay[] = [
  { day: 1, date: '2026-12-01', weekday: 'Tue', image: '/limmy/pages/01.jpg', artist: 'STRFKR', song: 'Born', spotifyUrl: 'https://open.spotify.com/track/7rvqjmUiSruQg6qt1c32ng' },
  { day: 2, date: '2026-12-02', weekday: 'Wed', image: '/limmy/pages/02.jpg', artist: 'Red Hot Chili Peppers', song: 'Dark Necessities', spotifyUrl: 'https://open.spotify.com/track/2oaK4JLVnmRGIO9ytBE1bt' },
  { day: 3, date: '2026-12-03', weekday: 'Thu', image: '/limmy/pages/03.jpg', artist: 'System of a Down', song: 'Aerials', spotifyUrl: 'https://open.spotify.com/track/4e9eGQYsOiBcftrWXwsVco' },
  { day: 4, date: '2026-12-04', weekday: 'Fri', image: '/limmy/pages/04.jpg', artist: 'PinkPantheress', song: "Boy's a liar", spotifyUrl: 'https://open.spotify.com/track/3NanY0K4okhIQzL33U5Ad8' },
  { day: 5, date: '2026-12-05', weekday: 'Sat', image: '/limmy/pages/05.jpg', artist: 'Fatima Yamaha', song: "What's a Girl to Do", spotifyUrl: 'https://open.spotify.com/track/5N720bYInxSsiUDvBOLM3C' },
  { day: 6, date: '2026-12-06', weekday: 'Sun', image: '/limmy/pages/06.jpg', artist: 'Vegyn', song: "It's Nice to Be Alive", spotifyUrl: 'https://open.spotify.com/track/4QfDm4vCwNi1qGjb6KM5oc' },
  { day: 7, date: '2026-12-07', weekday: 'Mon', image: '/limmy/pages/07.jpg', artist: 'Pink Floyd', song: 'Breathe (In the Air)', spotifyUrl: 'https://open.spotify.com/track/2ctvdKmETyOzPb2GiJJT53' },
  { day: 8, date: '2026-12-08', weekday: 'Tue', image: '/limmy/pages/08.jpg', artist: 'Talking Heads', song: 'Psycho Killer', spotifyUrl: 'https://open.spotify.com/track/2T42dHq61RCZKioz0Cn0vR' },
  { day: 9, date: '2026-12-09', weekday: 'Wed', image: '/limmy/pages/09.jpg', artist: 'Lou Reed', song: 'Walk on the Wild Side', spotifyUrl: 'https://open.spotify.com/track/5p3JunprHCxClJjOmcLV8G' },
  { day: 10, date: '2026-12-10', weekday: 'Thu', image: '/limmy/pages/10.jpg', artist: 'Gorillaz', song: 'On Melancholy Hill', spotifyUrl: 'https://open.spotify.com/track/0q6LuUqGLUiCPP1cbdwFs3' },
  { day: 11, date: '2026-12-11', weekday: 'Fri', image: '/limmy/pages/11.jpg', artist: 'Pond', song: 'Waiting Around for Grace', spotifyUrl: 'https://open.spotify.com/track/14HgO5RZ1uhJILh8ZhThj3' },
  { day: 12, date: '2026-12-12', weekday: 'Sat', image: '/limmy/pages/12.jpg', artist: 'Connan Mockasin', song: "B'nD", spotifyUrl: 'https://open.spotify.com/track/5fty13GaUkkD31bHwB6Bse' },
  { day: 13, date: '2026-12-13', weekday: 'Sun', image: '/limmy/pages/13.jpg', artist: 'Four Tet', song: 'Teenage Birdsong', spotifyUrl: 'https://open.spotify.com/track/4onzxTzKgnSrKUmA2YydJB' },
  { day: 14, date: '2026-12-14', weekday: 'Mon', image: '/limmy/pages/14.jpg', artist: 'The Smashing Pumpkins', song: 'Today', spotifyUrl: 'https://open.spotify.com/track/3cahGAUUQ0n55EjLBs2Wjo' },
  { day: 15, date: '2026-12-15', weekday: 'Tue', image: '/limmy/pages/15.jpg', artist: 'Fontaines D.C.', song: "I Don't Belong", spotifyUrl: 'https://open.spotify.com/track/1849PWjZE6Pl88bADfYPpi' },
  { day: 16, date: '2026-12-16', weekday: 'Wed', image: '/limmy/pages/16-v2.jpg', artist: 'Tame Impala', song: 'Feels Like We Only Go Backwards', spotifyUrl: 'https://open.spotify.com/track/0LtOwyZoSNZKJWHqjzADpW' },
  { day: 17, date: '2026-12-17', weekday: 'Thu', image: '/limmy/pages/17.jpg', artist: 'Mildlife', song: 'The Magnificent Moon', spotifyUrl: 'https://open.spotify.com/track/4EuMgorAtkA01ZBDGLb9si' },
  { day: 18, date: '2026-12-18', weekday: 'Fri', image: '/limmy/pages/18.jpg', artist: 'Eliza Rose & Interplanetary Criminal', song: 'B.O.T.A. (Baddest of Them All)', spotifyUrl: 'https://open.spotify.com/track/39JofJHEtg8I4fSyo7Imft' },
  { day: 19, date: '2026-12-19', weekday: 'Sat', image: '/limmy/pages/19-v3.jpg', artist: 'Steve Lacy', song: 'Bad Habit', spotifyUrl: 'https://open.spotify.com/track/5CM4UuQ9Gnd6K2YyKGPMoK' },
  { day: 20, date: '2026-12-20', weekday: 'Sun', image: '/limmy/pages/20.jpg', artist: 'Fontaines D.C.', song: 'Dublin City Sky', spotifyUrl: 'https://open.spotify.com/track/48gmvmi9RJFNgmy8DJ2CJQ' },
  { day: 21, date: '2026-12-21', weekday: 'Mon', image: '/limmy/pages/21.jpg', artist: 'Vegyn', song: 'Debold', spotifyUrl: 'https://open.spotify.com/track/3SHHe08AIWoVkXNejY4jab' },
  { day: 22, date: '2026-12-22', weekday: 'Tue', image: '/limmy/pages/22.jpg', artist: 'Talking Heads', song: 'This Must Be the Place (Naive Melody)', spotifyUrl: 'https://open.spotify.com/track/5FAN3M34V4lID5m39SIYDZ' },
  { day: 23, date: '2026-12-23', weekday: 'Wed', image: '/limmy/pages/23.jpg', artist: 'Gorillaz', song: 'Demon Days', spotifyUrl: 'https://open.spotify.com/track/2k6hpKTyubRVOmQR11ViY3' },
  { day: 24, date: '2026-12-24', weekday: 'Thu', image: '/limmy/pages/24.jpg', artist: 'Gorillaz', song: 'Baby Queen', spotifyUrl: 'https://open.spotify.com/track/3FwCEB2BNFzWQ9rn4goCXZ' },
]
