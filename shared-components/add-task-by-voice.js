import {
  KEYBOARD_STATES,
  LOCAL_STORAGE_KEYS,
  TERMINAL,
} from "../constants/keyboard-constants.js";
import { ACTIONS, MICROPHONE_MODE } from "../constants/todo-constants.js";
import { virtualKeyboard } from "../keyboard-controler/keyboard-controler.js";
import { updateTextEditor } from "../keyboard-view/keyboard-caret-positioning.js";
import {
  disableSubmitIfInputEmpty,
  ensurePlaceholder,
} from "../keyboard-view/keyboard-input-behavior.js";
import { ensureCaret } from "../keyboard-view/keyboard-input-caret.js";
import { keyboardUiState } from "../keyboard-view/keyboard-states/states.js";
import { elements } from "../todos-controller/todos-controller.js";
import { saveInputText } from "./save-drafted-text-input-to-local-storage.js";
import { appStateUi } from "./todo-states/states.js";

let recognition = null;
let isListening = false;
let listenersAttached = false;
let endReason = null; // "confirm" | "abort" | "error" | null
const target = {
  targetEl: null,
};

const preserveDraftedTaskAfterVoiceRecognition = () => {
  const input = elements.inputElement;
  const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.TEXT_EDITOR);
  const savedData = raw ? JSON.parse(raw) : null;
  const drafted = savedData?.draftedNewTask ?? "";

  if (drafted.length > 0) {
    const caret = ensureCaret(input);
    virtualKeyboard.caretManeger.text = drafted;
    virtualKeyboard.caretManeger.caretPosition = savedData.caretPosition;
    updateTextEditor(input, caret);
    delete input.dataset[KEYBOARD_STATES.INPUT_CARET];
  } else {
    input.textContent = "";
    ensurePlaceholder(input);
    virtualKeyboard.resetCaretState();
  }

  saveInputText();
  disableSubmitIfInputEmpty();
};

const removeVoiceActionButtons = () => {
  document.querySelector(".voice-actions-container")?.remove();
};

const resetVoiceInput = () => {
  const input = elements.inputElement;
  const isEmpty = input.textContent === "";
  const isListeningPrompt = input.textContent === MICROPHONE_MODE.MIC_PROMPT;

  if (isEmpty || isListeningPrompt) {
    virtualKeyboard.resetCaretState();
    input.textContent = "";
    ensurePlaceholder(input);
  }
};

const resetVoiceUI = () => {
  target.targetEl.style.display = "block";
  removeVoiceActionButtons();
  resetVoiceInput();
};

const createVoiceActionButtons = () => {
  const voiceActionButtons = document.querySelector(".voice-actions-container");

  if (voiceActionButtons) return;

  const actionsContainer = document.createElement("div");

  actionsContainer.classList.add("voice-actions-container");

  const confirmButton = document.createElement("button");

  confirmButton.classList.add("voice-btn", "voice-btn--confirm");

  confirmButton.setAttribute("aria-label", "confirm voice input");
  confirmButton.setAttribute("title", "confirm voice input");
  confirmButton.setAttribute("data-action", "confirm-voice-input");

  const confirmIcon = document.createElement("i");

  confirmIcon.className = "fas fa-check";

  confirmButton.appendChild(confirmIcon);

  const cancelButton = document.createElement("button");

  cancelButton.classList.add("voice-btn", "voice-btn--cancel");

  cancelButton.setAttribute("aria-label", "cancel voice input");
  cancelButton.setAttribute("title", "cancel voice input");
  cancelButton.setAttribute("data-action", "cancel-voice-input");

  const cancelIcon = document.createElement("i");

  cancelIcon.className = "fas fa-xmark";

  cancelButton.appendChild(cancelIcon);

  actionsContainer.append(confirmButton, cancelButton);

  const isTerminalActive =
    keyboardUiState.activePlaceholder === TERMINAL.TERMINAL_MODE;

  if (isTerminalActive) {
    const micStyles = getComputedStyle(target.targetEl);

    for (const prop of [
      "width",
      "height",
      "padding",
      "margin",
      "background-color",
      "border-radius",
      "box-sizing",
      "justify-content",
      "align-items",
    ]) {
      actionsContainer.style[prop] = micStyles[prop];
    }
  }

  target.targetEl.before(actionsContainer);
};

const buildTextEditor = (text) => {
  virtualKeyboard.caretManeger.text = text;
  virtualKeyboard.caretManeger.caretPosition = text.length;
  delete elements.inputElement.dataset[KEYBOARD_STATES.INPUT_CARET];
  const caret = ensureCaret(elements.inputElement);
  updateTextEditor(elements.inputElement, caret);
};

