/**
 * Build one ChatbotX FlowSpec draft from private plain text on stdin.
 * node scripts/messenger-request-flow.mjs < reply.txt > private-flow.json
 *
 * No network or recipient list. Keep input and output outside the repository.
 * Validate the draft in a workspace with one authorized Messenger inbox.
 * Only use for a reviewed direct request. Check refusals, cross-channel
 * history, campaign limits and dates again before each reply. This flow
 * has no trigger, scheduler, atomic send lock or delivery counter.
 */
import { readFileSync } from "node:fs"

const text = readFileSync(0, "utf8").replaceAll("\r\n", "\n").trim()
if (!text || [...text].length > 1000 || /[{}]/u.test(text)) {
  throw new Error("Expected 1 to 1000 characters of plain text without braces")
}

const when = [
  { field: "blocked", operator: "eq", value: "false" },
  { field: "unreplied", operator: "eq", value: "true" },
  { field: "lastSent", operator: "isEmpty" },
  { field: "contactCreatedDateMinutesAgo", operator: "lt", value: "1440" },
  { field: "lastInteractionMinutesAgo", operator: "lt", value: "1440" },
  {
    field: "lastUserInput",
    operator: "eq",
    value: "Send me the investor walkthrough",
  },
]

const spec = {
  formatVersion: 1,
  name: "Investor walkthrough by request",
  channel: "messenger",
  steps: [
    {
      type: "branch",
      cases: [
        {
          match: "and",
          when,
          // biome-ignore lint/suspicious/noThenProperty: ChatbotX branch syntax
          then: [{ type: "send", text }],
        },
      ],
    },
  ],
}

process.stdout.write(JSON.stringify(spec, null, 2) + "\n")
