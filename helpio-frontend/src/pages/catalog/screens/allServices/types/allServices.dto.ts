import type { LucideIcon } from 'lucide-react';
import type { WithStatus } from '@/common/CommonDto';
import type { ChipOption } from '@/components/ui';

/* All services: the layout's props. */

export interface ServiceGroup {
  id: string;
  name: string;
  Icon: LucideIcon;
  services: { id: string; name: string; Icon: LucideIcon; onSelect: () => void }[];
  /** "Something else in {name}?": the post form with only the category picked */
  onOther: () => void;
}

export interface AllServicesLayoutProps {
  query: string;
  onQueryChange: (value: string) => void;
  categories: (ChipOption<string> & { Icon?: LucideIcon })[];
  categoryId: string;
  onCategoryChange: (id: string) => void;
  groups: WithStatus<{
    items: ServiceGroup[];
    /** Nothing matches the search: describe the job in their own words instead */
    onDescribe: () => void;
  }>;
}
