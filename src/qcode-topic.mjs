import qcodes from "../data/q-codes.json" with { type: "json" };
import { PRACTICE_PAGE_METADATA } from "./navigation.mjs";

export const topic = {
  id: "qcodes",
  ...PRACTICE_PAGE_METADATA.qcodes,
  records: qcodes.codes,
  directions: [
    { id: "code-to-meaning", label: "Iz koda prepoznaj značenje" },
    { id: "meaning-to-code", label: "Iz značenja prepoznaj kod" },
    { id: "scenario-to-code", label: "Odaberi kod za primjer radioveze" },
  ],
  sources: qcodes.sources,
  checkedOn: qcodes.checkedOn,
};
