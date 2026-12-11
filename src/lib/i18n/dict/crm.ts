import type { Msg } from "@/lib/i18n/core";
import { pPipeline } from "./partners";
import { stageMsgs } from "./labels";
import { callSheet } from "./call";
import { entryPage } from "./entry";

/* B-Systems core surface dictionary (shell + admin home + CRM board + leads +
   lead detail + role-aware stage forms). EN strings are byte-identical to the
   pre-i18n literals — the e2e suite asserts on them. */

/* ---- app shell: nav + roles ---- */

export const nav = {
  home: { en: "Home", ar: "الرئيسية" },
  leads: { en: "Leads", ar: "العملاء المحتملون" },
  crm: { en: "CRM", ar: "إدارة العملاء" },
  wonLeads: { en: "Won Leads", ar: "الصفقات المكسوبة" },
  /* founder rename: the section carries partner AND agent cards. It is the
     PAGE'S OWN title, not a copy — nav and h1 can never disagree. */
  partnersAndAgents: pPipeline.title,
  /* the Partners & Agents app's own first menu item — its board. The app's
     NAME is in the header (pPipeline.title), so the item names the screen */
  partnersPipeline: { en: "Pipeline", ar: "المسار" },
  partners: { en: "Partners", ar: "الشركاء" },
  agents: { en: "Agents", ar: "الوكلاء" },
  registrations: { en: "Registrations", ar: "طلبات التسجيل" },
  statements: { en: "Statements", ar: "كشوف الحساب" },
  users: { en: "Users", ar: "المستخدمون" },
  /* ADR-051 — the data-entry role's single destination. The PAGE's own
     title, so the nav item and the h1 cannot disagree (as partnersAndAgents
     above). The role BADGE is a different surface and keeps its own wording. */
  dataEntry: entryPage.title,
  payments: { en: "Payments", ar: "المدفوعات" },
  profile: { en: "Profile", ar: "الملف الشخصي" },
  logOut: { en: "Log out", ar: "تسجيل الخروج" },
  bsystemsHome: { en: "B-Systems home", ar: "الصفحة الرئيسية لـ B-Systems" },
} satisfies Record<string, Msg>;

export const roles = {
  bsystems_admin: { en: "Admin", ar: "مدير" },
  bsystems_sales: { en: "Internal sales", ar: "مبيعات داخلية" },
  bsystems_agent: { en: "Agent", ar: "وكيل" },
  bsystems_partner: { en: "Partner", ar: "شريك" },
  bsystems_data_entry: { en: "Data entry", ar: "إدخال بيانات" },
} satisfies Record<string, Msg>;

/* ---- shared bits across the surface ---- */

export const common = {
  /* ADR-075 — the footnote on another company's lead, so "why can I not edit
     this" is answered on the page rather than guessed at.

     ADR-080 removed the read-only foreign-lead page with the company it was
     written for, and this key is KEPT, per the house convention that never
     deletes a key: its English names no company (`{company}` is interpolated),
     so it is still true copy the day another company's rows are shown here
     again, and an EN string in this repo is asserted on. */
  readOnlyForeignLead: {
    en: "This lead belongs to {company}. You can see it here; it is edited in {company}'s own system.",
    ar: "هذا العميل يخص {company}. يمكنك الاطلاع عليه هنا، ويتم تعديله في نظام {company} الخاص.",
  },
  name: { en: "Name", ar: "الاسم" },
  number: { en: "Number", ar: "الرقم" },
  email: { en: "Email", ar: "البريد الإلكتروني" },
  type: { en: "Type", ar: "النوع" },
  owner: { en: "Owner", ar: "المالك" },
  position: { en: "Position", ar: "المنصب" },
  company: { en: "Company", ar: "الشركة" },
  companyName: { en: "Company name", ar: "اسم الشركة" },
  industry: { en: "Industry", ar: "المجال" },
  requirements: { en: "Requirements", ar: "المتطلبات" },
  notes: { en: "Notes", ar: "ملاحظات" },
  stage: { en: "Stage", ar: "المرحلة" },
  created: { en: "Created", ar: "تاريخ الإنشاء" },
  cancel: { en: "Cancel", ar: "إلغاء" },
  save: { en: "Save", ar: "حفظ" },
  somethingWentWrong: { en: "Something went wrong", ar: "حدث خطأ ما" },
  noAnswer: { en: "No answer", ar: "لم يرد" },
  markNoAnswer: { en: "Didn't answer", ar: "لم يرد على الاتصال" },
  clearNoAnswer: { en: "Answered — clear flag", ar: "تم الرد — إزالة العلامة" },
  /* founder (ADR-064): "make the didn't answer button a counter so we can know
     how many times we tried". The badge stays the SAME two words for a single
     attempt — a bare "· 1" is noise, and the badge being there already says it
     happened once — and grows a count from the second try on, in the chip's own
     "label · n" shape. The full sentence rides the badge's title/aria-label, so
     the number can never be read as anything but attempts. The Arabic phrasing
     is count-agnostic on purpose: "عدد المحاولات: 11" is grammatical where
     "11 مرات" is not. The "label · n" join is the Today chip's, verbatim. */
  noAnswerTriedOnce: { en: "Tried once", ar: "محاولة واحدة" },
  noAnswerTriedTimes: { en: "Tried {n} times", ar: "عدد المحاولات: {n}" },
  nextAction: { en: "Next action", ar: "الإجراء التالي" },
  confirmWin: { en: "Confirm win", ar: "تأكيد المكسب" },
  ownerFilter: { en: "Owner filter", ar: "تصفية حسب المالك" },
  /* the board card's drag grip (founder, on his phone): a finger on the CARD
     scrolls, a finger on the GRIP drags */
  dragHandle: { en: "Drag to move this card", ar: "اسحب لنقل هذه البطاقة" },
} satisfies Record<string, Msg>;