const attachListeners = (rec) => {
  if (listenersAttached) return;
  listenersAttached = true;

  rec.addEventListener("start", () => {
    endReason = null;

    isListening = true;
    appStateUi.microphoneMode = MICROPHONE_MODE.MIC_PROMPT;
    createVoiceActionButtons();
    target.targetEl.style.display = "none";
    buildTextEditor(MICROPHONE_MODE.MIC_PROMPT);
    disableSubmitIfInputEmpty();
  });

  rec.addEventListener("result", (event) => {
    let text = "";

    for (let i = 0; i < event.results.length; i++) {
      text += event.results[i][0].transcript + " ";
    }

    buildTextEditor(text.trim());
    disableSubmitIfInputEmpty();
    virtualKeyboard.updateAutoCaps();
  });

  rec.addEventListener("error", (event) => {
    isListening = false;
    if (event.error === "aborted") return;
    endReason = "error";

    let toastTimeout = null;

    const showTemporaryMessage = (message, type = "error") => {
      clearTimeout(toastTimeout);

      // Remove any existing toast so we never stack them
      document.querySelector(".voice-toast")?.remove();

      const toast = document.createElement("div");
      toast.className = `voice-toast voice-toast--${type}`;
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");

      const icon = document.createElement("i");
      icon.className = "fas fa-circle-exclamation voice-toast__icon";

      const messageElement = document.createElement("span");
      messageElement.className = "voice-toast__message";
      messageElement.textContent = message;

      toast.append(icon, messageElement);

      document.body.appendChild(toast);

      requestAnimationFrame(() => toast.classList.add("voice-toast--visible"));

      toastTimeout = setTimeout(() => {
        toast.classList.remove("voice-toast--visible");
        toast.addEventListener(
          "transitionend",
          () => {
            toast.remove();
            virtualKeyboard.updateAutoCaps();
          },
          { once: true },
        );
        toastTimeout = null;
      }, 2000);
    };

    if (event.error === "not-allowed") {
      showTemporaryMessage(
        "Microphone access was denied. Enable it in your browser settings.",
        "warning",
      );

      recognition = null;
      listenersAttached = false;
    } else if (event.error === "no-speech") {
      showTemporaryMessage("No speech detected");
    } else if (event.error === "network") {
      showTemporaryMessage("There is no internet connection", "error");
    } else {
      console.error("Recognition error:", event);
      showTemporaryMessage("Something went wrong. Try again.");
    }

    isListening = false;
  });

  rec.addEventListener("end", () => {
    isListening = false;
    appStateUi.microphoneMode = null;

    switch (endReason) {
      case "confirm":
        resetVoiceUI(target.targetEl);
        saveInputText();
        virtualKeyboard.updateAutoCaps();
        break;
      case "abort":
        preserveDraftedTaskAfterVoiceRecognition();
        resetVoiceUI(target.targetEl);
        virtualKeyboard.updateAutoCaps();
        break;
      case "error":
        preserveDraftedTaskAfterVoiceRecognition();
        resetVoiceUI(target.targetEl);
        break;
      default:
        resetVoiceUI(target.targetEl);
        break;
    }

    endReason = null;
  });
};

const startListening = (rec) => {
  attachListeners(rec);

  if (isListening) return;

  isListening = true;
  try {
    rec.start();
  } catch (error) {
    console.error("Failed to start recognition:", error);
    isListening = false;
    resetVoiceUI();
  }
};

const startVoiceTaskInput = () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return;
  }

  if (!recognition) {
    recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;
  }

  startListening(recognition);
};

const stopVoiceRecording = (e) => {
  if (!e.target.closest(`[${ACTIONS.CONFIRM_VOICE}]`)) return;
  if (recognition && isListening) {
    endReason = "confirm"; // FIX 7: set before stop() (already was)
    recognition.stop();
  }
};

const abortVoiceRecording = (e) => {
  if (!e.target.closest(`[${ACTIONS.CANCEL_VOICE}]`)) return;
  if (!recognition) return;
  endReason = "abort";
  recognition.abort();
};

const addTaskByVioce = (e) => {
  if (e.target.closest(`[${ACTIONS.SPEECH_TO_TEXT}]`)) {
    target.targetEl = e.target.closest(`[${ACTIONS.SPEECH_TO_TEXT}]`);
    startVoiceTaskInput();
  }
};

export { addTaskByVioce, stopVoiceRecording, abortVoiceRecording };
