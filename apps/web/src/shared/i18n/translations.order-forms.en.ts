import type { TranslationKey } from "./translations.keys";

export const enOrderForms = {
  landingOrderForms: "Forms", ofCreate: "Create new", ofCreateTitle: "New form", ofName: "Name", ofDescription: "Description",
  ofFields: "Fields", ofFieldCount: "{n} fields", ofCreatedAt: "Created", ofDefault: "Default", ofDuplicate: "Duplicate", ofMakeDefault: "Make default",
  ofEmptyTitle: "No forms yet", ofEmptyDesc: "Create your first one to receive orders with custom data.",
  ofDeleteConfirm: "Delete this form and all its fields?", ofErr: "Could not complete the action", ofErrName: "Name must be at least 3 characters", ofErrLabel: "Every field needs a Spanish label",
  ofUnsaved: "Unsaved", ofBasic: "Basic", ofAdvanced: "Advanced", ofSoon: "Soon", ofUntitled: "Untitled form", ofDropHint: "Add fields from the palette on the left.",
  ofCondBadge: "Conditional", ofSelectField: "Select a field in the preview to edit its properties.", ofFieldSettings: "Field properties", ofDeleteField: "Delete field",
  ofLabelEs: "Label (ES)", ofLabelEn: "Label (EN)", ofPlaceholderEs: "Placeholder (ES)", ofPlaceholderEn: "Placeholder (EN)", ofGroup: "Group", ofRequired: "Required",
  ofOptions: "Options", ofAddOption: "Add option", ofOptPrice: "Price", ofOptUnitPrice: "Price/unit",
  ofAddonUnitPrice: "Price per additional unit", ofAddonUnitPriceHelp: "Applied per extra unit the customer adds, regardless of frequency.", ofMin: "Min", ofMax: "Max", ofRows: "Rows", ofStep: "Step", ofPattern: "Pattern (regex)", ofDefaultChecked: "Checked by default",
  ofCondToggle: "Show only if another field has a value", ofCondValue: "Value",
  ofKindText: "Short text", ofKindEmail: "Email", ofKindTel: "Phone", ofKindTextarea: "Long text", ofKindNumber: "Number", ofKindSelect: "Dropdown", ofKindRadio: "Radio", ofKindCheckbox: "Checkbox",
  ofKindDate: "Date", ofKindAddress: "Full address", ofKindMatrix: "Price matrix", ofKindAddons: "Add-ons", ofKindRepeatable: "Repeatable group", ofKindFile: "File upload", ofKindDisclaimer: "Notice / Disclaimer",
  ofItemFormLabel: "Order form", ofItemFormDefault: "— Use default form —",
  ofItemFormHint: "The form the customer sees when ordering this item. Default = the tenant's form marked as default.",
  ofDepsTitle: "You can't delete this form", ofDepsBody: "{n} catalog items are using it. Reassign them before deleting.", ofClose: "Close",
  tcButton: "T&C", tcTitle: "Form terms & conditions",
  tcHint: "These are the T&C the customer accepts when buying this item. Tailor them to the real scope of the product, service or package. This is not legal advice.",
  tcEs: "Terms (ES)", tcEn: "Terms (EN)",
  tcBoldHint: "Use **text** for bold. The customer reads them in an accordion and must accept them (a digital signature with date, time and IP is kept).",
  tcItemHint: "What the customer accepts when buying this item; saved on its order form.",
  tcDefaultBanner:
    "These are DEFAULT base terms (the customer doesn't see them yet). Review and replace them with your business's own before selling.",
  tcSaveDefault: "Save as business template", tcDefaultSaved: "Business template saved",
  tcSaveDefaultHint: "Optional: new products, services and packages of this business will be born with these terms.",
} satisfies Partial<Record<TranslationKey, string>>;