/* Owner-bucket filter chips (EN mirrors OWNER_TYPE_LABELS + "Any"). */
export const ownerFilters = {
  any: { en: "Any", ar: "الكل" },
  internal: { en: "Internal", ar: "داخلي" },
  agent: { en: "Agents", ar: "وكلاء" },
  partner: { en: "Partners", ar: "شركاء" },
  admin: { en: "Admins", ar: "مديرون" },
  /* ADR-051 — the queue a data-entry user fills: internal bucket, no rep,
     no owner. This is A-6's unassigned state, now findable. */
  unassigned: { en: "Unassigned", ar: "غير مُسند" },
} satisfies Record<string, Msg>;

/* Founder (ADR-043) — archive: soft-hide with a way back. */
export const archiveMsgs = {
  archive: { en: "Archive", ar: "أرشفة" },
  unarchive: { en: "Unarchive", ar: "إلغاء الأرشفة" },
  archived: { en: "Archived", ar: "مؤرشف" },
  active: { en: "Active", ar: "نشط" },
  confirmArchive: {
    en: "Archive this lead? It leaves the board and lists — restore it any time from the Archive.",
    ar: "أرشفة هذا العميل المحتمل؟ سيغادر اللوحة والقوائم — يمكن استعادته في أي وقت من الأرشيف.",
  },
  archiveFailed: { en: "Could not archive the lead", ar: "تعذّرت أرشفة العميل المحتمل" },
  archivedNote: {
    en: "This lead is archived — unarchive it to make changes.",
    ar: "هذا العميل المحتمل مؤرشف — ألغِ الأرشفة لإجراء تغييرات.",
  },
  /* ADR-112 — the one-click Archive on a board card (no confirm: the Undo
     button takes it back, and the Archive page lists it) */
  archiveCardAria: { en: "Archive {name}", ar: "أرشفة {name}" },
} satisfies Record<string, Msg>;

/* ADR-113 — a lead in the other company: move it there, or open it there too */
export const leadCompany = {
  label: { en: "Company", ar: "الشركة" },
  moveTo: { en: "Move to {company}", ar: "نقل إلى {company}" },
  copyTo: { en: "Also open in {company}", ar: "فتحه في {company} أيضًا" },
  confirmMove: {
    en: "Move this lead to {company}? Its history, follow-ups and meetings go with it. Its owner stays if they work in {company}; otherwise it waits there unassigned.",
    ar: "نقل هذا العميل المحتمل إلى {company}؟ ينتقل معه سجله ومتابعاته واجتماعاته. يبقى مالكه إن كان يعمل في {company}، وإلا ينتظر هناك بلا مالك.",
  },
  confirmCopy: {
    en: "Open this lead in {company} too? {company} gets its own lead with the same details, starting at New — this one stays here as it is.",
    ar: "فتح هذا العميل المحتمل في {company} أيضًا؟ يحصل {company} على عميل محتمل خاص به بنفس البيانات يبدأ من مرحلة جديد — ويبقى هذا هنا كما هو.",
  },
  confirm: { en: "Confirm", ar: "تأكيد" },
  alsoIn: { en: "Also in {company}:", ar: "موجود أيضًا في {company}:" },
  failed: { en: "Could not complete that — try again", ar: "تعذّر إتمام ذلك — حاول مرة أخرى" },
  /* why Move is not offered (lead-company.ts moveRefusal) */
  noMoveWon: {
    en: "A won lead stays in the company that won it — Also open starts a deal in {company}.",
    ar: "يبقى العميل المكسوب في الشركة التي كسبته — «فتحه في {company} أيضًا» يبدأ صفقة هناك.",
  },
  noMoveExternal: {
    en: "An agent's or a partner's lead stays theirs — Also open lets {company} work it too.",
    ar: "يبقى عميل الوكيل أو الشريك له — «فتحه في {company} أيضًا» يتيح لـ{company} العمل عليه كذلك.",
  },
  noMoveArchived: { en: "Unarchive this lead to move it.", ar: "ألغِ أرشفة هذا العميل المحتمل لنقله." },
} satisfies Record<string, Msg>;

