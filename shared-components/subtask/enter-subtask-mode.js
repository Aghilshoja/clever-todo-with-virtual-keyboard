import {
  ACTIONS,
  ADD_TASK_MODE,
  ATTR,
  ATTR_STATES,
  SEARCH_MODE,
  VISIBLE,
} from "../../constants/todo-constants.js";
import { toggleKeyboard } from "../../keyboard-view/toggle-keyboard.js";
import { elements } from "../../todos-controller/todos-controller.js";
import { appStateUi } from "../todo-states/states.js";

export const enterSubTaskModeUi = (e) => {
  if (!e.target.closest(`[${ACTIONS.SUB_TASK}]`)) return;

  const sectionItem = e.target.closest(`[${ATTR.SECTION_ITEM}]`);

  if (sectionItem) appStateUi.sectionId = sectionItem.dataset.id;
  if (e.target.dataset.id) appStateUi.taskId = e.target.dataset.id;

  const toolbar = e.target.closest(`[${ATTR.TASK_TOOLBAR}]`);

  if (!toolbar) return;
  toolbar.dataset[ATTR_STATES.TOOLBAR_FULL_HEIGHT] = "";
  toggleKeyboard();
  appStateUi.addTaskModes = ADD_TASK_MODE.SUBTASK;
  if (appStateUi.searchMode === SEARCH_MODE) {
    elements.unrelatedKeyboardOptions.forEach(
      (fade) =>
        (fade.dataset[ATTR_STATES.UNRELATED_ELS] = VISIBLE.UNRELATED_ELS),
    );

    elements.circleEl.after(elements.inputElement);
  }
};
