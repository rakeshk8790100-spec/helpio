import type { ProviderCard, WithStatus } from '@/common/CommonDto';
import type { ChipOption } from '@/components/ui';

/* Search for pros: the layout's props. */

export interface PlaceOption {
  /** Saved address id, "current" for the device location, or "pincode" for the one a guest typed */
  value: string;
  label: string;
}

export interface ProviderSearchLayoutProps {
  query: string;
  onQueryChange: (value: string) => void;
  categories: ChipOption<string>[];
  categoryId: string;
  onCategoryChange: (id: string) => void;
  places: PlaceOption[];
  place: string;
  onPlaceChange: (value: string) => void;
  /** The "Near …" row opens a sheet listing `places` */
  placeSheet: { open: boolean; onOpen: () => void; onClose: () => void };
  locating: boolean;
  /** No place to search near yet. Customers add an address; guests type a pincode (`onPincode`) instead. */
  needsLocation: {
    onUseCurrent: () => void;
    onAddAddress: (() => void) | null;
    onPincode: ((pincode: string) => void) | null;
    error?: string;
  } | null;
  results: WithStatus<{
    near: string | null;
    total: number;
    items: { provider: ProviderCard; onOpen: () => void }[];
    hasMore: boolean;
    loadingMore: boolean;
    onLoadMore: () => void;
    onPostJob: () => void;
  }> | null;
}
