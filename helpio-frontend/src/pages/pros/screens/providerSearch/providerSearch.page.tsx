import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ProviderSearchLayout } from '@/clients';
import { useGetSkillCatalogQuery } from '@/common/CommonApi';
import { useGetAddressesQuery } from '@/common/CommonApi';
import { ADDRESS_LABEL } from '@/common/CommonLabels';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys, toPath, withQuery } from '@/config/router/RouterKeys';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { apiErrorMessage } from '@/lib/apiError';
import { useSearchProvidersQuery } from '@/pages/pros/pros.api';
import type { ProviderSearchArgs } from '@/pages/pros/types/pros.dto';
import { useAppSelector } from '@/redux';
import { selectCurrentUser } from '@/redux/authSlice';
import type { ProviderSearchLayoutProps } from './types/providerSearch.dto';

const CURRENT = 'current';
const PINCODE = 'pincode';
const NEW_PINCODE = 'new-pincode';

/**
 * /search?q=&category=: pros who serve the chosen place (default address first, or the device location),
 * filtered by skill text or category. Search text and category live in the URL so Back keeps them.
 * Guests (no saved addresses) search near their location or a pincode they type.
 */
const useProviderSearch = (): ProviderSearchLayoutProps => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const catalog = useGetSkillCatalogQuery();
  const isGuest = !useAppSelector(selectCurrentUser);
  const addresses = useGetAddressesQuery(undefined, { skip: isGuest });
  const location = useCurrentLocation(null);
  const [pincode, setPincode] = useState<string | null>(null);
  const [pincodeError, setPincodeError] = useState<string>();
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [pickedPlace, setPickedPlace] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [placeSheetOpen, setPlaceSheetOpen] = useState(false);
  const q = useDebouncedValue(query.trim(), 350);
  const categoryId = params.get('category') ?? '';

  const saved = isGuest ? [] : addresses.data ?? [];
  const place =
    pickedPlace ?? saved.find((a) => a.isDefault)?.id ?? (pincode ? PINCODE : location.coordinates ? CURRENT : null);
  const coordinates = place === CURRENT ? location.coordinates : null;
  const where: ProviderSearchArgs | null =
    place === CURRENT
      ? coordinates ? { ...coordinates } : null
      : place === PINCODE
        ? pincode ? { pincode } : null
        : place ? { addressId: place } : null;
  const args: ProviderSearchArgs = { ...where, q: q || undefined, categoryId: categoryId || undefined, page };
  const search = useSearchProvidersQuery(args, { skip: !where });

  // A new search starts again at page 1
  const restart = <T,>(apply: (value: T) => void) => (value: T) => {
    setPage(1);
    apply(value);
  };
  const locateMe = () => {
    setPage(1);
    setPickedPlace(CURRENT);
    location.onLocate();
  };

  const needsLocation = isGuest
    ? !where && !location.locating
    : !addresses.isLoading && saved.length === 0 && !location.coordinates;

  return {
    query,
    onQueryChange: restart((value: string) => {
      setQuery(value);
      setParams((p) => {
        if (value.trim()) p.set('q', value);
        else p.delete('q');
        return p;
      }, { replace: true });
    }),
    categories: [{ value: '', label: 'All' }, ...(catalog.data ?? []).map((c) => ({ value: c.id, label: c.name }))],
    categoryId,
    onCategoryChange: restart((id: string) =>
      setParams((p) => {
        if (id) p.set('category', id);
        else p.delete('category');
        return p;
      }, { replace: true }),
    ),
    places: [
      ...saved.map((a) => ({ value: a.id, label: `${ADDRESS_LABEL[a.label]} · ${a.areaName}` })),
      { value: CURRENT, label: location.coordinates ? 'My current location' : 'Use my current location' },
      ...(pincode ? [{ value: PINCODE, label: `Pincode ${pincode}` }] : []),
      ...(isGuest ? [{ value: NEW_PINCODE, label: pincode ? 'Another pincode' : 'Enter a pincode' }] : []),
    ],
    place: place ?? '',
    placeSheet: { open: placeSheetOpen, onOpen: () => setPlaceSheetOpen(true), onClose: () => setPlaceSheetOpen(false) },
    onPlaceChange: (value) => {
      setPlaceSheetOpen(false);
      if (value === CURRENT) return locateMe();
      // Back to the "where do you need help?" card to type one
      if (value === NEW_PINCODE) {
        setPincode(null);
        return restart(setPickedPlace)(PINCODE);
      }
      restart(setPickedPlace)(value);
    },
    locating: location.locating,
    needsLocation: needsLocation
      ? {
          onUseCurrent: locateMe,
          onAddAddress: isGuest ? null : () => navigate(RouterKeys.PROFILE),
          onPincode: isGuest
            ? (value) => {
                const pin = value.replace(/\D/g, '');
                if (!/^[1-9]\d{5}$/.test(pin)) {
                  setPincodeError('Enter a 6-digit pincode.');
                  return;
                }
                setPincodeError(undefined);
                setPage(1);
                setPincode(pin);
                setPickedPlace(PINCODE);
              }
            : null,
          error: pincodeError ?? location.error,
        }
      : null,
    results: needsLocation
      ? null
      : addresses.isLoading || !where || (search.isFetching && page === 1)
        ? { status: 'loading' }
        : !search.data
          ? { status: 'error', message: apiErrorMessage(search.error), onRetry: search.refetch }
          : {
              status: 'ready',
              near: place === CURRENT ? 'your location' : place === PINCODE ? `pincode ${pincode}` : search.data.near,
              total: search.data.total,
              items: search.data.providers.map((provider) => ({
                provider,
                onOpen: () => navigate(toPath(RouterKeys.PRO_PROFILE, { id: provider.id })),
              })),
              hasMore: search.data.hasMore,
              loadingMore: search.isFetching && page > 1,
              onLoadMore: () => setPage((n) => n + 1),
              onPostJob: () =>
                navigate(
                  withQuery(RouterKeys.POST_JOB, {
                    ...(q && { describe: q }),
                    ...(categoryId && { category: categoryId }),
                  }),
                ),
            },
  };
};

/** /search: find pros who serve your area. */
const ProviderSearchPage = () => (
  <SuspenseWrapper>
    <ProviderSearchLayout {...useProviderSearch()} />
  </SuspenseWrapper>
);

export default ProviderSearchPage;
