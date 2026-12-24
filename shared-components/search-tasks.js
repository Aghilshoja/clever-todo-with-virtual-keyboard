import {
  KEYBOARD_STATES,
  PLACEHOLDERS,
} from "../constants/keyboard-constants.js";
import {
  ADD_SECTION,
  ADD_TASK_MODE,
  ATTR,
  ATTR_STATES,
  CLOSED,
  EDIT_MODES,
  HIDDEN,
  OPEN,
  SEARCH_MODE,
  VISIBLE,
} from "../constants/todo-constants.js";
import { virtualKeyboard } from "../keyboard-controler/keyboard-controler.js";
import { closeKeyboard } from "../keyboard-view/closeKeyboardOnBodyClick.js";
import {
  disableSubmitIfInputEmpty,
  ensurePlaceholder,
} from "../keyboard-view/keyboard-input-behavior.js";
import { keyboardUiState } from "../keyboard-view/keyboard-states/states.js";
import { toggleKeyboard } from "../keyboard-view/toggle-keyboard.js";
import { elements, lists } from "../todos-controller/todos-controller.js";
import { resetModesAndEnsurePlaceholder } from "./costume-calendar/exit-date-picker.js";
import { createSection } from "./sections/section-dom-operation.js";
import { appStateUi } from "./todo-states/states.js";
import { updateDOM } from "./utils/task-dom-utils.js";
const showCorrectPlaceholder = () => {
  virtualKeyboard.resetCaretState();
  elements.inputElement.textContent = "";
  ensurePlaceholder(elements.inputElement);
};

const clearSearchResults = () => {
  elements.searchDefaultList.textContent = "";
  elements.searchSectionList.textContent = "";
};

export const resetSearchEmptyStates = () => {
  elements.defaultEmptyEl.textContent = "Start typing to search tasks.";
  elements.sectionEmptyEl.textContent = "Start typing to search sections.";
  elements.defaultEmptyEl.hidden = false;
  elements.sectionEmptyEl.hidden = false;
};

const getAllTasks = () => {
  const trimmedText = elements.inputElement.textContent.toLowerCase().trim();

  const defaultList = lists.default.getTasks();
  const sections = lists.default.sections;

  const areCompletedTasksHidden =
    elements.showCompletedTasksBtn.dataset.isVisible === "false";

  let visibleDefaultTasks;

  if (areCompletedTasksHidden) {
    // completed are hidden → keep only active tasks
    visibleDefaultTasks = defaultList.filter(
      (task) => task.isCompleted === false,
    );
  } else {
    // completed are shown → keep every task (active + completed)
    visibleDefaultTasks = defaultList;
  }

  const matchesQuery = (task) =>
    task.text.toLowerCase().includes(trimmedText) ||
    (task.description ?? "").toLowerCase().includes(trimmedText);

  const foundDefaultTasks = visibleDefaultTasks.filter(matchesQuery);
  const foundSection = sections.filter(
    (section) =>
      section.sectionName.toLowerCase().includes(trimmedText) ||
      (section.description ?? "").toLowerCase().includes(trimmedText),
  );

  return { foundDefaultTasks, foundSection };
};

const renderSearchResultMsg = (foundDefaultTasks, foundSectionTasks) => {
  if (foundDefaultTasks.length === 0) {
    elements.defaultEmptyEl.textContent = "no tasks found";
    elements.defaultEmptyEl.hidden = false;
  } else elements.defaultEmptyEl.hidden = true;

  if (foundSectionTasks.length === 0) {
    elements.sectionEmptyEl.textContent = "no sections found";
    elements.sectionEmptyEl.hidden = false;
  } else elements.sectionEmptyEl.hidden = true;
};

