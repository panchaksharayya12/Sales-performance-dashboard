import type { RegionName } from "@/types/sales";

export interface CityCoordinate {
  city: string;
  region: RegionName;
  state: string;
  lat: number;
  lng: number;
}

export const CITY_COORDINATES: Record<string, CityCoordinate> = {
  "New York": {
    city: "New York",
    region: "Northeast",
    state: "NY",
    lat: 40.7128,
    lng: -74.006,
  },
  Boston: {
    city: "Boston",
    region: "Northeast",
    state: "MA",
    lat: 42.3601,
    lng: -71.0589,
  },
  Philadelphia: {
    city: "Philadelphia",
    region: "Northeast",
    state: "PA",
    lat: 39.9526,
    lng: -75.1652,
  },
  Atlanta: {
    city: "Atlanta",
    region: "Southeast",
    state: "GA",
    lat: 33.749,
    lng: -84.388,
  },
  Miami: {
    city: "Miami",
    region: "Southeast",
    state: "FL",
    lat: 25.7617,
    lng: -80.1918,
  },
  Charlotte: {
    city: "Charlotte",
    region: "Southeast",
    state: "NC",
    lat: 35.2271,
    lng: -80.8431,
  },
  Chicago: {
    city: "Chicago",
    region: "Midwest",
    state: "IL",
    lat: 41.8781,
    lng: -87.6298,
  },
  Minneapolis: {
    city: "Minneapolis",
    region: "Midwest",
    state: "MN",
    lat: 44.9778,
    lng: -93.265,
  },
  Detroit: {
    city: "Detroit",
    region: "Midwest",
    state: "MI",
    lat: 42.3314,
    lng: -83.0458,
  },
  Dallas: {
    city: "Dallas",
    region: "Southwest",
    state: "TX",
    lat: 32.7767,
    lng: -96.797,
  },
  Austin: {
    city: "Austin",
    region: "Southwest",
    state: "TX",
    lat: 30.2672,
    lng: -97.7431,
  },
  Phoenix: {
    city: "Phoenix",
    region: "Southwest",
    state: "AZ",
    lat: 33.4484,
    lng: -112.074,
  },
  "San Francisco": {
    city: "San Francisco",
    region: "West",
    state: "CA",
    lat: 37.7749,
    lng: -122.4194,
  },
  "Los Angeles": {
    city: "Los Angeles",
    region: "West",
    state: "CA",
    lat: 34.0522,
    lng: -118.2437,
  },
  Seattle: {
    city: "Seattle",
    region: "West",
    state: "WA",
    lat: 47.6062,
    lng: -122.3321,
  },
  Denver: {
    city: "Denver",
    region: "West",
    state: "CO",
    lat: 39.7392,
    lng: -104.9903,
  },
};

export const ALL_REGIONS: RegionName[] = [
  "West",
  "Northeast",
  "Southeast",
  "Midwest",
  "Southwest",
];
