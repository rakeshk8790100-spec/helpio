import { lazy } from 'react';

export { default as ActiveJobCard } from './ActiveJobCard';
export { default as AudienceCard } from './AudienceCard';
export { default as CategoryGrid } from './CategoryGrid';
export { default as ComingSoon } from './ComingSoon';
export { default as ChatThread } from './ChatThread';
export type { ChatBubble } from './ChatThread';
export { default as ChecklistCard } from './ChecklistCard';
export { default as CurrentLocationButton } from './CurrentLocationButton';
export { default as EarningsCalculator } from './EarningsCalculator';
export { default as HelpioLogo } from './HelpioLogo';
export { default as HiredJobCard } from './HiredJobCard';
export { default as JobCard } from './JobCard';
// Loaded on demand: the map library is large and only a few provider screens show a map
export const JobMap = lazy(() => import('./JobMap'));
export type { JobMapItem } from './JobMap';
/** Lazy too: leaflet is large */
export const LocationPickerMap = lazy(() => import('./LocationPickerMap'));
export { default as MilestoneTracker } from './MilestoneTracker';
export type { TrackerStage } from './MilestoneTracker';
export { default as NearbyJobCard } from './NearbyJobCard';
export { default as NotificationBell } from './NotificationBell';
export type { NotificationItem } from './NotificationBell';
export { default as PhotoPicker } from './PhotoPicker';
export type { PhotoItem } from './PhotoPicker';
export { default as PostJobComposer } from './PostJobComposer';
export { default as ProviderCard } from './ProviderCard';
export { default as QuoteCard } from './QuoteCard';
export { default as SearchBox } from './SearchBox';
export { default as ServiceCard } from './ServiceCard';
export { default as SkillPicker } from './SkillPicker';
export { default as TestimonialCard } from './TestimonialCard';
export { default as TrustStrip } from './TrustStrip';
export { default as UserMenu } from './UserMenu';
export { PROFICIENCY_LABEL } from './proficiency';
export { categoryIcon } from './categoryIcons';
export { serviceIcon } from './serviceIcons';