const shouldAllowSearchMode = () => {
  return (
    appStateUi.searchMode !== SEARCH_MODE ||
    appStateUi.activeMode === EDIT_MODES.EDIT_TASK ||
    appStateUi.activeMode === EDIT_MODES.DESCRIPTION ||
    appStateUi.activeMode === EDIT_MODES.SWITCH_BETWEEN_MODES ||
    appStateUi.addTaskModes === ADD_TASK_MODE.SUBTASK ||
    appStateUi.addSectionMode === ADD_SECTION.ADD_TASK_TO_SECTION ||
    appStateUi.activeMode === EDIT_MODES.EDIT_SECTION
  );
};
const searchTasks = () => {
  // if users were in the search mode and edited a task do not change the edit mode ui to search mode ui
  if (shouldAllowSearchMode()) return;

  const { foundDefaultTasks, foundSection } = getAllTasks();

  renderSearchResultMsg(foundDefaultTasks, foundSection);

  const activeDefaultFragments = foundDefaultTasks
    .filter((task) => task.isCompleted === false)
    .map((task) =>
      updateDOM(
        task,
        "search",
        undefined,
        undefined,
        elements.searchDefaultList,
        true,
      ),
    );

  const completedDefaultFragments = foundDefaultTasks
    .filter((task) => task.isCompleted === true)
    .map((task) =>
      updateDOM(
        task,
        "search",
        undefined,
        undefined,
        elements.searchDefaultList,
        true,
      ),
    );

  const sectionFragments = foundSection.map((section) => {
    appStateUi.sectionObject = {
      id: section.id,
      sectionName: section.sectionName,
      description: section.description,
      tasks: section.tasks,
    };

    const sectionFragment = createSection("search");

    const sectionList = sectionFragment.querySelector(`[${ATTR.SECTION_LIST}]`);

    section.tasks.forEach((task) => {
      const fragment = updateDOM(
        task,
        "search",
        undefined,
        undefined,
        elements.searchSectionList,
        true,
      );
      if (task.isCompleted === false) sectionList.appendChild(fragment);
    });

    section.tasks.forEach((task) => {
      const fragment = updateDOM(
        task,
        "search",
        undefined,
        undefined,
        elements.searchSectionList,
        true,
      );
      if (task.isCompleted) sectionList.appendChild(fragment);
    });

    return sectionFragment;
  });

  elements.searchDefaultList.textContent = "";
  elements.searchSectionList.textContent = "";

  sectionFragments.forEach((sectionFragment) =>
    elements.searchSectionList.appendChild(sectionFragment),
  );

  activeDefaultFragments.forEach((fragment) =>
    elements.searchDefaultList.prepend(fragment),
  );

  completedDefaultFragments.forEach((fragment) =>
    elements.searchDefaultList.appendChild(fragment),
  );
};

const showSearchTasksUi = () => {
  appStateUi.searchMode = SEARCH_MODE;
  keyboardUiState.activePlaceholder = SEARCH_MODE;

  showCorrectPlaceholder();

  elements.searchModeContainer.dataset[ATTR_STATES.SEARCH_MODE] =
    OPEN.SEARCH_MODE;

  elements.exitSearchModebtn.after(elements.inputElement);

  elements.inputElement.dataset[KEYBOARD_STATES.INPUT_IN_SEARCH_MODE] = "";
  elements.unrelatedKeyboardOptions.forEach(
    (fade) => (fade.dataset[ATTR_STATES.UNRELATED_ELS] = HIDDEN.UNRELATED_ELS),
  );

  toggleKeyboard();
};

const exitSearchMode = () => {
  elements.searchModeContainer.dataset[ATTR_STATES.SEARCH_MODE] =
    CLOSED.SEARCH_MODE;

  elements.unrelatedKeyboardOptions.forEach(
    (fade) => (fade.dataset[ATTR_STATES.UNRELATED_ELS] = VISIBLE.UNRELATED_ELS),
  );

  delete elements.inputElement.dataset[KEYBOARD_STATES.INPUT_IN_SEARCH_MODE];

  elements.circleEl.after(elements.inputElement);

  keyboardUiState.activePlaceholder = PLACEHOLDERS.ENTER_TASK;
  appStateUi.searchMode = null;

  resetModesAndEnsurePlaceholder();
  disableSubmitIfInputEmpty();
  clearSearchResults();
  resetSearchEmptyStates();
  closeKeyboard();
};

export { searchTasks, showSearchTasksUi, exitSearchMode };