/* ADR-112 — the Archive, a page of its own in each CRM's menu */
export const archivePage = {
  navItem: { en: "Archive", ar: "الأرشيف" },
  title: { en: "Archive", ar: "الأرشيف" },
  eyebrow: { en: "ARCHIVE", ar: "الأرشيف" },
  sub: {
    en: "Archived leads are off the board, the lists, the dashboard and the To-Do. Unarchive one to bring it back exactly as it was.",
    ar: "العملاء المحتملون المؤرشفون خارج اللوحة والقوائم ولوحة المتابعة وقائمة المهام. ألغِ أرشفة أحدهم لإعادته كما كان تمامًا.",
  },
  empty: { en: "Nothing is archived.", ar: "لا يوجد شيء مؤرشف." },
  noMatches: { en: "No archived lead matches that search.", ar: "لا يوجد عميل محتمل مؤرشف يطابق هذا البحث." },
  archivedOn: { en: "Archived", ar: "تاريخ الأرشفة" },
  count: { en: "Archived leads: {n}", ar: "العملاء المحتملون المؤرشفون: {n}" },
  showingFirst: {
    en: "Showing the newest {shown} of {total} — search to narrow it.",
    ar: "يُعرض أحدث {shown} من {total} — ابحث لتضييق النتائج.",
  },
} satisfies Record<string, Msg>;

/* Founder — leads list filters + ordering ("filter of the stage and the type
   and the owner", "last edited, last added, closer-to-the-finish first").
   V2 of the round: the controls live in a sidebar and lead with one universal
   search box (name / company / number). */
export const leadsFilters = {
  filters: { en: "Filters", ar: "التصفية" },
  apply: { en: "Apply", ar: "تطبيق" },
  sort: { en: "Sort", ar: "الترتيب" },
  sortAdded: { en: "Newest added", ar: "الأحدث إضافة" },
  sortUpdated: { en: "Recently updated", ar: "الأحدث تعديلاً" },
  sortPriority: { en: "Pipeline priority", ar: "أولوية خط المبيعات" },
  search: { en: "Search", ar: "بحث" },
  searchPlaceholder: {
    en: "Name, company or number",
    ar: "الاسم أو الشركة أو الرقم",
  },
  view: { en: "View", ar: "العرض" },
  clear: { en: "Clear filters", ar: "مسح التصفية" },
  activeCount: { en: "active filters", ar: "تصفية نشطة" },

  /* ADR-085 — the arrival notice after a cross-company search hop. Founder:
     "if I searched for something and it's not in bsystesm's crm but it's in
     byteforce's it will automatically switch to byteforce crm and it will show
     me the lead."

     The screen MUST say it moved. A silent switch is the one thing this feature
     could get wrong that would matter: the company switch, the board's columns
     and every card would change under him, and without a sentence he would read
     that as the app losing his place. It names BOTH companies — the one that had
     nothing and the one he is now in — because "we switched" without saying from
     where is barely better than silence. */
  switchedNotice: {
    en: "Nothing in {from} matched “{q}”, so you are now in {to}, where it does.",
    ar: "لا توجد نتائج في {from} لـ «{q}»، لذا تم الانتقال إلى {to} حيث توجد النتيجة.",
  },
  /* the way back, because an automatic move must be undoable in one click */
  switchedBack: { en: "Back to {from}", ar: "الرجوع إلى {from}" },
} satisfies Record<string, Msg>;


/* ---- admin Home dashboard ---- */

