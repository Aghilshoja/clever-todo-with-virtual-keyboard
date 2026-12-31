import { elements } from "../todos-controller/todos-controller.js";
import { lists } from "../todos-controller/todos-controller.js";
import { activeUlId } from "./render-tasks.js";
import { countTasks } from "./count-tasks.js";
import {
  ACTIONS,
  ACTIVE,
  ATTR,
  ATTR_STATES,
  DELETION_MODES,
  HIDDEN,
  INACTIVE,
  SEARCH_MODE,
} from "../constants/todo-constants.js";
import { appStateUi } from "./todo-states/states.js";

export const createTaskEmptyState = () => {
  const emptyState = document.createElement("li");
  emptyState.setAttribute(ATTR.EMPTY_STATE_TASK, "");

  const image = document.createElement("img");
  image.src = "photo_2026-02-20_12-00-02.jpg";
  image.alt = "Your inbox is empty";
  image.className = "main-page__empty-state-image";
  image.width = 250;

  const firstDescription = document.createElement("p");
  firstDescription.className = "main-page__empty-state-description";

  const capture = document.createElement("strong");
  capture.textContent = "Capture now,";

  const plan = document.createElement("strong");
  plan.textContent = " Plan later";

  firstDescription.append(
    capture,
    plan,
    document.createElement("br"),
    "Inbox is your go-to spot for quick task entry.",
  );

  const secondDescription = document.createElement("p");
  secondDescription.className = "main-page__empty-state-description";
  secondDescription.textContent =
    "Clear your mind now, organize when you're ready";

  emptyState.append(image, firstDescription, secondDescription);

  return emptyState;
};

export const handleEmptyTaskStateUi = () => {
  const listContainer = document.querySelector(`
  [${ATTR.DEFAULT_LIST}][data-id="${activeUlId.ul}"]`);
  if (lists.default.tasks.length === 0 && lists.default.sections.length === 0) {
    listContainer.append(createTaskEmptyState());
  }
};

const showAnMsgWhenThereIsNoTask = () => {
  const taskElements = elements.searchDefaultList.querySelectorAll(
    `[${ATTR.TASK_ITEM}]`,
  );

  if (taskElements.length === 0) {
    elements.defaultEmptyEl.textContent = "Start typing to search tasks.";
    elements.defaultEmptyEl.hidden = false;
  }
};

const removeAllRepresentations = (removedTaskEls, taskToRemove) => {
  for (const removedTaskEl of removedTaskEls) {
    const descendants = lists.default.getAllDescendants(
      taskToRemove?.parentTaskId,
    );
    if (descendants.length === 0) {
      const subTaskTogglerBtn = removedTaskEl.querySelector(
        `[${ACTIONS.SUBTASK_TOGGLER}]`,
      );
      if (subTaskTogglerBtn)
        subTaskTogglerBtn.dataset[ATTR_STATES.MAIN_SUBTASK_TOGGLER] =
          HIDDEN.SUBTASK_TOGGLER;

      const toolbarsubTaskTogglerEl = removedTaskEl.querySelector(
        `[${ACTIONS.TOOLBAR_SUBTASKS_TOGGLER}]`,
      );

      if (toolbarsubTaskTogglerEl)
        toolbarsubTaskTogglerEl.dataset[ATTR_STATES.TOOLBAR_SUBTASK_TOGGLER] =
          HIDDEN.SUBTASK_TOGGLER;
    }
  }
};

