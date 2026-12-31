import { EDIT_MODES } from "../../constants/todo-constants.js";
import { elements } from "../../todos-controller/todos-controller.js";
import { appStateUi } from "../todo-states/states.js";
import { requiredDates } from "./create-calendar.js";
import { findPatterns } from "./find-matching-pattern.js";
import {
  renderDayAndMonthSuggestion,
  renderFullDateSuggestion,
  renderNextWeek,
  renderThisWeekend,
  renderToday,
  renderTomorrow,
} from "./format-date-suggestion.js";

const showDateSuggestion = () => {
  if (
    appStateUi.activeMode === EDIT_MODES.DATE_MODE &&
    appStateUi.activeMode === EDIT_MODES.EDIT_TASK_DATE
  )
    return;

  const daysInMonth = new Date(
    requiredDates.navYear,
    requiredDates.navMonth + 1,
    0,
  ).getDate();

  const date = findPatterns();

  renderDateSuggestion(date, daysInMonth);
};

const renderDateSuggestion = (date, daysInMonth) => {
  if (date && "year" in date) {
    renderFullDateSuggestion(date);
    enableSaveDateBtn();
  } else if (
    date &&
    "day" in date &&
    date.day <= daysInMonth &&
    "month" in date
  ) {
    renderDayAndMonthSuggestion(date);
    enableSaveDateBtn();
  } else if (date && "today" in date) {
    renderToday(date);
    enableSaveDateBtn();
  } else if (date && "tomorrow" in date) {
    renderTomorrow(date);
    enableSaveDateBtn();
  } else if (date && "next" in date && "week" in date) {
    renderNextWeek(date);
    enableSaveDateBtn();
  } else if (date && "weekend" in date) {
    renderThisWeekend(date);
    enableSaveDateBtn();
  } else if (date && "day" in date && date.day > daysInMonth) {
    const icon = document.createElement("i");
    icon.className = "fa-solid fa-circle-exclamation";

    elements.taskDateSuggestion.replaceChildren(icon, " No result");
    disableSaveDateBtn();
  } else if (date === null) {
    const exampleTomorrow = document.createElement("strong");
    exampleTomorrow.textContent = "tomorrow 10";

    const exampleMonday = document.createElement("strong");
    exampleMonday.textContent = "on Monday";

    elements.taskDateSuggestion.replaceChildren(
      "Type a date like ",
      exampleTomorrow,
      " or ",
      exampleMonday,
    );
    disableSaveDateBtn();
  }
};

const enableSaveDateBtn = () => (elements.saveTaskDate.disabled = false);
const disableSaveDateBtn = () => (elements.saveTaskDate.disabled = true);

export { showDateSuggestion, enableSaveDateBtn, disableSaveDateBtn };