export const home = {
  eyebrow: { en: "B-SYSTEMS · HOME", ar: "B-SYSTEMS · الرئيسية" },
  title: { en: "Home", ar: "الرئيسية" },
  totalLeads: { en: "Total leads", ar: "إجمالي العملاء المحتملين" },
  pipelineValue: { en: "Pipeline value", ar: "قيمة الصفقات الجارية" },
  activeStagesOnly: { en: "Active stages only", ar: "المراحل النشطة فقط" },
  wonValue: { en: "Won value", ar: "قيمة الصفقات المكسوبة" },
  toBeCollected: { en: "To be collected", ar: "قيد التحصيل" },
  acrossAllClients: { en: "Across all clients", ar: "عبر جميع العملاء" },
  /* ADR-089 — B-Systems has no Clients screen (V2 dropped it); its figure is
     the value of the milestones won deals have not yet completed. */
  openMilestones: { en: "Open milestones on won deals", ar: "المراحل غير المكتملة في الصفقات المكسوبة" },
  leadsPerStage: { en: "Leads per stage", ar: "العملاء المحتملون حسب المرحلة" },
  newNotActioned: { en: "New / not actioned", ar: "جديد / بدون إجراء" },
  agents: { en: "Agents", ar: "الوكلاء" },
  partners: { en: "Partners", ar: "الشركاء" },
  externalPipeline: { en: "Agent & partner pipeline", ar: "صفقات الوكلاء والشركاء" },
} satisfies Record<string, Msg>;

/* ---- CRM board page ---- */

export const crmPage = {
  eyebrow: { en: "B-SYSTEMS · CRM", ar: "B-SYSTEMS · إدارة العملاء" },
  title: { en: "CRM", ar: "إدارة العملاء" },
  /* founder (filters round 3): the board gets the Leads page's search/filters */
  noMatches: {
    en: "No cards match these filters.",
    ar: "لا توجد بطاقات مطابقة لهذه التصفية.",
  },
  nextPrefix: { en: "Next: ", ar: "التالي: " },
  noFollowUp: { en: "No follow-up set", ar: "لا توجد متابعة محددة" },
  meetingPrefix: { en: "Meeting: ", ar: "الاجتماع: " },
  meetingNotArranged: { en: "Meeting not arranged", ar: "لم يتم ترتيب الاجتماع" },
  estPrefix: { en: "Est: ", ar: "تقديري: " },
  noValue: { en: "No value set", ar: "لم تُحدد قيمة" },
  /* founder: the negotiation card's key datum — the promised response date */
  responsePrefix: { en: "Response: ", ar: "الرد: " },
  noResponseDate: { en: "No response date set", ar: "لم يُحدد موعد الرد" },
} satisfies Record<string, Msg>;

/* ---- Leads (admin list) page ---- */

export const leadsPage = {
  eyebrow: { en: "B-SYSTEMS · LEADS", ar: "B-SYSTEMS · العملاء المحتملون" },
  title: { en: "Leads", ar: "العملاء المحتملون" },
  empty: { en: "No leads in this bucket yet.", ar: "لا يوجد عملاء محتملون في هذه الفئة بعد." },
  noMatches: {
    en: "No leads match these filters.",
    ar: "لا يوجد عملاء محتملون مطابقون لهذه التصفية.",
  },
} satisfies Record<string, Msg>;

/* ---- lead detail page (labels keep the trailing colon) ---- */

export const leadDetail = {
  backToBoard: { en: "Back to the CRM board", ar: "الرجوع إلى لوحة إدارة العملاء" },
  fieldName: { en: "Name:", ar: "الاسم:" },
  fieldNumber: { en: "Number:", ar: "الرقم:" },
  fieldEmail: { en: "Email:", ar: "البريد الإلكتروني:" },
  fieldType: { en: "Type:", ar: "النوع:" },
  fieldOwner: { en: "Owner:", ar: "المالك:" },
  fieldPosition: { en: "Position:", ar: "المنصب:" },
  fieldCompany: { en: "Company:", ar: "الشركة:" },
  fieldIndustry: { en: "Industry:", ar: "المجال:" },
  fieldDateCreated: { en: "Date created:", ar: "تاريخ الإنشاء:" },
  fieldRequirements: { en: "Requirements:", ar: "المتطلبات:" },
  fieldNotes: { en: "Notes:", ar: "ملاحظات:" },
  wonDeal: { en: "Won deal", ar: "الصفقة المكسوبة" },
  milestonesCompleted: { en: "milestones completed", ar: "مراحل مكتملة" },
  openInWonLeads: { en: "open in Won Leads", ar: "فتح في الصفقات المكسوبة" },
  negotiationNotes: { en: "Negotiation notes", ar: "ملاحظات التفاوض" },
  stageRecords: { en: "Stage records", ar: "سجلات المراحل" },
  history: { en: "History", ar: "السجل" },
} satisfies Record<string, Msg>;

/* ---- add / edit / copy / delete lead actions ---- */

