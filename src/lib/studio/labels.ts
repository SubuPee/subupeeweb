/** Names shown in the studio. Plain data, so the browser can use it too. */
export const FORMS = { project: "Project brief", booking: "Call request", access: "Question", blueprint_download: "Blueprint download", careers: "Careers" };
export const STATUSES = { new: "New", contacted: "Contacted", won: "Won", lost: "Lost" };
export type EnquiryStatus = keyof typeof STATUSES;

export const DOC_STATUSES = { draft: "Draft", sent: "Sent", accepted: "Accepted", declined: "Declined", paid: "Paid", cancelled: "Cancelled" };
export type DocStatus = keyof typeof DOC_STATUSES;
/** What a numbered document can move to. "Cancelled" is final: its number stays in the books. */
export const NEXT: Record<"quote" | "invoice", DocStatus[]> = { quote: ["sent", "accepted", "declined"], invoice: ["sent", "paid"] };

export const STEP_STATUSES = { waiting: "Not started", active: "In progress", review: "Ready for approval", done: "Done" };
export type StepStatus = keyof typeof STEP_STATUSES;
export const FIRST_STEPS = ["Kickoff", "Design", "Build", "Staging demo", "Handover"];

/** The site's 40/30/30 payment steps, for turning a quote into invoices. */
export const PARTS = { all: "The full amount", kickoff: "40% at kickoff", demo: "30% at the staging demo", handover: "The last 30% at handover" };
export type Part = keyof typeof PARTS;

/** The studio signs you out after this long without use. */
export const IDLE_MINUTES = 6;

/** The line on an enquiry that says which currency the visitor chose. A quote made from it starts in that currency. */
export const VIEWED = "Viewed prices in";
