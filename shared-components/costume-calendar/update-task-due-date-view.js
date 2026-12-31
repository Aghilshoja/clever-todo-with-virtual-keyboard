import {
  ACTIONS,
  ATTR,
  ATTR_STATES,
  CHECK_STATES,
  DUE_DATE_STATES,
  OPEN,
  SEARCH_MODE,
} from "../../constants/todo-constants.js";
import { daysOfWeek, months } from "./create-calendar.js";
import { format24HourTime } from "./prepare-date-editor.js";
import { appStateUi } from "../todo-states/states.js";
import { elements } from "../../todos-controller/todos-controller.js";

const getTaskItem = () => {
  const taskId = appStateUi.activeTaskId;
  if (taskId) {
    const taskItem = document.querySelector(
      `[${ATTR.TASK_ITEM}][data-id="${taskId}"]`,
    );

    const sectionItem = taskItem?.closest(`[${ATTR.SECTION_ITEM}]`);

    return {
      taskItem,
      taskId,
      sectionId: sectionItem?.dataset.id,
    };
  }

  const toolbar = document.querySelector(
    `[${CHECK_STATES.TASK_TOOLBAR}='${OPEN.TASK_TOOLBAR}']`,
  );

  if (!toolbar) return null;

  const taskItem = toolbar.closest(`[${ATTR.TASK_ITEM}]`);

  if (!taskItem) return null;

  const sectionId = taskItem.closest(`[${ATTR.SECTION_ITEM}]`)?.dataset.id;

  return {
    taskItem,
    toolbar,
    taskId: taskItem.dataset.id,
    sectionId,
  };
};

const updateDueDateElement = (element, taskDueDate) => {
  const icon = document.createElement("i");
  icon.className = "fa fa-calendar";
  icon.setAttribute("aria-hidden", "true");

  element.replaceChildren(icon, `  ${taskDueDate}`);
};

const checkOverdueDate = (dueDateEls) => {
  const now = Date.now();

  const taskDueDate = appStateUi.draftedDate?.getTime();

  if (taskDueDate <= now) {
    dueDateEls.forEach(
      (task) =>
        (task.dataset[ATTR_STATES.TASK_DUE_STATE] = DUE_DATE_STATES.OVERDUE),
    );
  } else {
    dueDateEls.forEach(
      (task) =>
        (task.dataset[ATTR_STATES.TASK_DUE_STATE] = DUE_DATE_STATES.UPCOMING),
    );
  }
};

const updateToolbarOfSearchBar = (list, taskItem, taskDueDate) => {
  const subTaskCloneInToolbar = list.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskItem.dataset.id}"]`,
  );

  const visibleDueDate = subTaskCloneInToolbar
    ? subTaskCloneInToolbar.querySelector(`[${ATTR.VISIBLE_DUE_DATE}]`)
    : null;

  if (visibleDueDate) {
    updateDueDateElement(visibleDueDate, taskDueDate);
    checkOverdueDate([visibleDueDate]);
  }
};

const updateDueDate = (taskItem, taskObject) => {
  if (!appStateUi.draftedDate) return;

  const dueDateEls = taskItem.querySelectorAll(
    `[${ACTIONS.TASK_DATE}]:not([${ATTR.SUBTASKS_CONTAINER}] *),
     [${ATTR.VISIBLE_DUE_DATE}]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
  );

  const subTaskCloneInToolbar = document.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${taskItem.dataset.id}"]`,
  );

  const visibleDueDate = subTaskCloneInToolbar
    ? subTaskCloneInToolbar.querySelector(`[${ATTR.VISIBLE_DUE_DATE}]`)
    : null;

  const allDueDateEls = [visibleDueDate, ...dueDateEls];

  checkOverdueDate(allDueDateEls);

  const currentYear = new Date().getFullYear();

  const taskDueDate = `${daysOfWeek[appStateUi.draftedDate.getDay()]}, ${months[appStateUi.draftedDate.getMonth()]} ${appStateUi.draftedDate.getDate()} ${appStateUi.draftedDate.getFullYear() === currentYear ? "" : appStateUi.draftedDate.getFullYear()} ${appStateUi.hasTime === false ? "" : format24HourTime(appStateUi.draftedDate.getHours(), appStateUi.draftedDate.getMinutes())}`;

  dueDateEls.forEach((dateEl) => {
    updateDueDateElement(dateEl, taskDueDate);
  });

  if (visibleDueDate) updateDueDateElement(visibleDueDate, taskDueDate);

  if (appStateUi.searchMode === SEARCH_MODE) {
    if (taskObject.source.type === "section") {
      updateToolbarOfSearchBar(
        elements.searchSectionList,
        taskItem,
        taskDueDate,
      );
    } else
      updateToolbarOfSearchBar(
        elements.searchDefaultList,
        taskItem,
        taskDueDate,
      );
  }
};

export { updateDueDate, getTaskItem };