export const leadForm = {
  addLead: { en: "Add lead", ar: "إضافة عميل محتمل" },
  newLead: { en: "New lead", ar: "عميل محتمل جديد" },
  saveLead: { en: "Save lead", ar: "حفظ العميل المحتمل" },
  editLead: { en: "Edit lead", ar: "تعديل العميل المحتمل" },
  deleteLead: { en: "Delete lead", ar: "حذف العميل المحتمل" },
  deleteFailed: { en: "Delete failed", ar: "فشل الحذف" },
  confirmDelete: { en: "Yes, delete permanently", ar: "نعم، احذف نهائيًا" },
  keepIt: { en: "Keep it", ar: "الإبقاء عليه" },
  copyData: { en: "Copy data", ar: "نسخ البيانات" },
  copied: { en: "Copied!", ar: "تم النسخ!" },
} satisfies Record<string, Msg>;

/* ---- founder: assign a lead to an agent / partner (admin only) ---- */

export const assignLead = {
  assign: { en: "Assign owner", ar: "إسناد المالك" },
  eyebrow: { en: "LEAD · OWNER", ar: "العميل المحتمل · المالك" },
  owner: { en: "Responsible for this lead", ar: "المسؤول عن هذا العميل المحتمل" },
  choose: { en: "Choose an agent, partner or colleague…", ar: "اختر وكيلًا أو شريكًا أو زميلًا…" },
  confirm: { en: "Assign", ar: "إسناد" },
  noOwners: {
    en: "No active agent, partner or internal sales account yet.",
    ar: "لا يوجد حساب وكيل أو شريك أو مبيعات داخلية نشط بعد.",
  },
  note: {
    en: "The lead moves to their board and counts as theirs. The referring partner does not change.",
    ar: "ينتقل العميل المحتمل إلى لوحته ويُحتسب له. لا يتغيّر الشريك المُحيل.",
  },
} satisfies Record<string, Msg>;

/* ---- BsEventPanel (lead-detail action panel) ---- */

export const eventPanel = {
  /* "This lead is {stage} — no further actions." */
  terminalNote: {
    en: "This lead is {stage} — no further actions.",
    ar: "هذا العميل المحتمل في مرحلة {stage} — لا إجراءات أخرى.",
  },
  requestReceived: {
    en: "Your request was received — we'll confirm on WhatsApp.",
    ar: "تم استلام طلبك — سنؤكد لك عبر واتساب.",
  },
  proposalReady: {
    en: "Proposal ready — mark it as sent?",
    ar: "العرض جاهز — هل تريد تحديده كمُرسَل؟",
  },
  sentBackToFollowUp: { en: "Sent — back to Following Up", ar: "تم الإرسال — العودة إلى المتابعة" },
  followUpAfterProposal: { en: "Following up after proposal", ar: "المتابعة بعد إرسال العرض" },
  sentMoveToFollowUp: { en: "Sent — move to Following Up", ar: "تم الإرسال — الانتقال إلى المتابعة" },
  chooseNextAction: { en: "Choose a next action…", ar: "اختر الإجراء التالي…" },
  saveAndMove: { en: "Save & move", ar: "حفظ ونقل" },
  /* founder: same-stage records — nothing moves, so "Save & move" would lie */
  saveRecord: { en: "Save record", ar: "حفظ السجل" },
} satisfies Record<string, Msg>;

/* ---- role-aware stage forms (roleForms.tsx) ---- */

