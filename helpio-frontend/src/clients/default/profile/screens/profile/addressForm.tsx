import { Button, Form, Input, Switch } from 'antd';
import { LocateFixed, Star } from 'lucide-react';
import { AddressLabel } from '@/common/CommonEnum';
import { ADDRESS_LABEL } from '@/common/CommonLabels';
import { AlertBanner, ChipSelect, FormSection, ListRow, Sheet } from '@/components/ui';
import type { AddressEditorProps } from '@/pages/profile/screens/profile/types/profile.dto';

const LABELS = Object.values(AddressLabel).map((value) => ({ value, label: ADDRESS_LABEL[value] }));

/** Sheet to add or edit a saved address, as an iOS grouped form. */
const AddressEditorLayout = (p: AddressEditorProps) => (
  <Sheet
    open={p.open}
    onClose={p.onClose}
    title={p.isNew ? 'New address' : 'Edit address'}
    leading={{ label: 'Cancel', onPress: p.onClose }}
    tall
    footer={
      <div className="flex flex-col gap-2">
        {p.error && <AlertBanner message={p.error} />}
        <Button type="primary" size="large" block loading={p.saving} onClick={() => p.form.submit()}>
          {p.isNew ? 'Save address' : 'Save changes'}
        </Button>
      </div>
    }
  >
    <Form form={p.form} layout="vertical" requiredMark={false} initialValues={p.initialValues} onFinish={p.onSubmit} className="flex flex-col gap-6">
      <FormSection>
        <Form.Item name="label" label="Save as">
          <ChipSelect options={LABELS} ariaLabel="Address label" />
        </Form.Item>
      </FormSection>

      <FormSection title="Address" footer="Flat, building and street are shared only with the pro you hire.">
        {p.location.coordinates ? (
          <ListRow
            Icon={LocateFixed}
            tint="emerald"
            title="Current location added"
            trailing={
              <button type="button" onClick={p.location.onClear} className="-my-2 py-2 text-subhead font-medium text-indigo-600 active:opacity-60">
                Remove
              </button>
            }
          />
        ) : (
          <ListRow
            Icon={LocateFixed}
            title={p.location.locating ? 'Finding you…' : 'Use my current location'}
            subtitle={p.location.error ?? 'More accurate distances for pros'}
            onClick={p.location.locating ? undefined : p.location.onLocate}
          />
        )}
        <div className="ios-split">
          <Form.Item
            name="pincode"
            label="Pincode"
            normalize={(value: string) => value.replace(/\D/g, '')}
            rules={[{ required: true, message: 'Enter the pincode' }, { pattern: /^[1-9]\d{5}$/, message: '6 digits' }]}
          >
            <Input variant="borderless" inputMode="numeric" maxLength={6} autoComplete="postal-code" placeholder="401107" />
          </Form.Item>
          <Form.Item
            name="areaName"
            label="Area / locality"
            rules={[{ required: true, whitespace: true, message: 'Enter the area' }, { min: 2, max: 80, message: '2 to 80 characters' }]}
          >
            <Input variant="borderless" maxLength={80} placeholder="Mira Road" />
          </Form.Item>
        </div>
        <Form.Item name="addressLine" label="Flat, building, street (optional)">
          <Input.TextArea variant="borderless" autoSize={{ minRows: 2, maxRows: 4 }} maxLength={300} autoComplete="street-address" />
        </Form.Item>
      </FormSection>

      <FormSection>
        <ListRow
          Icon={Star}
          tint="amber"
          title="Default address"
          subtitle="Used first when you post a job"
          trailing={
            <Form.Item name="isDefault" valuePropName="checked" noStyle>
              <Switch aria-label="Default address" />
            </Form.Item>
          }
        />
      </FormSection>
    </Form>
  </Sheet>
);

export default AddressEditorLayout;
