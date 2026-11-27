import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AllServicesLayout } from '@/clients';
import { useGetSkillCatalogQuery } from '@/common/CommonApi';
import { categoryIcon, serviceIcon } from '@/components/common';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys, withQuery } from '@/config/router/RouterKeys';
import { apiErrorMessage } from '@/lib/apiError';
import type { AllServicesLayoutProps } from './types/allServices.dto';

/**
 * /services: every service in the catalogue, by category. Tapping one opens the post form in that category, filled
 * in from the service's name; "something else" opens it with only the category. The chosen category stays in the URL.
 */
const useAllServices = (): AllServicesLayoutProps => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const catalog = useGetSkillCatalogQuery();
  const [query, setQuery] = useState('');
  const categoryId = params.get('category') ?? '';
  const term = query.trim().toLowerCase();

  const postJob = (values: Record<string, string>) => navigate(withQuery(RouterKeys.POST_JOB, values));

  return {
    query,
    onQueryChange: setQuery,
    categories: [
      { value: '', label: 'All' },
      ...(catalog.data ?? []).map((c) => ({ value: c.id, label: c.name, Icon: categoryIcon(c.icon) })),
    ],
    categoryId,
    onCategoryChange: (id) =>
      setParams((p) => {
        if (id) p.set('category', id);
        else p.delete('category');
        return p;
      }, { replace: true }),
    groups: catalog.isLoading
      ? { status: 'loading' }
      : !catalog.data
        ? { status: 'error', message: apiErrorMessage(catalog.error), onRetry: () => void catalog.refetch() }
        : {
            status: 'ready',
            items: catalog.data
              .filter((c) => !categoryId || c.id === categoryId)
              .map((c) => {
                // A category's name matching the search shows all its services
                const all = !term || c.name.toLowerCase().includes(term);
                const Icon = categoryIcon(c.icon);
                return {
                  id: c.id,
                  name: c.name,
                  Icon,
                  services: c.skills
                    .filter((s) => all || s.name.toLowerCase().includes(term))
                    .map((s) => ({
                      id: s.id,
                      name: s.name,
                      Icon: serviceIcon(s.name, Icon),
                      onSelect: () => postJob({ category: c.id, describe: s.name }),
                    })),
                  onOther: () => postJob({ category: c.id }),
                };
              })
              .filter((group) => group.services.length > 0),
            onDescribe: () => postJob(query.trim() ? { describe: query.trim() } : {}),
          },
  };
};

/** /services: browse every service, then post a job for one. */
const AllServicesPage = () => (
  <SuspenseWrapper>
    <AllServicesLayout {...useAllServices()} />
  </SuspenseWrapper>
);

export default AllServicesPage;