export const stageForm = {
  followUpDate: { en: "Follow-up date", ar: "تاريخ المتابعة" },
  /* Orphaned by ADR-061 (follow-ups went date-only), RE-REFERENCED by ADR-063:
     this is the label of the optional time box, rendered through
     `optionalLabel()`. Kept alive by the house convention that never deletes a
     key — EN byte-identical across both moves. */
  followUpTime: { en: "Follow-up time", ar: "وقت المتابعة" },
  method: { en: "Method", ar: "الوسيلة" },
  methodCall: { en: "Call", ar: "مكالمة" },
  methodMessage: { en: "Message", ar: "رسالة" },
  methodVisit: { en: "Visit", ar: "زيارة" },
  /* ADR-082 — THE FOUNDER RENAMED THIS FIELD: "when I move a lead to the
     follow up it should be following up about instead of with". A DELIBERATE
     change to a shipped English string, so the byte-identical i18n rule yields
     to his instruction (the e2e that reads these strings was updated with it,
     never weakened) — recorded as the fourth such exception, after ADR-051's
     "Deal → Lead", ADR-068's twelve-hour clock and ADR-072's column name.
     The ARABIC moved with the meaning: مع ("with") → بخصوص ("about"), because a
     label that still says "with" in one language is the drift this rule exists
     to stop. The KEY keeps its name: it tracks `FollowUp.followingUpWith`, the
     database column, which deliberately did NOT get renamed — renaming a column
     for a label change is churn, and a migration that rewrites history for a
     caption is the kind nobody can undo. */
  followingUpWith: { en: "Following up about", ar: "المتابعة بخصوص" },
  /* ADR-082 — "with" takes a PERSON, "about" takes a TOPIC, so the placeholder
     had to move with the label: a field captioned "about" over a "Contact
     person" hint is worse than either alone. Examples rather than a restatement
     of the label — that is what a placeholder is for. */
  followUpTopic: { en: "The proposal, the price, a question…", ar: "العرض، السعر، سؤال…" },
  /* ADR-082 — ORPHANED: this was the placeholder of the field when it asked
     "Following up WITH" (a contact person). Kept per the house rule that never
     deletes a key; if a person field ever comes back this is its hint. */
  contactPerson: { en: "Contact person", ar: "جهة الاتصال" },
  agreedQuestion: {
    en: "Did you agree with the client on a time?",
    ar: "هل اتفقت مع العميل على موعد؟",
  },
  arranged: { en: "Arranged?", ar: "تم الترتيب؟" },
  date: { en: "Date", ar: "التاريخ" },
  dateThatSuits: { en: "Date that suits you", ar: "التاريخ المناسب لك" },
  time: { en: "Time", ar: "الوقت" },
  timeThatSuits: { en: "Time that suits you", ar: "الوقت المناسب لك" },
  mode: { en: "Mode", ar: "طريقة الاجتماع" },
  online: { en: "Online", ar: "عن بُعد" },
  offline: { en: "Offline", ar: "حضوري" },
  needsTechnical: {
    en: "Do you need a technical colleague with you?",
    ar: "هل تحتاج زميلًا تقنيًا معك؟",
  },
  withLabel: { en: "With", ar: "بحضور" },
  attendees: { en: "Attendees", ar: "الحاضرون" },
  technicalSupport: { en: "Technical support", ar: "الدعم التقني" },
  service: { en: "Service", ar: "الخدمة" },
  estimatedValue: { en: "Estimated value (EGP)", ar: "القيمة التقديرية (EGP)" },
  negotiationNote: { en: "Negotiation note", ar: "ملاحظة التفاوض" },
  negotiationPlaceholder: { en: "What is being negotiated?", ar: "ما الذي يجري التفاوض عليه؟" },
  lostReason: { en: "Reason (required)", ar: "السبب (مطلوب)" },
  totalCommission: { en: "Total commission (%)", ar: "إجمالي العمولة (%)" },
  contractDate: { en: "Contract date", ar: "تاريخ التعاقد" },
  milestoneCount: { en: "Number of milestones", ar: "عدد المراحل" },
  /* "Milestone {n}" — also the milestone name placeholder */
  milestoneN: { en: "Milestone {n}", ar: "المرحلة {n}" },
  valueEgp: { en: "Value (EGP)", ar: "القيمة (EGP)" },
  closerCommission: { en: "Closer's commission (EGP)", ar: "عمولة مسؤول الإغلاق (EGP)" },
  expectedStart: { en: "Expected start", ar: "البداية المتوقعة" },
  expectedEnd: { en: "Expected end", ar: "النهاية المتوقعة" },
  /* "Milestone values: {a} of {b}" */
  milestoneValuesLine: { en: "Milestone values: {a} of {b}", ar: "قيم المراحل: {a} من {b}" },
  mustMatchEstimated: {
    en: " — must match the estimated value",
    ar: " — يجب أن تساوي القيمة التقديرية",
  },
  /* "Commissions: {a} of expected {b}" */
  commissionsLine: { en: "Commissions: {a} of expected {b}", ar: "العمولات: {a} من المتوقع {b}" },
  mustMatchCommission: {
    en: " — must match the total commission %",
    ar: " — يجب أن تساوي نسبة العمولة الإجمالية",
  },
  backToNew: { en: "The lead returns to the New column.", ar: "يعود العميل المحتمل إلى عمود «جديد»." },
  /* ADR-082 — the founder withdrew ADR-072's popup ("don't ask for anything
     just drop it there"), so the lead page's Postpone action has no fields. A
     form with a title and a lone button looks broken; this says why there is
     nothing to fill in, exactly as `backToNew` does for the intake move. */
  postponeAsksNothing: {
    en: "Parking the lead asks for nothing — it can come back out at any time.",
    ar: "تأجيل العميل لا يطلب أي بيانات — ويمكن إعادته في أي وقت.",
  },
} satisfies Record<string, Msg>;

/* ---- BsBoard (kanban) ---- */

