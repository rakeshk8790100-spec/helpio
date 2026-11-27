import {
  BadgeCheck,
  BriefcaseBusiness,
  CircleCheck,
  FilePlus,
  Handshake,
  ListChecks,
  Scale,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Wrench,
} from 'lucide-react';
import {
  AudienceCard,
  CategoryGrid,
  EarningsCalculator,
  PostJobComposer,
  SearchBox,
  ServiceCard,
  TestimonialCard,
  TrustStrip,
} from '@/components/common';
import { Chip, FaqList, HScroll, ListRow, ListSection, PageSkeleton, SectionHeader, StepList } from '@/components/ui';
import type { StepListItem } from '@/components/ui';
import { formatINR } from '@/lib/utils';
import type { LandingLayoutProps } from '@/pages/hero/screens/hero/types/hero.dto';
import { EARN_SECTION_ID } from '@/pages/hero/screens/hero/types/hero.enum';

const CUSTOMER_STEPS: StepListItem[] = [
  { Icon: FilePlus, title: 'Post your job', text: 'Pick a service, or describe anything in a few words.' },
  { Icon: Scale, title: 'Compare quotes', text: 'Price, rating and distance side by side. Hire who you like.' },
  { Icon: ShieldCheck, title: 'Work starts with your PIN', text: 'The pro begins only when you share a one-time PIN at the door.' },
  { Icon: CircleCheck, title: 'Approve, then pay', text: 'Check photo proof at each stage and pay only for approved work.' },
];

const PROVIDER_STEPS: StepListItem[] = [
  { Icon: UserPlus, title: 'Sign up', text: 'Your email, mobile number and a password.' },
  { Icon: BadgeCheck, title: 'Get verified', text: 'A quick check builds customer trust.' },
  { Icon: ListChecks, title: 'Add your skills & area', text: 'Choose your skills, service radius and hours.' },
  { Icon: BriefcaseBusiness, title: 'Start earning', text: 'Quote on nearby jobs and get paid weekly.' },
];

const PROVIDER_BENEFITS = ['Choose your own jobs', 'Work near home', 'Paid through Helpio for approved work', 'Job alerts near you'];

/** Public landing page, one scroll for both audiences: find help first, then "earn with Helpio" for pros. */
const HeroLayout = (p: LandingLayoutProps) => {
  if (p.loading) return <PageSkeleton />;

  return (
    <div className="flex flex-col gap-8">
      {/* Hero: large title, search, quick picks, proof */}
      <div className="flex flex-col gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-footnote font-medium text-indigo-700">
            <Sparkles size={13} />
            Verified pros near you
          </span>
          <h1 className="mt-3 text-[2.125rem] leading-[1.12] font-bold tracking-tight text-slate-900">Get any job done, fast.</h1>
          <p className="mt-2 text-body text-slate-500">
            Repairs, cleaning, moving and more. Fair quotes in minutes, and you pay only for approved work.
          </p>
        </div>
        <SearchBox {...p.search} />
        <div className="scrollbar-none -mx-5 -mt-1 flex gap-2 overflow-x-auto px-5">
          {p.quickCategories.items.map((c) => (
            <Chip key={c.id} onClick={() => p.quickCategories.onPick(c)}>
              {c.name}
            </Chip>
          ))}
        </div>
        <div className="grid grid-cols-3 divide-x divide-slate-200/70 rounded-2xl bg-white py-3">
          {p.stats.map((s) => (
            <div key={s.label} className="px-2 text-center">
              <div className="text-headline text-slate-900">{s.value}</div>
              <div className="text-caption text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Two paths */}
      <div className="grid grid-cols-2 gap-3">
        <AudienceCard
          Icon={Wrench}
          eyebrow="I need help"
          title="Get it done today"
          highlight="Quotes in minutes"
          ctaLabel="Post a job"
          onClick={p.onPostJob}
        />
        <AudienceCard
          Icon={Handshake}
          tone="dark"
          eyebrow="I want to earn"
          title="Work on your terms"
          highlight={`Up to ${formatINR(p.topMonthlyEarning)}/mo`}
          ctaLabel="See earnings"
          onClick={p.onExploreEarning}
        />
      </div>

      <section>
        <SectionHeader title="Popular services" actionLabel="See all" onAction={p.popular.onSeeAll} />
        <HScroll>
          {p.popular.items.map((s) => (
            <ServiceCard key={s.id} service={s} onBook={() => p.popular.onBook(s)} />
          ))}
        </HScroll>
      </section>

      <section>
        <SectionHeader title="Browse categories" actionLabel="All services" onAction={p.categories.onMore} />
        <CategoryGrid categories={p.categories.items} onSelect={p.categories.onSelect} onMore={p.categories.onMore} />
      </section>

      <PostJobComposer {...p.composer} />

      <ListSection title="How Helpio works">
        {CUSTOMER_STEPS.map(({ Icon, title, text }) => (
          <ListRow key={title} Icon={Icon} title={title} subtitle={text} />
        ))}
      </ListSection>

      <TrustStrip title="Safe for customers and pros" />

      {/* For professionals: one dark card */}
      <section id={EARN_SECTION_ID} className="scroll-mt-4 rounded-3xl bg-slate-900 p-5 text-white">
        <div className="text-footnote font-semibold text-amber-300">For professionals</div>
        <h2 className="mt-1 text-title2 text-white">Turn your skills into steady income</h2>
        <p className="mt-1 text-subhead text-white/70">Nearby jobs, your own hours, and no chasing payments.</p>

        <div className="mt-4">
          <EarningsCalculator {...p.earnings} benefits={PROVIDER_BENEFITS} />
        </div>

        <div className="mt-6 text-headline">Join in 4 steps</div>
        <div className="mt-3">
          <StepList steps={PROVIDER_STEPS} tone="dark" />
        </div>

        <button
          type="button"
          onClick={p.onJoinProvider}
          className="mt-5 h-[50px] w-full rounded-[14px] bg-amber-400 text-headline text-slate-900 active:opacity-80"
        >
          Join Helpio as a pro
        </button>
      </section>

      <section>
        <SectionHeader title="Loved by customers and pros" />
        <HScroll>
          {p.testimonials.map((t) => (
            <TestimonialCard key={t.id} testimonial={t} />
          ))}
        </HScroll>
      </section>

      <section>
        <SectionHeader title="Questions" />
        <FaqList items={p.faqs} />
      </section>

      <button
        type="button"
        onClick={p.onJoinProvider}
        className="-mt-2 self-center py-2 text-subhead font-medium text-indigo-600 active:opacity-60"
      >
        Want to earn with your skills? Join as a pro
      </button>
    </div>
  );
};

export default HeroLayout;
