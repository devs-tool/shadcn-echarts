import type { ThemeRegistrationRaw } from "shiki";

const DARK_TOKENS: ThemeRegistrationRaw["settings"] = [
  {
    settings: {
      background: "#141414",
      foreground: "#f5f5f5",
    },
  },
  {
    scope: ["comment", "punctuation.definition.comment", "string.comment"],
    settings: {
      foreground: "#737373",
      fontStyle: "italic",
    },
  },
  {
    scope: [
      "keyword",
      "storage",
      "storage.type",
      "storage.modifier",
      "keyword.control",
      "keyword.operator.new",
      "keyword.operator.expression",
      "keyword.operator.logical",
    ],
    settings: {
      foreground: "#ffffff",
    },
  },
  {
    scope: [
      "string",
      "string.quoted",
      "string.template",
      "punctuation.definition.string",
    ],
    settings: {
      foreground: "#b8b8b8",
    },
  },
  {
    scope: [
      "entity.name.function",
      "support.function",
      "entity.name.type",
      "entity.name.class",
      "support.type",
      "support.class",
      "entity.name.tag",
    ],
    settings: {
      foreground: "#f0f0f0",
    },
  },
  {
    scope: [
      "constant",
      "constant.numeric",
      "constant.language",
      "constant.character",
      "support.constant",
    ],
    settings: {
      foreground: "#e5e5e5",
    },
  },
  {
    scope: [
      "variable",
      "variable.other",
      "variable.parameter",
      "entity.other.attribute-name",
      "support.type.property-name",
      "meta.object-literal.key",
    ],
    settings: {
      foreground: "#d4d4d4",
    },
  },
  {
    scope: [
      "punctuation",
      "keyword.operator",
      "meta.brace",
      "punctuation.separator",
      "punctuation.terminator",
      "punctuation.accessor",
    ],
    settings: {
      foreground: "#8a8a8a",
    },
  },
];

const LIGHT_TOKENS: ThemeRegistrationRaw["settings"] = [
  {
    settings: {
      background: "#fafafa",
      foreground: "#171717",
    },
  },
  {
    scope: ["comment", "punctuation.definition.comment", "string.comment"],
    settings: {
      foreground: "#8a8a8a",
      fontStyle: "italic",
    },
  },
  {
    scope: [
      "keyword",
      "storage",
      "storage.type",
      "storage.modifier",
      "keyword.control",
      "keyword.operator.new",
      "keyword.operator.expression",
      "keyword.operator.logical",
    ],
    settings: {
      foreground: "#0a0a0a",
    },
  },
  {
    scope: [
      "string",
      "string.quoted",
      "string.template",
      "punctuation.definition.string",
    ],
    settings: {
      foreground: "#525252",
    },
  },
  {
    scope: [
      "entity.name.function",
      "support.function",
      "entity.name.type",
      "entity.name.class",
      "support.type",
      "support.class",
      "entity.name.tag",
    ],
    settings: {
      foreground: "#171717",
    },
  },
  {
    scope: [
      "constant",
      "constant.numeric",
      "constant.language",
      "constant.character",
      "support.constant",
    ],
    settings: {
      foreground: "#262626",
    },
  },
  {
    scope: [
      "variable",
      "variable.other",
      "variable.parameter",
      "entity.other.attribute-name",
      "support.type.property-name",
      "meta.object-literal.key",
    ],
    settings: {
      foreground: "#333333",
    },
  },
  {
    scope: [
      "punctuation",
      "keyword.operator",
      "meta.brace",
      "punctuation.separator",
      "punctuation.terminator",
      "punctuation.accessor",
    ],
    settings: {
      foreground: "#737373",
    },
  },
];

export const shikiMonochromeDark: ThemeRegistrationRaw = {
  name: "monochrome-dark",
  type: "dark",
  colors: {
    "editor.background": "#141414",
    "editor.foreground": "#f5f5f5",
  },
  settings: DARK_TOKENS,
  tokenColors: DARK_TOKENS,
};

export const shikiMonochromeLight: ThemeRegistrationRaw = {
  name: "monochrome-light",
  type: "light",
  colors: {
    "editor.background": "#fafafa",
    "editor.foreground": "#171717",
  },
  settings: LIGHT_TOKENS,
  tokenColors: LIGHT_TOKENS,
};