export const board = {
  adminOnlyColumn: { en: "Admin-only column", ar: "عمود خاص بالمدير فقط" },
  /* ADR-082 - the "Fallen behind" column is CLOSED to drops, and says so the
     way the Won column already does (`col-locked-note` + the blocked
     drag-over). Nothing can be dropped in because it is a DATE CONDITION, not
     a destination: a lead leaves it by being given a new follow-up date, and
     then it moves itself. */
  dateOnlyColumn: { en: "Not a drop target", ar: "لا يقبل الإسقاط" },
  cannotDropFallenBehind: {
    en: "Fallen behind is decided by the follow-up date — give the lead a new date instead.",
    ar: "يتحدد عمود «متأخرة» بتاريخ المتابعة — امنح العميل تاريخًا جديدًا بدلًا من ذلك.",
  },
  /* ADR-082 (review) — a drop whose follow-up date has already passed lands in
     Fallen behind, two columns from where he let go of it, in a column that
     itself says "Not a drop target". The placement is right; saying nothing was
     not. The toast names the lead, where it went, why, and the way back out. */
  landedFallenBehind: {
    en: "{name} went to Fallen behind — that follow-up date has already passed. Give it a date from today onwards and it moves back by itself.",
    ar: "انتقل {name} إلى «متأخرة» — فتاريخ المتابعة هذا قد مضى. امنحه تاريخًا من اليوم أو بعده وسيعود من تلقاء نفسه.",
  },
  /* the empty state of a column that is, happily, empty */
  nothingFallenBehind: { en: "Nothing has fallen behind", ar: "لا يوجد شيء متأخر" },
  blocked: { en: "Blocked", ar: "محظور" },
  emptyColumn: { en: "Nothing here yet", ar: "لا يوجد شيء هنا بعد" },
  terminalMove: {
    en: "Won and Lost leads can no longer be moved.",
    ar: "لم يعد من الممكن نقل الصفقات المكسوبة أو الخاسرة.",
  },
  adminOnlyWin: { en: "Only an admin can confirm a win.", ar: "المدير فقط هو من يمكنه تأكيد المكسب." },
  close: { en: "Close", ar: "إغلاق" },
  completeToConfirm: {
    en: "Complete this stage's details to confirm the move — cancel reverts it.",
    ar: "أكمل تفاصيل هذه المرحلة لتأكيد النقل — الإلغاء يتراجع عنه.",
  },
  /* "Cancelling reverts the card to {stage}." */
  cancelReverts: {
    en: "Cancelling reverts the card to {stage}.",
    ar: "الإلغاء يعيد البطاقة إلى {stage}.",
  },
  confirmMove: { en: "Confirm move", ar: "تأكيد النقل" },
  /* founder (ADR-061): "make a little filter in top of the follow up column
     called today" — the chip's label; the count rides beside it. ADR-064 puts
     the same chip on Meeting Setting, so the label is shared, not duplicated. */
  todayFilter: { en: "Today", ar: "اليوم" },
  /* review: a pressed chip with zero matches must not claim the column is
     empty — cards may merely be hidden by the filter. One line per column: on
     Meeting Setting "no follow-ups" would name the wrong record entirely. */
  noTodayFollowUps: { en: "No follow-ups due today", ar: "لا توجد متابعات مستحقة اليوم" },
  noTodayMeetings: { en: "No meetings today", ar: "لا توجد اجتماعات اليوم" },
} satisfies Record<string, Msg>;

/* ADR-078 — editing a proposal in place, admin only. */
export const proposalEdit = {
  edit: { en: "Edit", ar: "تعديل" },
  fieldService: { en: "Service", ar: "الخدمة" },
  fieldValue: { en: "Estimated value", ar: "القيمة التقديرية" },
} as const;

/* ---- the LEADS EXPORT (ADR-083) ------------------------------------------

   Founder: "add a button to export all leads in an excel sheet / a button for
   bsystems and a button for byteforce", on the Leads page, and the sheet holds
   "every lead, ever — live pipeline, won, lost AND archived — with a column
   saying which".

   The headers follow the VIEWER's language, so they live here like every other
   string in the product rather than as literals in the writer. Nine of them
   REFERENCE the keys the lead detail and the leads table already use (the
   `optionalSuffix` convention in dict/labels.ts): the English stays
   byte-identical to what is on screen, the Arabic is the translation that was
   already reviewed, and a column header can never drift from the field it
   names.

   It sits LAST in this module on purpose: it reads `stageForm`, `stageMsgs` and
   `archiveMsgs`, and a `const` that references one declared below it would
   throw at import time rather than fail to compile. */

