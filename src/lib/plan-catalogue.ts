'use client';

import { useSyncExternalStore } from 'react';
import { get } from './api/client';
import type { ApiResponse } from '@/types/api';

/**
 * What Free, Starter and Pro include, as our team sets it in the MG Console
 * (GET /admin/plans). On/off features are true or false; limits are a number,
 * or null for unlimited. Until it loads, the values the plans started with.
 */
export type PlanKey = 'free' | 'starter' | 'pro';
export type FeatureValue = boolean | number | null;
export type Features = Record<string, FeatureValue>;

interface CatalogueResponse {
  plans: { key: PlanKey; name: string; features: Features }[];
}

const EVERYTHING: Features = {
  'product.app': true, 'product.pages': true, 'product.screens': true,
  'announcements.per_month': null, 'events.per_month': null,
  'push.notifications': true, 'posts.scheduling': true,
  'donations.online': true, 'donations.in_app': true, 'donations.campaign_tools': true,
  'app.any_colour': true, 'website.themes': null, 'website.custom_domain': true,
  'tv.screens': null, 'tv.colour_sets': null, 'tv.custom_slides': true,
  'ramadan.web_tv': true, 'ramadan.app': true, 'ramadan.giving_reports': true,
  'storage.gb': null, 'support.priority': true, 'insights.reports': true,
};

let catalogue: Record<PlanKey, Features> = {
  free: EVERYTHING,
  starter: {
    ...EVERYTHING,
    'donations.campaign_tools': false, 'app.any_colour': false, 'website.themes': 5, 'website.custom_domain': false,
    'tv.screens': 3, 'tv.colour_sets': 5, 'tv.custom_slides': false, 'ramadan.giving_reports': false,
    'storage.gb': 5, 'support.priority': false, 'insights.reports': false,
  },
  pro: { ...EVERYTHING, 'storage.gb': 20 },
};

const listeners = new Set<() => void>();
let requested = false;

function load() {
  if (requested) return;
  requested = true;
  get<ApiResponse<CatalogueResponse>>('/admin/plans')
    .then((r) => {
      const next = { ...catalogue };
      for (const p of r.data.plans) next[p.key] = p.features;
      catalogue = next;
      listeners.forEach((l) => l());
    })
    .catch(() => {
      // Keep the starting values; try again on the next screen that needs them.
      requested = false;
    });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  load();
  return () => listeners.delete(listener);
}

/** The plans' features. Components that show plan limits call this so they update once the plans load. */
export function usePlanCatalogue(): Record<PlanKey, Features> {
  return useSyncExternalStore(subscribe, () => catalogue, () => catalogue);
}

/** The latest known features of a plan (call usePlanCatalogue in the component to stay up to date). */
export function featuresOf(plan: PlanKey): Features {
  return catalogue[plan];
}
