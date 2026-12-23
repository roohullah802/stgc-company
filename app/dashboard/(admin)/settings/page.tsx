import { saveSettings } from "@/app/dashboard/actions"
import { ActionForm, Field, ImageField, Rows } from "@/components/dashboard/form"
import { getContent } from "@/lib/content"

export default async function SettingsPage() {
  const { settings: s } = await getContent()
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">Contact & Homepage</h1>
      <ActionForm action={saveSettings} submit="Save changes">
        <h2 className="font-serif text-xl font-bold">Contact details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Main phone" name="phone" defaultValue={s.phone} />
          <Field label="Second phone" name="phone2" defaultValue={s.phone2} required={false} />
          <Field label="WhatsApp number" name="whatsapp" defaultValue={s.whatsapp} hint="With country code, e.g. 971501234567" />
          <Field label="Email" name="email" defaultValue={s.email} />
          <Field label="Address" name="address" defaultValue={s.address} />
          <Field label="Working hours" name="hours" defaultValue={s.hours} />
        </div>
        <h2 className="font-serif text-xl font-bold">Homepage top section</h2>
        <Field label="Small badge" name="heroBadge" defaultValue={s.heroBadge} />
        <Field label="Headline (first part)" name="heroTitle" defaultValue={s.heroTitle} />
        <Field label="Headline (highlighted part)" name="heroHighlight" defaultValue={s.heroHighlight} required={false} />
        <Field label="Headline (last part)" name="heroTitleEnd" defaultValue={s.heroTitleEnd} required={false} />
        <Field label="Intro text" name="heroText" defaultValue={s.heroText} area />
        <ImageField label="Background photo" name="heroImage" defaultValue={s.heroImage} />
        <Rows label="Statistics" name="stats" initial={s.stats} fields={[{ key: "value", label: "Number" }, { key: "label", label: "Label" }]} />
        <h2 className="font-serif text-xl font-bold">Social media links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["facebook", "twitter", "linkedin", "instagram"] as const).map((k) => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)} name={k} defaultValue={s[k]} required={false} hint="Leave empty to hide" />
          ))}
        </div>
      </ActionForm>
    </>
  )
}
