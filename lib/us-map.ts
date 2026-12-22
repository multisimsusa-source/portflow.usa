/**
 * A tile-grid cartogram of the 50 states and DC: one equal tile per state, placed so
 * neighbours stay neighbours. Regions follow the US Census regions, with the West split
 * into Pacific and Mountain, and each region takes one map tint.
 */

export type Region = 1 | 2 | 3 | 4 | 5

export type StateTile = { code: string; name: string; col: number; row: number; region: Region }

const PACIFIC = 1
const MIDWEST = 2
const NORTHEAST = 3
const SOUTH = 4
const MOUNTAIN = 5

export const MAP_COLS = 11
export const MAP_ROWS = 8

export const stateTiles: StateTile[] = [
  { code: "AK", name: "Alaska", col: 0, row: 0, region: PACIFIC },
  { code: "ME", name: "Maine", col: 10, row: 0, region: NORTHEAST },
  { code: "WI", name: "Wisconsin", col: 5, row: 1, region: MIDWEST },
  { code: "VT", name: "Vermont", col: 9, row: 1, region: NORTHEAST },
  { code: "NH", name: "New Hampshire", col: 10, row: 1, region: NORTHEAST },
  { code: "WA", name: "Washington", col: 0, row: 2, region: PACIFIC },
  { code: "ID", name: "Idaho", col: 1, row: 2, region: MOUNTAIN },
  { code: "MT", name: "Montana", col: 2, row: 2, region: MOUNTAIN },
  { code: "ND", name: "North Dakota", col: 3, row: 2, region: MIDWEST },
  { code: "MN", name: "Minnesota", col: 4, row: 2, region: MIDWEST },
  { code: "IL", name: "Illinois", col: 5, row: 2, region: MIDWEST },
  { code: "MI", name: "Michigan", col: 6, row: 2, region: MIDWEST },
  { code: "NY", name: "New York", col: 8, row: 2, region: NORTHEAST },
  { code: "MA", name: "Massachusetts", col: 9, row: 2, region: NORTHEAST },
  { code: "OR", name: "Oregon", col: 0, row: 3, region: PACIFIC },
  { code: "NV", name: "Nevada", col: 1, row: 3, region: MOUNTAIN },
  { code: "WY", name: "Wyoming", col: 2, row: 3, region: MOUNTAIN },
  { code: "SD", name: "South Dakota", col: 3, row: 3, region: MIDWEST },
  { code: "IA", name: "Iowa", col: 4, row: 3, region: MIDWEST },
  { code: "IN", name: "Indiana", col: 5, row: 3, region: MIDWEST },
  { code: "OH", name: "Ohio", col: 6, row: 3, region: MIDWEST },
  { code: "PA", name: "Pennsylvania", col: 7, row: 3, region: NORTHEAST },
  { code: "NJ", name: "New Jersey", col: 8, row: 3, region: NORTHEAST },
  { code: "CT", name: "Connecticut", col: 9, row: 3, region: NORTHEAST },
  { code: "RI", name: "Rhode Island", col: 10, row: 3, region: NORTHEAST },
  { code: "CA", name: "California", col: 0, row: 4, region: PACIFIC },
  { code: "UT", name: "Utah", col: 1, row: 4, region: MOUNTAIN },
  { code: "CO", name: "Colorado", col: 2, row: 4, region: MOUNTAIN },
  { code: "NE", name: "Nebraska", col: 3, row: 4, region: MIDWEST },
  { code: "MO", name: "Missouri", col: 4, row: 4, region: MIDWEST },
  { code: "KY", name: "Kentucky", col: 5, row: 4, region: SOUTH },
  { code: "WV", name: "West Virginia", col: 6, row: 4, region: SOUTH },
  { code: "VA", name: "Virginia", col: 7, row: 4, region: SOUTH },
  { code: "MD", name: "Maryland", col: 8, row: 4, region: SOUTH },
  { code: "DE", name: "Delaware", col: 9, row: 4, region: SOUTH },
  { code: "AZ", name: "Arizona", col: 1, row: 5, region: MOUNTAIN },
  { code: "NM", name: "New Mexico", col: 2, row: 5, region: MOUNTAIN },
  { code: "KS", name: "Kansas", col: 3, row: 5, region: MIDWEST },
  { code: "AR", name: "Arkansas", col: 4, row: 5, region: SOUTH },
  { code: "TN", name: "Tennessee", col: 5, row: 5, region: SOUTH },
  { code: "NC", name: "North Carolina", col: 6, row: 5, region: SOUTH },
  { code: "SC", name: "South Carolina", col: 7, row: 5, region: SOUTH },
  { code: "DC", name: "District of Columbia", col: 8, row: 5, region: SOUTH },
  { code: "OK", name: "Oklahoma", col: 3, row: 6, region: SOUTH },
  { code: "LA", name: "Louisiana", col: 4, row: 6, region: SOUTH },
  { code: "MS", name: "Mississippi", col: 5, row: 6, region: SOUTH },
  { code: "AL", name: "Alabama", col: 6, row: 6, region: SOUTH },
  { code: "GA", name: "Georgia", col: 7, row: 6, region: SOUTH },
  { code: "HI", name: "Hawaii", col: 0, row: 7, region: PACIFIC },
  { code: "TX", name: "Texas", col: 3, row: 7, region: SOUTH },
  { code: "FL", name: "Florida", col: 8, row: 7, region: SOUTH },
]
