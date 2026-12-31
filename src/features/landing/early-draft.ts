import type { Draft, SeedName } from "./start-form";

export const FORM_ID = "start-form";

/**
 * Runs in the head. On a slow connection the form can be filled in before the app loads, and React starts it over:
 * this keeps what was written on <html> until the app picks it up.
 */
export const watchEarlyDraft = `document.addEventListener("input",({target:{form}})=>{
const data=document.documentElement.dataset;
if(form?.id===${JSON.stringify(FORM_ID)}&&data.draft!=="taken")data.draft=JSON.stringify([...new FormData(form)]);
},true)`;

/** What was written before the app loaded, once. */
export function takeEarlyDraft(): Draft | null {
  const { dataset } = document.documentElement;
  const saved = dataset.draft;
  dataset.draft = "taken";
  if (!saved || saved === "taken") return null;
  const entries = JSON.parse(saved) as [string, string][];
  return {
    name: entries.find(([key]) => key === "name")?.[1] ?? "",
    picked: entries.filter(([key]) => key === "seed").map(([, seed]) => seed as SeedName),
  };
}
