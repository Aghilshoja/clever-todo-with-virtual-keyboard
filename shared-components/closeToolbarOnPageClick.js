import {
  ATTR,
  ACTIONS,
  ATTR_STATES,
  ACTIVE,
  INACTIVE,
  CHECK_STATES,
  OPEN,
  CLOSED,
  VISIBLE,
  SEARCH_MODE,
  ADD_TASK_MODE,
} from "../constants/todo-constants.js";
import { elements } from "../todos-controller/todos-controller.js";
import { appStateUi } from "./todo-states/states.js";

export const closeToolbar = (e) => {
  const toolbarCloseButton = e.target.closest(`[${ACTIONS.CLOSE_TOOLBAR}]`);
  const activeToolbarOverlay = e.target.closest(
    `[${CHECK_STATES.TOOLBAR_OVERLAY_STATE}='${ACTIVE.TOOLBAR_OVERLAY}']`,
  );

  if (activeToolbarOverlay || toolbarCloseButton) {
    const taskItem = e.target.closest(`[${ATTR.TASK_ITEM}]`);
    if (!taskItem) return;

    const menu = taskItem.querySelector(
      `[${CHECK_STATES.TOOLBAR_MENU}='${OPEN.TASK_MENU}']`,
    );

    const toolbar = taskItem.querySelector(
      `[${CHECK_STATES.TASK_TOOLBAR}='${OPEN.TASK_TOOLBAR}']`,
    );

    const toolbarClosure = taskItem.querySelector(
      `[${CHECK_STATES.TOOLBAR_OVERLAY_STATE}='${ACTIVE.TOOLBAR_OVERLAY}']`,
    );

    if (appStateUi.searchMode === SEARCH_MODE) {
      elements.exitSearchModebtn.after(elements.inputElement);
    }

    if (menu) menu.dataset[ATTR_STATES.TASK_MENU] = CLOSED.TASK_MENU;
    else if (toolbar && toolbarClosure) {
      toolbar.dataset[ATTR_STATES.TASK_TOOLBAR] = CLOSED.TASK_TOOLBAR;
      toolbarClosure.dataset[ATTR_STATES.TOOLBAR_OVERLAY] =
        INACTIVE.TOOLBAR_OVERLAY;

      elements.mainPageNewTaskCon.dataset[ATTR_STATES.TASK_CREATOR_STATE] =
        VISIBLE.TASK_CREATOR;

      delete toolbar.dataset[ATTR_STATES.TOOLBAR_FULL_HEIGHT];

      // when toolbar is closed sectionid is reset for the subtask addition
      appStateUi.sectionId = null;
    }
  }
};