export const removeTogglerBtn = (taskToRemove) => {
  if (taskToRemove && taskToRemove.parentTaskId) {
    let parentOfRemovedTask = null;

    if (appStateUi.searchMode === SEARCH_MODE) {
      parentOfRemovedTask = document.querySelectorAll(
        `[${ATTR.TASK_ITEM}][data-id="${taskToRemove?.parentTaskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
      );

      return removeAllRepresentations(parentOfRemovedTask, taskToRemove);
    }

    parentOfRemovedTask = document.querySelector(
      `[${ATTR.TASK_ITEM}][data-id="${taskToRemove?.parentTaskId}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
    );

    if (parentOfRemovedTask) {
      const descendants = lists.default.getAllDescendants(
        taskToRemove?.parentTaskId,
      );
      if (descendants.length === 0) {
        const subTaskTogglerBtn = parentOfRemovedTask.querySelector(
          `[${ACTIONS.SUBTASK_TOGGLER}]`,
        );
        if (subTaskTogglerBtn)
          subTaskTogglerBtn.dataset[ATTR_STATES.MAIN_SUBTASK_TOGGLER] =
            HIDDEN.SUBTASK_TOGGLER;

        const toolbarsubTaskTogglerEl = parentOfRemovedTask.querySelector(
          `[${ACTIONS.TOOLBAR_SUBTASKS_TOGGLER}]`,
        );

        if (toolbarsubTaskTogglerEl)
          toolbarsubTaskTogglerEl.dataset[ATTR_STATES.TOOLBAR_SUBTASK_TOGGLER] =
            HIDDEN.SUBTASK_TOGGLER;
      }
    }
  }
};

export const performDeletion = (taskId) => {
  const taskItems = document.querySelectorAll(
    `[${ATTR.TASK_ITEM}][data-id="${taskId}"]`,
  );

  if (taskItems.length === 0) return;

  const sectionItem = taskItems[0].closest(`[${ATTR.SECTION_ITEM}]`);

  const taskToRemove = lists.default.getTask(
    appStateUi.taskId,
    sectionItem?.dataset.id,
  );

  const descendantIds = lists.default
    .getAllDescendants(appStateUi.taskId)
    .map((task) => task.id);

  if (sectionItem) {
    const sectionId = sectionItem.dataset.id;
    if (sectionId) lists.default.deleteTask(appStateUi.taskId, sectionId);
  } else {
    lists.default.deleteTask(appStateUi.taskId);
  }

  elements.warningPopup.dataset[ATTR_STATES.POPUP_STATE] = INACTIVE.POPUP;
  appStateUi.deletionMode = DELETION_MODES.NONE;

  descendantIds.forEach((id) => {
    const subtasks = document.querySelectorAll(
      `[${ATTR.TASK_ITEM}][data-id="${id}"]`,
    );
    subtasks.forEach((el) => el.remove());
  });
  taskItems.forEach((taskEl) => taskEl.remove());

  removeTogglerBtn(taskToRemove);
  showAnMsgWhenThereIsNoTask();

  handleEmptyTaskStateUi();
  countTasks();
};

export const deleteTask = (e) => {
  const isSingleTaskDeletion =
    appStateUi.deletionMode === DELETION_MODES.SINGLE;
  if (
    e.target.closest(`[${ACTIONS.CONFIRM_DELETION}]`) &&
    isSingleTaskDeletion
  ) {
    performDeletion(appStateUi.taskId);
  }
};

const deletePopup = (taskItem) => {
  elements.warningPopup.dataset[ATTR_STATES.POPUP_STATE] = ACTIVE.POPUP;
  const taskEl = taskItem.querySelector(`[${ATTR.MAIN_TASK_TEXT}]`);
  if (!taskEl) return;

  elements.warningMessage.textContent = `This will permanently delete "${taskEl.textContent}" and can't be undone`;
  elements.deleteHeading.textContent = "Delete task?";
};

const showSingleTaskDeletionWarning = (e) => {
  const taskItem = e.target.closest(`[${ATTR.TASK_ITEM}]`);
  appStateUi.taskId = taskItem.dataset.id;

  deletePopup(taskItem);
};

export const warnDeletion = (e) => {
  appStateUi.deletionMode = DELETION_MODES.SINGLE;
  if (e?.target.closest(`[${ACTIONS.DELETE}]`)) {
    showSingleTaskDeletionWarning(e);
  }
};

export const closeWarningDeletionPopup = (e) => {
  if (e.target.closest(`[${ACTIONS.CONFIRM_DELETION}]`)) return;
  elements.warningPopup.dataset[ATTR_STATES.POPUP_STATE] = INACTIVE.POPUP;
  appStateUi.deletionMode = DELETION_MODES.NONE;
};
