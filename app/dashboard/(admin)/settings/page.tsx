import { saveSettings } from "@/app/dashboard/actions"
import { ActionForm, Field, ImageField, Rows } from "@/components/dashboard/form"
import { factRules, settingsRules } from "@/lib/rules"
import { getContent } from "@/lib/content"

export default async function SettingsPage() {
  const { settings: s } = await getContent()
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">Contact & Homepage</h1>
      <ActionForm action={saveSettings} submit="Save changes">
        <h2 className="font-serif text-xl font-bold">Contact details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="phone" rule={settingsRules.phone} defaultValue={s.phone} />
          <Field name="phone2" rule={settingsRules.phone2} defaultValue={s.phone2} />
          <Field name="whatsapp" rule={settingsRules.whatsapp} defaultValue={s.whatsapp} hint="With country code, e.g. 971501234567" />
          <Field name="email" rule={settingsRules.email} defaultValue={s.email} />
          <Field name="address" rule={settingsRules.address} defaultValue={s.address} />
          <Field name="hours" rule={settingsRules.hours} defaultValue={s.hours} />
        </div>
        <h2 className="font-serif text-xl font-bold">Homepage top section</h2>
        <Field name="heroBadge" rule={settingsRules.heroBadge} defaultValue={s.heroBadge} />
        <Field name="heroTitle" rule={settingsRules.heroTitle} defaultValue={s.heroTitle} />
        <Field name="heroHighlight" rule={settingsRules.heroHighlight} defaultValue={s.heroHighlight} />
        <Field name="heroTitleEnd" rule={settingsRules.heroTitleEnd} defaultValue={s.heroTitleEnd} />
        <Field name="heroText" rule={settingsRules.heroText} defaultValue={s.heroText} area />
        <ImageField name="heroImage" rule={settingsRules.heroImage} defaultValue={s.heroImage} />
        <Rows label="Statistics" name="stats" initial={s.stats} rules={factRules} />
        <h2 className="font-serif text-xl font-bold">Social media links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["facebook", "twitter", "linkedin", "instagram"] as const).map((k) => (
            <Field key={k} name={k} rule={settingsRules[k]} defaultValue={s[k]} hint="Leave empty to hide" />
          ))}
        </div>
      </ActionForm>
    </>
  )
}
