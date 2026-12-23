import {
  ACTIONS,
  ADD_SECTION,
  ATTR,
  ATTR_STATES,
  HIDDEN,
  SEARCH_MODE,
  VISIBLE,
} from "../../constants/todo-constants.js";
import { toggleKeyboard } from "../../keyboard-view/toggle-keyboard.js";
import { elements, lists } from "../../todos-controller/todos-controller.js";
import { addTaskListeners } from "../listeners/todo-listeners.js";
import { renderTask } from "../render-tasks.js";
import { appStateUi } from "../todo-states/states.js";

const revealKeyboard = (e) => {
  if (!e.target.closest(`[${ACTIONS.ADD_TASK_TO_SECTION}]`)) return;

  appStateUi.addSectionMode = ADD_SECTION.ADD_TASK_TO_SECTION;
  appStateUi.sectionId = e.target.closest(
    `[${ACTIONS.ADD_TASK_TO_SECTION}]`,
  )?.dataset.id;

  if (appStateUi.searchMode === SEARCH_MODE) {
    elements.unrelatedKeyboardOptions.forEach(
      (fade) =>
        (fade.dataset[ATTR_STATES.UNRELATED_ELS] = VISIBLE.UNRELATED_ELS),
    );
    elements.circleEl.after(elements.inputElement);
  }

  toggleKeyboard();
};

const addTaskToSection = (value, description) => {
  const task = lists.default.addTaskToSection(
    appStateUi.sectionId,
    value,
    description,
  );
  const taskItem = renderTask(task);

  const template = document.createElement("ul");
  template.innerHTML = taskItem;

  const taskItemEl = template.firstElementChild;
  taskItemEl.dataset.sectionId = appStateUi.sectionId;

  const list = document.querySelector(
    `[${ATTR.SECTION_LIST}][data-id="${appStateUi.sectionId}"]`,
  );

  if (!list) return;

  const searchSectionList = elements.searchSectionList;

  if (appStateUi.searchMode === SEARCH_MODE) {
    const sectionList = searchSectionList.querySelector(
      `[${ATTR.SECTION_LIST}][data-id="${appStateUi.sectionId}"]`,
    );

    if (sectionList) {
      sectionList.appendChild(taskItemEl.cloneNode(true));
      list.appendChild(taskItemEl);
      elements.unrelatedKeyboardOptions.forEach(
        (fade) =>
          (fade.dataset[ATTR_STATES.UNRELATED_ELS] = HIDDEN.UNRELATED_ELS),
      );
      elements.exitSearchModebtn.after(elements.inputElement);
    }
  } else list.prepend(taskItemEl);

  addTaskListeners(list);

  appStateUi.addSectionMode = null;
};

export { addTaskToSection, revealKeyboard };