export const leadsExport = {
  /* each button NAMES its company — he asked for two, one per company, and a
     sheet of the wrong company's customers is the one mistake that matters */
  button: { en: "Export leads — {company}", ar: "تصدير العملاء المحتملين — {company}" },
  hint: {
    en: "Every lead, ever — live, won, lost and archived.",
    ar: "كل العملاء المحتملين منذ البداية — الجاري والمكسب والخاسر والمؤرشف.",
  },
  /* the workbook's own tab. nav.leads is "Leads" — the same word as the page
     the button sits on, which is what a person expects the tab to say. */
  sheet: nav.leads,

  /* ---- column headers, in order ---- */
  hName: common.name,
  hCompany: common.company,
  /* "Number" is this product's own word for the phone (the lead detail says
     "Number:", the leads table's column says it, the search box offers it) */
  hNumber: common.number,
  hEmail: common.email,
  hPosition: common.position,
  hIndustry: common.industry,
  hType: common.type,
  hStage: common.stage,
  hStatus: { en: "Status", ar: "الحالة" },
  hOwnerBucket: { en: "Owner bucket", ar: "فئة المالك" },
  hOwner: common.owner,
  hSalesRep: { en: "Sales rep", ar: "مسؤول المبيعات" },
  /* the product's own Arabic for a referral is "ترشيح" (dailyReport.addedFromPartner),
     so the partner who sent the lead is "الشريك المُرشِّح" and not a second word for
     the same act */
  hPartner: { en: "Introduced by partner", ar: "الشريك المُرشِّح" },
  hCreated: common.created,
  hLastActivity: { en: "Last activity", ar: "آخر نشاط" },
  hFollowUp: { en: "Latest follow-up", ar: "آخر متابعة" },
  hMeeting: { en: "Latest meeting", ar: "آخر اجتماع" },
  /* same words as the proposal form's own field, so the column and the screen
     that fills it agree */
  hValue: stageForm.estimatedValue,
  hLostReason: { en: "Lost reason", ar: "سبب الخسارة" },
  /* ADR-064's tally — "(times)" because the cell is a COUNT, not a flag */
  hNoAnswer: { en: "Didn't answer (times)", ar: "عدد مرات عدم الرد" },
  /* the call sheet's own chip already says exactly this, and call.ts states the
     rule the first draft of this key broke: the WORDMARK stays "WhatsApp" in both
     languages, never transliterated. Referenced rather than retyped, so one
     English string cannot grow two Arabic ones. */
  hWhatsapp: callSheet.whatsappSentJustNow,

  /* ---- the STATUS column's four values ---- */
  /* won/lost REFERENCE the stage labels, so Status and Stage never disagree
     about a word; archived references the archive view's own label. */
  statusLive: { en: "Live", ar: "جارٍ" },
  statusWon: stageMsgs.won,
  statusLost: stageMsgs.lost,
  statusArchived: archiveMsgs.archived,

  yes: { en: "Yes", ar: "نعم" },
  no: { en: "No", ar: "لا" },
} satisfies Record<string, Msg>;

/* ADR-109 — founder (2026-11-17): "a button on top of the CRMs, both CRMs …
   just visible for the admin … either mine or either this person or this
   person". The company admin's switch over whose leads the board shows. Both
   boards read it from here, so the two companies use the same words. */
export const boardPerson = {
  label: { en: "Showing", ar: "عرض" },
  everyone: { en: "Everyone", ar: "الجميع" },
  mine: { en: "Mine", ar: "الخاصة بي" },
  unassigned: ownerFilters.unassigned,
  /* the optgroup over the people */
  team: { en: "Team", ar: "الفريق" },
  /* "Ahmed (12)" — the count is how many leads the person has on this board */
  withCount: { en: "{name} ({count})", ar: "{name} ({count})" },
  /* an account that was removed but still holds leads here — the Users app's
     own word for it */
  removed: { en: "removed", ar: "مُزال" },
  /* the board's empty search, when the switch is what hid the match */
  noMatchesMine: {
    en: "None of your leads match these filters.",
    ar: "لا يطابق أيٌّ من العملاء المحتملين الخاصين بك هذه الفلاتر.",
  },
  noMatchesUnassigned: {
    en: "No unassigned leads match these filters.",
    ar: "لا يطابق أيٌّ من العملاء المحتملين غير المُسندين هذه الفلاتر.",
  },
  noMatchesPerson: {
    en: "None of {name}'s leads match these filters.",
    ar: "لا يطابق أيٌّ من العملاء المحتملين لدى {name} هذه الفلاتر.",
  },
  /* the one-press way out of that empty search */
  showEveryone: { en: "Show everyone's leads", ar: "اعرض العملاء المحتملين للجميع" },
} satisfies Record<string, Msg>;
