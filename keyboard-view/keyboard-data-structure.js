const sharedSpecialKeys = {
  shift: {
    class: "keyboard__shift-key",
    label: "Shift key, capitalize letters",
    icon: "fa-solid fa-arrow-up",
    dataAction: "caps-lock",
  },

  backspace: {
    class: "keyboard__backspace-key",
    label: "backspace key",
    icon: "fa-solid fa-delete-left",
    dataAction: "backspace",
  },

  symbolSwitcher: {
    class: "keyboard__symbol-switcher",
    label: "Switch to symbols",
    dataAction: "switch-to-symbols",
  },

  space: {
    class: "keyboard__spacebar",
    label: "space key",
    dataAction: "space-bar",
  },

  newLine: {
    class: "keyboard__add-new-line",
    label: "Enter a new line",
    dataAction: "add-new-line",
    icon: "fa-solid fa-arrow-turn-down",
  },
};

const terminalSpecialKeys = {
  drag: {
    class: "keyboard__drag-operation",
    label: "drag the entire keyboard",
    icon: "fas fa-grip-vertical",
    dataAction: "drag-keyboard",
  },

  done: {
    class: "keyboard__enter-task",
    label: "submit your task",
    dataAction: "enter-task",
  },

  mic: {
    class: "keyboard__add-task-by-voice",
    label: "add a task by voice",
    icon: "fas fa-microphone",
    dataAction: "add-task-by-voice",
  },
};

const terminalControlsRow = ["mic", "drag", "done"];

const createLanguageKey = (language, className, label, dataAction) => ({
  [language]: {
    class: className,
    label,
    dataAction,
  },
});

const createLanguageSpecialKeys = (language, className, label, dataAction) => ({
  shift: sharedSpecialKeys.shift,
  backspace: sharedSpecialKeys.backspace,
  "!#1": sharedSpecialKeys.symbolSwitcher,
  ...createLanguageKey(language, className, label, dataAction),
  space: sharedSpecialKeys.space,
  newLine: sharedSpecialKeys.newLine,
});

const createSymbolSpecialKeys = (pageKey, pageLabel, pageAction) => ({
  [pageKey]: {
    class: "keyboard__symbol-page-switcher",
    label: pageLabel,
    dataAction: pageAction,
  },

  backspace: sharedSpecialKeys.backspace,

  ABC: {
    class: "keyboard__reverse-switcher",
    label: "switch to the English",
    dataAction: "switch-to-en",
  },

  "English (US)": {
    class: "keyboard__english-layout",
    label: "Current language English. Switch to Persian keyboard.",
    dataAction: "switch-to-en",
  },

  space: sharedSpecialKeys.space,
  newLine: sharedSpecialKeys.newLine,
});

const createTerminalLayout = (layout) => ({
  rows: [...layout.rows.slice(0, -1), terminalControlsRow, layout.rows.at(-1)],

  specialKeys: {
    ...layout.specialKeys,
    ...terminalSpecialKeys,
  },
});

export class KeyboardStructure {
  constructor() {
    const en = {
      rows: [
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
        ["shift", "z", "x", "c", "v", "b", "n", "m", "backspace"],
        ["!#1", ",", "English (US)", "space", ".", "newLine"],
      ],

      specialKeys: createLanguageSpecialKeys(
        "English (US)",
        "keyboard__english-layout",
        "Current language English. Switch to Persian keyboard.",
        "switch-to-fa",
      ),
    };

    const fa = {
      rows: [
        ["۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹", "۰"],
        ["ص", "ث", "ق", "ف", "ع", "ه", "خ", "ح", "ج", "چ"],
        ["ش", "س", "ی", "ب", "ل", "ا", "ت", "ن", "م", "پ"],
        ["shift", "ط", "ز", "ر", "د", "و", "ک", "گ", "backspace"],
        ["!#1", ",", "فارسی (Persian)", "space", ".", "newLine"],
      ],

      specialKeys: createLanguageSpecialKeys(
        "فارسی (Persian)",
        "keyboard__persian-layout",
        "Current language Persian. Switch to English keyboard.",
        "switch-to-en",
      ),
    };

    const symbolsPage1 = {
      rows: [
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 0],
        ["+", "×", "÷", "=", "/", "_", "€", "£", "¥", "₩"],
        ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")"],
        ["1/2", "-", "'", '"', ":", ";", "?", "backspace"],
        ["ABC", ",", "English (US)", "space", ".", "newLine"],
      ],

      specialKeys: createSymbolSpecialKeys(
        "1/2",
        "Switch to page 2 of symbols",
        "switch-first-page-symbols",
      ),
    };

    const symbolsPage2 = {
      rows: [
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 0],
        ["`", "~", "\\", "|", "<", ">", "{", "}", "[", "]"],
        ["°", "•", "○", "●", "□", "■", "♤", "♡", "◇", "♧"],
        ["2/2", "☆", "¤", "《", "》", "¡", "¿", "backspace"],
        ["ABC", ",", "English (US)", "space", ".", "newLine"],
      ],

      specialKeys: createSymbolSpecialKeys(
        "2/2",
        "Switch to page 1 of symbols",
        "switch-second-page-symbols",
      ),
    };

    const keyboardNumber = {
      rows: [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
        ["N", 0, "backspace"],
      ],

      specialKeys: {
        backspace: {
          class: "keyboard__backspace",
          label: "backspace key",
          icon: "fa-solid fa-delete-left",
          dataAction: "backspace",
        },

        N: {
          class: "keybaord__next-input",
          label: "Focus next input",
          dataAction: "focus-next-input",
        },
      },
    };

    this.keyboardStructure = {
      // Regular keyboard layouts
      en,
      fa,
      symbolsPage1,
      symbolsPage2,
      keyboardNumber,

      // Terminal keyboard layouts
      terminalEn: createTerminalLayout(en),
      terminalFa: createTerminalLayout(fa),
      terminalSymbolsPage1: createTerminalLayout(symbolsPage1),
      terminalSymbolsPage2: createTerminalLayout(symbolsPage2),
    };
  }
}
