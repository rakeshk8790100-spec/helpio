import { LargeTitle } from '@/components/ui';

interface Props {
  title: string;
  subtitle: string;
  /** Provider pages carry the "For professionals" eyebrow */
  forProfessionals?: boolean;
}

/** Title block at the top of every log-in, sign-up and password screen (the iOS large title). */
const AuthHeader = ({ title, subtitle, forProfessionals = false }: Props) => (
  <LargeTitle eyebrow={forProfessionals ? 'For professionals' : undefined} title={title} subtitle={subtitle} />
);

export default AuthHeader;
