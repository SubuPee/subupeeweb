import { z } from "zod";
import { careers, currencies, templates, wizard } from "@/data/siteData";

const ids = <T extends string>(list: { id: T }[]) => list.map((x) => x.id) as [T, ...T[]];
const optional = (max: number) => z.string().trim().max(max, "That is too long.").default("");

const contact = {
  name: z.string().trim().min(2, "Enter your name.").max(100, "That is too long."),
  email: z.email("Enter a valid email address.").max(200),
  company: optional(200),
  phone: z.string().trim().max(40).regex(/^[+()\d\s.-]*$/, "Use digits, spaces and + only.").default(""),
  notes: optional(4000),
  /** Hidden tick box that bots tick. Not a text box: browsers autofill those for real people. */
  trap: z.string().max(500).default(""),
  /** Currency the visitor was viewing prices in. Their emails and PDFs use it too. */
  currency: z.enum(currencies.map((c) => c.code)).default("USD"),
};

export const leadSchema = z.discriminatedUnion("leadType", [
  z.object({
    leadType: z.literal("project"), ...contact,
    path: z.enum(ids(wizard.paths)),
    modules: z.array(z.enum(ids(wizard.modules))).min(1, "Choose at least one module.").max(wizard.modules.length),
    template: z.enum(ids(templates)).optional(),
    reference: optional(200),
    timeline: z.enum(wizard.timelines as [string, ...string[]], "Choose a timeline."),
    budget: z.enum(Object.values(wizard.budgets).flat() as [string, ...string[]], "Choose a budget range."),
  }),
  z.object({ leadType: z.literal("booking"), ...contact, slot: z.string().trim().min(1, "Choose a time.").max(100), timezone: optional(80) }),
  z.object({ leadType: z.literal("access"), ...contact, topic: z.string().trim().min(1).max(200) }),
  z.object({ leadType: z.literal("blueprint_download"), ...contact }),
  z.object({
    leadType: z.literal("careers"), ...contact,
    role: z.enum(careers.roles as [string, ...string[]], "Choose what you do."),
    /** People type "mysite.com", so https:// is added for them. Only web links get through. */
    link: z.string().trim().max(300, "That is too long.").default("").transform((v) => (!v || /^https?:\/\//i.test(v) ? v : `https://${v}`))
      .refine((v) => !v || (URL.canParse(v) && !new URL(v).username && /^[^\s@]+\.[a-z]{2,}$/i.test(new URL(v).hostname)), "Enter a link, for example github.com/yourname."),
  }),
]);

export type Lead = z.output<typeof leadSchema>;
export type LeadInput = z.input<typeof leadSchema>;
