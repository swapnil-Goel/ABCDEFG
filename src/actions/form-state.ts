/**
 * Shared shapes for `useActionState`.
 *
 * These live outside the "use server" files on purpose: a server-action module
 * may only export async functions, so constants and types have to sit here.
 */

export interface FormState {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  notice?: string;
}

export const initialFormState: FormState = { ok: false };

export interface AuthState {
  step: "email" | "code";
  email: string;
  error?: string;
  notice?: string;
}

export const initialAuthState: AuthState = { step: "email", email: "" };
