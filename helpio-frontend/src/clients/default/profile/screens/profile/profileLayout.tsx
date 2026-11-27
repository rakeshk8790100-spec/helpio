import { Button, Form, Input, Skeleton } from 'antd';
import {
  Briefcase,
  Eye,
  Heart,
  House,
  KeyRound,
  MapPin,
  MapPinned,
  Pencil,
  Plus,
  UserRound,
  Wrench,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { AddressLabel } from '@/common/CommonEnum';
import { ADDRESS_LABEL } from '@/common/CommonLabels';
import { ActionSheet, AlertBanner, AvatarUpload, LargeTitle, ListRow, ListSection, MenuRow, Sheet, StatusBadge } from '@/components/ui';
import type { FormSheet as FormSheetProps, ProfileLayoutProps } from '@/pages/profile/screens/profile/types/profile.dto';

const LABEL_ICON = { [AddressLabel.HOME]: House, [AddressLabel.WORK]: Briefcase, [AddressLabel.OTHER]: MapPin };

const Section = ({ title, children }: { title: string; children: ReactNode }) => <ListSection title={title}>{children}</ListSection>;

/** Sheet holding one form, with the submit button pinned at the bottom. */
const FormSheet = <T extends object>({
  sheet,
  title,
  submitLabel,
  children,
}: {
  sheet: FormSheetProps<T>;
  title: string;
  submitLabel: string;
  children: ReactNode;
}) => (
  <Sheet
    open={sheet.open}
    onClose={sheet.onClose}
    title={title}
    leading={{ label: 'Cancel', onPress: sheet.onClose }}
    footer={
      <div className="flex flex-col gap-2">
        {sheet.error && <AlertBanner message={sheet.error} />}
        <Button type="primary" size="large" block loading={sheet.saving} onClick={() => sheet.form.submit()}>
          {submitLabel}
        </Button>
      </div>
    }
  >
    <Form form={sheet.form} layout="vertical" requiredMark={false} initialValues={sheet.initialValues} onFinish={sheet.onSubmit}>
      <div className="ios-group">{children}</div>
    </Form>
  </Sheet>
);

/** /profile for customers and providers: account, then role sections, security, help and log out. */
const ProfileLayout = (p: ProfileLayoutProps) => (
  <div className="flex flex-col gap-6">
    <LargeTitle title="Profile" />

    {/* Account */}
    <div className="flex items-center gap-4 rounded-2xl bg-white p-4">
      <AvatarUpload name={p.account.name} src={p.account.avatarUrl} uploading={p.account.uploading} onPick={p.account.onPickPhoto} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-title3 text-slate-900">{p.account.name}</div>
        <div className="truncate text-subhead text-slate-500">{p.account.email}</div>
        <div className="mt-1.5 flex items-center gap-3">
          <StatusBadge label={p.account.roleLabel} tone="brand" />
          {p.account.onRemovePhoto && (
            <button type="button" onClick={p.account.onRemovePhoto} className="-my-2 py-2 text-footnote font-medium text-indigo-600 active:opacity-60">
              Remove photo
            </button>
          )}
        </div>
      </div>
    </div>

    <Section title="Your details">
      <MenuRow Icon={UserRound} label="Name and mobile" hint={p.account.phone ?? 'Add your mobile number'} onClick={p.details.onOpen} />
      {p.favorites && <MenuRow Icon={Heart} label="Favourite services" hint={p.favorites.hint} onClick={p.favorites.onOpen} />}
    </Section>

    {/* Customer: saved addresses */}
    {p.addresses && (
      <ListSection
        title="Saved addresses"
        action={
          p.addresses.status === 'ready' && p.addresses.items.length > 0 && p.addresses.items.length < p.addresses.max
            ? { label: 'Add', onPress: p.addresses.onAdd }
            : undefined
        }
      >
        {p.addresses.status === 'loading' && (
          <div className="p-4">
            <Skeleton active paragraph={{ rows: 2 }} />
          </div>
        )}
        {p.addresses.status === 'error' && (
          <div className="p-3">
            <AlertBanner message={p.addresses.message} onRetry={p.addresses.onRetry} />
          </div>
        )}
        {p.addresses.status === 'ready' &&
          (p.addresses.items.length ? (
            p.addresses.items.map(({ address: a, onOpen }) => (
              <ListRow
                key={a.id}
                Icon={LABEL_ICON[a.label]}
                tint={a.isDefault ? 'indigo' : 'slate'}
                title={
                  <span className="flex items-center gap-2">
                    {ADDRESS_LABEL[a.label]}
                    {a.isDefault && <StatusBadge label="Default" tone="success" />}
                  </span>
                }
                subtitle={[`${a.areaName} ${a.pincode}`, a.addressLine].filter(Boolean).join(' · ')}
                onClick={onOpen}
              />
            ))
          ) : (
            <ListRow Icon={Plus} title="Add your home address" subtitle="Post jobs faster and find pros near you" onClick={p.addresses.onAdd} />
          ))}
      </ListSection>
    )}
    {p.addresses?.status === 'ready' && p.addresses.menu && (
      <ActionSheet
        open
        onClose={p.addresses.menu.onClose}
        title={p.addresses.menu.title}
        message={p.addresses.menu.message}
        actions={p.addresses.menu.actions}
      />
    )}

    {/* ② Provider: public profile and work settings */}
    {p.provider && (
      <Section title="Your work">
        <MenuRow Icon={Pencil} label="About you" hint={p.provider.bio ?? 'Add a short bio customers will see'} onClick={p.provider.bioSheet.onOpen} />
        <MenuRow Icon={Wrench} label="Skills" hint={p.provider.skillsHint} onClick={p.provider.onSkills} />
        <MenuRow Icon={MapPinned} label="Service area, radius and hours" hint={p.provider.areaHint} onClick={p.provider.onArea} />
        <MenuRow Icon={Eye} label="Preview my public profile" onClick={p.provider.onPreview} />
      </Section>
    )}

    {/* Security and log out */}
    <Section title="Account">
      <MenuRow Icon={KeyRound} label="Change password" hint="Signs you out on other devices" onClick={p.password.onOpen} />
    </Section>
    <ListSection>
      <ListRow title={<span className="block text-center">{p.loggingOut ? 'Logging out…' : 'Log out'}</span>} destructive onClick={p.onLogout} disabled={p.loggingOut} />
    </ListSection>

    {/* Sheets */}
    <FormSheet sheet={p.details} title="Name and mobile" submitLabel="Save">
      <Form.Item
        name="name"
        label="Full name"
        rules={[{ required: true, whitespace: true, message: 'Enter your name' }, { min: 2, max: 80, message: 'Use 2 to 80 characters' }]}
      >
        <Input autoComplete="name" maxLength={80} />
      </Form.Item>
      <Form.Item
        name="phone"
        label="Mobile number"
        normalize={(value: string) => value.replace(/\D/g, '').slice(-10)}
        rules={[{ required: true, message: 'Enter your mobile number' }, { pattern: /^[6-9]\d{9}$/, message: 'Enter a 10-digit mobile number' }]}
      >
        <Input prefix="+91" inputMode="numeric" autoComplete="tel-national" maxLength={10} />
      </Form.Item>
    </FormSheet>

    <FormSheet sheet={p.password} title="Change password" submitLabel="Change password">
      <Form.Item name="currentPassword" label="Current password" rules={[{ required: true, message: 'Enter your current password' }]}>
        <Input.Password autoComplete="current-password" />
      </Form.Item>
      <Form.Item
        name="newPassword"
        label="New password"
        rules={[{ required: true, message: 'Choose a new password' }, { min: 8, max: 128, message: 'Use 8 to 128 characters' }]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="confirmPassword"
        label="Confirm new password"
        dependencies={['newPassword']}
        rules={[
          { required: true, message: 'Type the new password again' },
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || value === getFieldValue('newPassword') ? Promise.resolve() : Promise.reject(new Error("Passwords don't match")),
          }),
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
    </FormSheet>

    {p.provider && (
      <FormSheet sheet={p.provider.bioSheet} title="About you" submitLabel="Save">
        <Form.Item name="bio" label="What customers should know" extra="Experience, specialities, how you work. No phone numbers.">
          <Input.TextArea autoSize={{ minRows: 4, maxRows: 8 }} maxLength={500} showCount placeholder="10 years fixing leaks and bathroom fittings in Mira Road…" />
        </Form.Item>
      </FormSheet>
    )}
  </div>
);

export default ProfileLayout;
