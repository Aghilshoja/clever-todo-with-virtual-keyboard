import { ATTR, SEARCH_MODE } from "../../constants/todo-constants.js";
import { elements, lists } from "../../todos-controller/todos-controller.js";
import { getList } from "../complete-mode.js";
import { appStateUi } from "../todo-states/states.js";
import { cleanupDescriptionUi } from "./shared-cleaningup-edit-and-description-mode-ui.js";
import { cleanupEditUi } from "./shared-cleaningup-edit-and-description-mode-ui.js";
import { getRepetitiveElements } from "./shared-entering-edit-or-description-modes-ui.js";

export const updateEditedTask = () => {
  const editedTaskObject = {
    id: lists.default.generateId(),
    text: appStateUi.taskObjectToEdit.text,
    description: appStateUi.taskObjectToEdit.description,
    dueDate: appStateUi.taskObjectToEdit.dueDate,
    isCompleted: appStateUi.taskObjectToEdit.isCompleted,
    editedAt: Date.now(),
    originalTaskText: appStateUi.taskObjectInfo.text,
    originalTaskDescription: appStateUi.taskObjectInfo.description,
  };
  lists.default.taskHistory.editedTasks.push(editedTaskObject);
};

export const updateAllRepresentationOfEditedTask = (id, text, editType) => {
  if (appStateUi.searchMode !== SEARCH_MODE) return;

  const sectionId = appStateUi.taskObjectToEdit.source.sectionId;

  const list =
    appStateUi.taskObjectToEdit.source.type === "section"
      ? elements.sectionListContainer.querySelector(
          `[${ATTR.SECTION_LIST}][data-id="${sectionId}"]`,
        )
      : getList();

  const taskItem = list.querySelector(
    `[${ATTR.TASK_ITEM}][data-id="${id}"]:not([${ATTR.SUBTASKS_CONTAINER}] *)`,
  );

  if (!taskItem) return;

  const toolbar = taskItem.querySelector(`[${ATTR.TASK_TOOLBAR}]`);

  if (!toolbar) return;

  const clonedTaskInToolbar = toolbar.querySelector(`[${ATTR.MAIN_TASK_TEXT}]`);

  if (editType === "taskText") {
    const taskItemText = taskItem.querySelector(`[${ATTR.MAIN_TASK_TEXT}]`);

    const toolbarTaskText = toolbar.querySelector(`[${ATTR.TASK_TEXT}]`);

    if (taskItemText && toolbarTaskText) {
      toolbarTaskText.textContent = text;
      taskItemText.textContent = text;
      taskItemText.dataset.truncateText = text;
      if (clonedTaskInToolbar) clonedTaskInToolbar.textContent = text;
    }
  } else {
    const taskItemDescription = taskItem.querySelector(
      `[${ATTR.MAIN_TASK_DESCRIPTION}]`,
    );
    // task and description is in the toolbar and is hidden initially
    const description = toolbar.querySelector(`[${ATTR.TASK_DESCRIPTION}]`);

    if (taskItemDescription && description) {
      description.textContent = text;
      taskItemDescription.textContent = text;
      taskItemDescription.dataset.truncateText = text;
      if (clonedTaskInToolbar) {
        clonedTaskInToolbar.nextElementSibling.textContent = text;
      }
    }
  }
};

export const saveEditedTaskText = (toolbar, event) => {
  const repetitiveEls = getRepetitiveElements(toolbar);

  const toolbarTaskText = repetitiveEls.taskTextEl;
  const taskText = repetitiveEls.taskItemText;
  const clonedTaskInToolbar = repetitiveEls.clonedTaskInToolbar;
  const taskId = repetitiveEls.id;
  if (!toolbarTaskText || !taskText) return;

  if (elements.inputElement.textContent.trim() === "") {
    taskText.textContent = appStateUi.taskObjectToEdit.text;
    toolbarTaskText.textContent = appStateUi.taskObjectToEdit.text;
    taskText.dataset.truncateText = appStateUi.taskObjectToEdit.text;
    updateAllRepresentationOfEditedTask(
      taskId,
      appStateUi.taskObjectToEdit.text,
      "taskText",
    );
  } else if (toolbarTaskText && taskText) {
    taskText.textContent = elements.inputElement.textContent;
    toolbarTaskText.textContent = elements.inputElement.textContent;
    appStateUi.taskObjectToEdit.text = elements.inputElement.textContent;
    taskText.dataset.truncateText = elements.inputElement.textContent;
    if (clonedTaskInToolbar) {
      clonedTaskInToolbar.textContent = elements.inputElement.textContent;
      clonedTaskInToolbar.dataset.truncateText =
        elements.inputElement.textContent;
    }

    updateAllRepresentationOfEditedTask(
      taskId,
      appStateUi.taskObjectToEdit.text,
      "taskText",
    );
  }

  updateEditedTask();
  cleanupEditUi(toolbar, event);
};

export const saveEditedTaskDescription = (toolbar, event) => {
  const repetitiveEls = getRepetitiveElements(toolbar);
  const mainTaskDescription = repetitiveEls.taskItemDescription;
  const toolbarTaskDescription = repetitiveEls.description;
  const clonedDesInToolbar =
    repetitiveEls.clonedTaskInToolbar?.nextElementSibling;
  const taskId = repetitiveEls.id;

  if (!toolbarTaskDescription || !mainTaskDescription) return;

  if (elements.inputElement.textContent.trim() === "") {
    mainTaskDescription.textContent = appStateUi.taskObjectToEdit.description;
    mainTaskDescription.dataset.truncateText =
      appStateUi.taskObjectToEdit.description;
    toolbarTaskDescription.textContent =
      appStateUi.taskObjectToEdit.description;

    updateAllRepresentationOfEditedTask(
      taskId,
      appStateUi.taskObjectToEdit.description,
      "description",
    );
  } else if (mainTaskDescription && toolbarTaskDescription) {
    mainTaskDescription.textContent = elements.inputElement.textContent;
    toolbarTaskDescription.textContent = elements.inputElement.textContent;
    appStateUi.taskObjectToEdit.description = elements.inputElement.textContent;
    mainTaskDescription.dataset.truncateText =
      elements.inputElement.textContent;

    if (clonedDesInToolbar) {
      clonedDesInToolbar.textContent = elements.inputElement.textContent;
      clonedDesInToolbar.dataset.truncateText =
        elements.inputElement.textContent;
    }

    updateAllRepresentationOfEditedTask(
      taskId,
      elements.inputElement.textContent,
      "description",
    );
  }
  updateEditedTask();
  cleanupDescriptionUi(toolbar, event);
};
