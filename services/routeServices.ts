
import axios from 'axios';

import type { SelectedLocation } from '../types/location';

export interface RouteDetails {
  distanceKm: number;
  durationMinutes: number;
}

interface OSRMResponse {
  code: string;
  routes: {
    distance: number;
    duration: number;
  }[];
}

export const getRoadRoute = async (
  pickup: SelectedLocation,
  drop: SelectedLocation
): Promise<RouteDetails> => {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${pickup.longitude},${pickup.latitude};` +
    `${drop.longitude},${drop.latitude}` +
    `?overview=false`;

  const response = await axios.get<OSRMResponse>(url, {
    timeout: 15000,
  });

  if (
    response.data.code !== 'Ok' ||
    !response.data.routes?.length
  ) {
    throw new Error('Unable to find a road route.');
  }

  const route = response.data.routes[0];

  return {
    distanceKm: Number((route.distance / 1000).toFixed(2)),
    durationMinutes: Math.round(route.duration / 60),
  };
};
