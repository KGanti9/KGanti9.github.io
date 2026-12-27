import { person } from "./data/content";
/** Public by design: Web3Forms keys can only send mail to their owner's inbox. */
export const KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

export async function sendMail(fields: Record<string, string>) {
  const d = new FormData();
  Object.entries({ access_key: KEY ?? "", ...fields }).forEach(([k, v]) => d.append(k, v));
  try {
    const r = await fetch("https://api.web3forms.com/submit", { method: "POST", body: d, signal: AbortSignal.timeout(20000) });
    return r.ok && (await r.json()).success === true;
  } catch { return false; }
}
export const draftLink = (subject: string, body: string) => `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
