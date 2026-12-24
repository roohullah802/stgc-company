"use client"

import { login } from "@/app/dashboard/actions"
import { ActionForm, Field } from "@/components/dashboard/form"

export function PasswordLogin() {
  return (
    <ActionForm action={login} submit="Sign in">
      <Field name="password" rule={{ label: "Password", required: true }} type="password" autoFocus />
    </ActionForm>
  )
}
