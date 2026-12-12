import { elements } from "../../todos-controller/todos-controller.js";
import { appStateUi } from "../todo-states/states.js";

const enlargeTerminalContent = () => {
  appStateUi.terminalContentSize++;
  elements.terminalBody.style.fontSize = `${appStateUi.terminalContentSize}rem`;
};

const shrinkTerminalcontent = () => {
  const MINIMUM_TERMINAL_CONTENT_SIZE = 1;
  if (appStateUi.terminalContentSize === MINIMUM_TERMINAL_CONTENT_SIZE) {
    return;
  }

  appStateUi.terminalContentSize--;
  elements.terminalBody.style.fontSize = `${appStateUi.terminalContentSize}rem`;
};

const handleTerminaContantSizeByShortcuts = (e) => {
  if (!(e.ctrlKey || e.metaKey)) return;

  if (e.key === "+" || e.key === "=") {
    e.preventDefault(); // stop the browser's own zoom
    enlargeTerminalContent();
  } else if (e.key === "-" || e.key === "_") {
    e.preventDefault();
    shrinkTerminalcontent();
  }
};
export {
  enlargeTerminalContent,
  shrinkTerminalcontent,
  handleTerminaContantSizeByShortcuts,
};
