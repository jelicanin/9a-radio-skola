import { defineTheme } from "@astryxdesign/core/theme";
import { gothicTheme } from "@astryxdesign/theme-gothic";

const answerButton = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: "var(--spacing-3)",
  textAlign: "left",
  width: "100%",
  maxWidth: "none",
  height: "auto",
  minHeight: "var(--spacing-12)",
  borderRadius: "var(--radius-element)",
  padding: "var(--spacing-2) var(--spacing-3)",
  lineHeight: "1.3",
  fontSize: "max(var(--font-size-base), 1.125rem)",
  color: "var(--color-text-primary)",
  borderWidth: "var(--border-width)",
  borderStyle: "solid",
};

export const radioTheme = defineTheme({
  name: "radio",
  extends: gothicTheme,
  localTokens: {
    "--color-result-success": "#76ad59",
    "--color-result-error": "#ee7964",
    "--color-propagation-signal": "light-dark(#087568, #69e5d3)",
    "--color-propagation-loss": "light-dark(#8a4708, #ffcb71)",
    "--color-propagation-d": "light-dark(#a75a13, #d3933a)",
    "--color-propagation-e": "light-dark(#236cb0, #538ac8)",
    "--color-propagation-f1": "light-dark(#9e4577, #b45b91)",
    "--color-propagation-f2": "light-dark(#6552a8, #7d68c1)",
  },
  adaptations: {
    rules: [
      {
        when: { width: { below: "md" } },
        value: {
          components: {
            button: {
              "variant:answer": { fontSize: "max(var(--font-size-base), 1rem)" },
              "variant:answer-correct": { fontSize: "max(var(--font-size-base), 1rem)" },
              "variant:answer-incorrect": { fontSize: "max(var(--font-size-base), 1rem)" },
            },
          },
        },
      },
      {
        when: { width: { from: "md", below: "lg" } },
        value: {
          components: {
            button: {
              "variant:answer": { fontSize: "max(var(--font-size-base), 1.0625rem)" },
              "variant:answer-correct": { fontSize: "max(var(--font-size-base), 1.0625rem)" },
              "variant:answer-incorrect": { fontSize: "max(var(--font-size-base), 1.0625rem)" },
            },
          },
        },
      },
      {
        when: { pointer: "coarse" },
        value: {
          components: {
            button: { base: { minHeight: "var(--spacing-11)" } },
            "segmented-control": {
              base: { minHeight: "calc(var(--spacing-12) + var(--spacing-1))" },
            },
            "segmented-control-item": {
              base: { minHeight: "var(--spacing-11)" },
            },
            tab: { base: { minHeight: "var(--spacing-11)" } },
          },
        },
      },
    ],
  },
  components: {
    heading: {
      // Let the display variant select the scale independently of the semantic level.
      base: {
        "--text-heading-1-size": "clamp(var(--font-size-3xl), 4vw, var(--font-size-5xl))",
        "--text-heading-1-leading": "1.12",
        "--text-heading-2-leading": "1.25",
        "--text-display-2-size": "var(--text-heading-1-size)",
        "--text-display-2-leading": "var(--text-heading-1-leading)",
      },
      "level:1": { letterSpacing: "-0.035em" },
      "type:display-2": { letterSpacing: "-0.035em" },
    },
    badge: {
      base: { borderRadius: "var(--radius-full)" },
      "variant:success": {
        backgroundColor: "var(--color-result-success)",
        color: "var(--color-on-light)",
      },
      "variant:error": {
        backgroundColor: "var(--color-result-error)",
        color: "var(--color-on-light)",
      },
    },
    section: {
      "variant:app-shell": {
        backgroundColor: "var(--color-background-body)",
        color: "var(--color-text-primary)",
        minHeight: "100dvh",
      },
      "variant:information-panel": {
        backgroundColor: "var(--color-background-muted)",
        borderRadius: "var(--radius-container)",
      },
    },
    button: {
      "variant:question-answered": {
        backgroundColor: "var(--color-background-blue)",
        color: "var(--color-text-blue)",
        borderColor: "var(--color-background-blue)",
      },
      "variant:answer": {
        ...answerButton,
        backgroundColor: "var(--color-background-surface)",
        borderColor: "var(--color-neutral)",
      },
      "variant:answer-correct": {
        ...answerButton,
        backgroundColor: "var(--color-success-muted)",
        color: "var(--color-on-success-muted)",
        borderColor: "var(--color-border-success)",
      },
      "variant:answer-incorrect": {
        ...answerButton,
        backgroundColor: "var(--color-error-muted)",
        color: "var(--color-on-error-muted)",
        borderColor: "var(--color-border-error)",
      },
    },
  },
});
