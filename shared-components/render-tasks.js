import {
  ACTIONS,
  ATTR,
  CHECK_STATES,
  CLOSED,
  DUE_DATE_STATES,
  HIDDEN,
} from "../constants/todo-constants.js";
import { elements } from "../todos-controller/todos-controller.js";
import { daysOfWeek, months } from "./costume-calendar/create-calendar.js";
import { format24HourTime } from "./costume-calendar/prepare-date-editor.js";

export const activeUlId = {
  ul: "default",
};

export const createdAt = (task) => {
  let now = Date.now();
  let createdOrCompletedAt = task.createdAt || task.completedAt;
  const msDifference = now - createdOrCompletedAt;

  const days = msDifference / 86400000;
  const roundDays = Math.floor(days);

  const getDaysRemainder = msDifference % 86400000;
  const hours = Math.floor(getDaysRemainder / 3600000);

  const getHoursRemainder = msDifference % 3600000;
  const minutes = Math.floor(getHoursRemainder / 60000);

  let timeAgo = "";

  // Choose which time unit to display based on the elapsed time
  if (roundDays >= 1) {
    timeAgo =
      roundDays === 1
        ? `added ${roundDays} day ago`
        : `added ${roundDays} days ago`;
  } else if (hours >= 1) {
    timeAgo =
      hours === 1 ? `added ${hours} hour ago` : `added ${hours} hours ago`;
  } else if (minutes >= 1) {
    timeAgo =
      minutes === 1
        ? `added ${minutes} minute ago`
        : `added ${minutes} minutes ago`;
  } else {
    timeAgo = "just added";
  }

  return timeAgo;
};

const formatExactDate = (timestamp) => {
  return new Date(timestamp).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatTaskDueDate = (task) => {
  if (!task.dueDate) return "";

  const dueDate = new Date(task.dueDate);

  const time = task.hasTime
    ? format24HourTime(dueDate.getHours(), dueDate.getMinutes())
    : "";

  const currentYear = new Date().getFullYear();

  return `${daysOfWeek[dueDate.getDay()]}, ${
    months[dueDate.getMonth()]
  } ${dueDate.getDate()} ${
    dueDate.getFullYear() === currentYear ? "" : dueDate.getFullYear()
  } ${time}`;
};

const getDueDateStateAttribute = (task) => {
  const now = Date.now();

  if (task.dueDate === null) return `${CHECK_STATES.TASK_OVERdUE}=""`;
  else if (now < task.dueDate) {
    return `${CHECK_STATES.TASK_OVERdUE}="${DUE_DATE_STATES.UPCOMING}"`;
  } else if (now > task.dueDate) {
    return `${CHECK_STATES.TASK_OVERdUE}="${DUE_DATE_STATES.OVERDUE}"`;
  }
};

const setAttributes = (element, attribute) => {
  const [attributeName, itsValue] = attribute.split("=");

  element.setAttribute(attributeName, itsValue.slice(1, -1));
};

const createMoreOptions = (task) => {
  const fragment = document.createDocumentFragment();

  // Date
  const taskDateContainer = document.createElement("li");
  taskDateContainer.classList.add("task__date");

  const taskDateEl = document.createElement("span");

  taskDateEl.textContent = task.isCompleted
    ? `${createdAt(task)} on ${formatExactDate(task.completedAt)}`
    : `${createdAt(task)} on ${formatExactDate(task.createdAt)}`;

  taskDateContainer.appendChild(taskDateEl);

  // Edit
  const editContainerEl = document.createElement("li");
  editContainerEl.classList.add("task__edit");
  editContainerEl.dataset.id = task.id;

  const editBtnEl = document.createElement("button");
  editBtnEl.classList.add(
    "task__edit-action",
    "button-reset",
    "fs",
    "cursor",
    "hover",
  );

  editBtnEl.dataset.id = task.id;
  editBtnEl.setAttribute("aria-label", "Edit your task");

  setAttributes(editBtnEl, ACTIONS.EDIT);

  const editIcon = document.createElement("i");
  editIcon.className = "fa-solid fa-pen-to-square";

  editBtnEl.append(editIcon, " Edit");
  editContainerEl.appendChild(editBtnEl);

  // Duplicate
  const duplicationContainer = document.createElement("li");
  duplicationContainer.classList.add("task__duplication");
  duplicationContainer.dataset.id = task.id;

  const duplicationBtn = document.createElement("button");
  duplicationBtn.classList.add(
    "task__duplication-action",
    "button-reset",
    "fs",
    "cursor",
    "hover",
  );

  duplicationBtn.dataset.id = task.id;
  duplicationBtn.setAttribute("aria-label", "duplicate your task");

  setAttributes(duplicationBtn, ACTIONS.DUPLICATE);

  const duplicationIcon = document.createElement("i");
  duplicationIcon.className = "fa-solid fa-copy";

  duplicationBtn.append(duplicationIcon, " Duplicate");
  duplicationContainer.appendChild(duplicationBtn);

  // Hide completed subtasks
  const hideCompletedSubtaskEl = document.createElement("li");
  hideCompletedSubtaskEl.classList.add("task__hide-completed-subtask", "fs");

  const hideCompletedSubtaskBtn = document.createElement("button");
  hideCompletedSubtaskBtn.classList.add(
    "task__hide-completed-action",
    "button-reset",
    "fs",
    "cursor",
    "hover",
  );

  hideCompletedSubtaskBtn.dataset.id = task.id;
  hideCompletedSubtaskBtn.setAttribute(
    "aria-label",
    "mark your task as completed",
  );

  const hideCompletedIcon = document.createElement("i");
  hideCompletedIcon.className = "fa-solid fa-eye-slash";

  hideCompletedSubtaskBtn.append(hideCompletedIcon, " Hide completed subtasks");

  hideCompletedSubtaskEl.appendChild(hideCompletedSubtaskBtn);

  // Activity log
  const activityLogContaienrEl = document.createElement("li");
  activityLogContaienrEl.classList.add("task__activity-log", "fs");

  const activitiyLogBtn = document.createElement("button");
  activitiyLogBtn.classList.add(
    "task__activity-log-action",
    "button-reset",
    "fs",
    "cursor",
    "hover",
  );

  activitiyLogBtn.dataset.id = task.id;
  activitiyLogBtn.setAttribute(
    "aria-label",
    "see your recent acitvity (deleting, editing , completing them and so on)",
  );

  setAttributes(activitiyLogBtn, ACTIONS.ACTIVITY_LOG);

  const activityLogIcon = document.createElement("i");
  activityLogIcon.className = "fa-solid fa-clock-rotate-left";

  activitiyLogBtn.append(activityLogIcon, " Activity log");
  activityLogContaienrEl.appendChild(activitiyLogBtn);

  // Delete
  const deleteBtnContainer = document.createElement("li");
  deleteBtnContainer.classList.add("task__delete", "fs");
  deleteBtnContainer.dataset.id = task.id;

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add(
    "task__delete-action",
    "button-reset",
    "fs",
    "cursor",
    "hover",
  );

  deleteBtn.dataset.id = task.id;
  deleteBtn.setAttribute("aria-label", "delete your task");

  setAttributes(deleteBtn, ACTIONS.DELETE);

  const deleteIcon = document.createElement("i");
  deleteIcon.className = "fa-solid fa-trash";

  deleteBtn.append(deleteIcon, " Delete task");
  deleteBtnContainer.appendChild(deleteBtn);

  // Append all list items to the fragment
  fragment.append(
    taskDateContainer,
    editContainerEl,
    duplicationContainer,
    hideCompletedSubtaskEl,
    activityLogContaienrEl,
    deleteBtnContainer,
  );

  return fragment;
};

const createToolbar = (task) => {
  const closeToolbar = document.createElement("div");
  closeToolbar.classList.add("close-toolbar");
  setAttributes(closeToolbar, ACTIONS.CLOSE_TOOLBAR);

  const toolbarContainer = document.createElement("ul");
  toolbarContainer.classList.add(
    "task__toolbar-actions",
    "b-radius",
    "bg",
    "box-shadow",
    "pd",
  );

  toolbarContainer.setAttribute(ATTR.TASK_TOOLBAR, "");
  toolbarContainer.setAttribute(CHECK_STATES.TASK_TOOLBAR, CLOSED.TASK_TOOLBAR);

  const actionBtnContainer = document.createElement("li");
  actionBtnContainer.setAttribute(ATTR.ACTION_BUTTONS_CON, "");
  actionBtnContainer.setAttribute(
    CHECK_STATES.ACTION_BUTTONS_CONTAINER_STATE,
    HIDDEN.ACTION_BUTTONS_CON,
  );

  const exitEdit = document.createElement("button");
  exitEdit.classList.add("task__cancel-editing", "button-reset", "fs", "pd");
  exitEdit.setAttribute("aria-label", "cancel editing");
  exitEdit.setAttribute("title", "cancel editing");
  exitEdit.textContent = "< Edit task";
  setAttributes(exitEdit, ACTIONS.EXIT_EDIT);

  const saveEdit = document.createElement("button");
  saveEdit.classList.add("task__save-edited-task", "pd", "fs", "button-reset");
  saveEdit.setAttribute("aria-label", "save edited task");
  saveEdit.setAttribute("title", "save edited task");
  saveEdit.disabled = true;
  saveEdit.textContent = "Save";
  setAttributes(saveEdit, ACTIONS.SAVE_EDIT);

  actionBtnContainer.append(exitEdit, saveEdit);

  // inbox
  const inboxContainer = document.createElement("li");
  inboxContainer.classList.add("task__inbox", "flex-space-between");
  inboxContainer.setAttribute(ATTR.TASK_INBOX_CON, "");

  // Inbox button
  const inboxBtn = document.createElement("button");
  inboxBtn.classList.add(
    "task__inbox-btn",
    "button-reset",
    "cursor",
    "fs",
    "hover",
  );
  inboxBtn.setAttribute("aria-label", "close inbox");
  setAttributes(inboxBtn, ACTIONS.CLOSE_TOOLBAR);

  const inboxIcon = document.createElement("i");
  inboxIcon.className = "fa-solid fa-inbox";

  inboxBtn.append(inboxIcon, " inbox > ");

  // More options button
  const moreOptionsBtn = document.createElement("button");
  moreOptionsBtn.classList.add(
    "task__more-options",
    "button-reset",
    "cursor",
    "fs",
    "hover",
  );
  moreOptionsBtn.setAttribute("aria-label", "click to see more options");
  setAttributes(moreOptionsBtn, ACTIONS.OPEN_TOOLBAR_MENU);

  const moreOptionsIcon = document.createElement("i");
  moreOptionsIcon.className = "fa-solid fa-ellipsis-vertical";

  moreOptionsBtn.appendChild(moreOptionsIcon);

  const toolbarMenu = document.createElement("ul");
  toolbarMenu.classList.add("task__manu", "pd", "box-shodow", "b-radius", "bg");

  toolbarMenu.setAttribute(ATTR.TOOLBAR_MENU, "");
  toolbarMenu.setAttribute(CHECK_STATES.TOOLBAR_MENU, CLOSED.TASK_MENU);

  toolbarMenu.appendChild(createMoreOptions(task));

  inboxContainer.append(inboxBtn, moreOptionsBtn, toolbarMenu);

  // scrollabel area
  const scrollabelAreaContainer = document.createElement("li");

  const toolbarScrollableArea = document.createElement("ul");
  toolbarScrollableArea.classList.add("task__toolbar-scrollable-area");

  scrollabelAreaContainer.appendChild(toolbarScrollableArea);

  const taskInfoContainer = document.createElement("li");

  taskInfoContainer.classList.add("task__toolbar-list-item", "flex", "pd");

  const taskCheckbox = document.createElement("input");

  taskCheckbox.type = "checkbox";
  taskCheckbox.dataset.id = task.id;

  taskCheckbox.classList.add(
    task.isCompleted
      ? "task__toolbar-completed-task-checkbox"
      : "task__toolbar-task-checkbox",
    "check-layout",
  );

  setAttributes(
    taskCheckbox,
    task.isCompleted ? ACTIONS.UNCOMPLETE_TASK : ACTIONS.COMPLETE_TASK,
  );

  taskCheckbox.checked = task.isCompleted;

  const taskTextEl = document.createElement("p");

  taskTextEl.classList.add("task__toolbar-task-text", "word-wrap");

  taskTextEl.setAttribute(ATTR.TASK_TEXT, "");
  taskTextEl.dataset.truncateText = task.text;
  taskTextEl.textContent = task.text;

  const importantBtn = document.createElement("button");

  importantBtn.classList.add(
    "task__toolbar-important",
    "button-reset",
    "cursor",
  );

  importantBtn.setAttribute("aria-label", "mark you task aas important");

  setAttributes(importantBtn, ACTIONS.IMPORTANT_TASK);

  const importantIcon = document.createElement("i");
  importantIcon.className = "fa-regular fa-star";

  importantBtn.appendChild(importantIcon);

  taskInfoContainer.append(taskCheckbox, taskTextEl, importantBtn);

  toolbarScrollableArea.appendChild(taskInfoContainer);

  const taskDescriptionContainer = document.createElement("li");
  taskDescriptionContainer.classList.add("task__toolbar--description");

  const taskDescriptionEl = document.createElement("p");

  taskDescriptionEl.classList.add(
    "task__toolbar-description-text",
    "word-wrap",
    "color",
  );

  taskDescriptionEl.setAttribute(ATTR.TASK_DESCRIPTION, "");

  taskDescriptionEl.dataset.truncateText = task.description || "";
  taskDescriptionEl.textContent = task.description || "";

  taskDescriptionContainer.appendChild(taskDescriptionEl);

  toolbarScrollableArea.appendChild(taskDescriptionContainer);

  const taskDateContainer = document.createElement("li");

  taskDateContainer.classList.add("task__date");

  taskDateContainer.setAttribute(ATTR.TASK_DATE_BTN_CON, "");

  const setDueDateBtn = document.createElement("button");

  setDueDateBtn.classList.add(
    "task__set-due-date",
    "fs",
    "button-reset",
    "cursor",
  );

  setAttributes(setDueDateBtn, getDueDateStateAttribute(task));
  setAttributes(setDueDateBtn, ACTIONS.TASK_DATE);

  setDueDateBtn.setAttribute("aria-label", "set due date");
  setDueDateBtn.dataset.id = task.id;

  const calendarIcon = document.createElement("i");

  calendarIcon.className = "fa fa-calendar";
  calendarIcon.setAttribute("aria-hidden", "true");

  if (task.dueDate === null) {
    setDueDateBtn.append(calendarIcon, " Date");
  } else {
    setDueDateBtn.append(calendarIcon, formatTaskDueDate(task));
  }

  taskDateContainer.appendChild(setDueDateBtn);

  toolbarScrollableArea.appendChild(taskDateContainer);

  const otherActionsContainer = document.createElement("li");

  otherActionsContainer.classList.add("task__other-actions");

  const otherActionsList = document.createElement("ul");

  otherActionsList.classList.add(
    "task__other-actions-list",
    "flex",
    "overflow",
  );

  otherActionsList.setAttribute(ATTR.OTHER_ACTIONS, "");

  otherActionsContainer.appendChild(otherActionsList);

  toolbarScrollableArea.appendChild(otherActionsContainer);

  const deadlineContainer = document.createElement("li");

  deadlineContainer.classList.add("task__toolbar-deadline", "cursor", "hover");

  const deadlineBtn = document.createElement("button");

  deadlineBtn.classList.add(
    "task__deadline",
    "button-reset",
    "flex",
    "pd",
    "fs",
    "cursor",
  );

  deadlineBtn.dataset.id = task.id;

  deadlineBtn.setAttribute("aria-label", "specify a deadline for your task");

  setAttributes(deadlineBtn, ACTIONS.DEADLINE);

  const deadlineIcon = document.createElement("i");
  deadlineIcon.className = "fa-solid fa-calendar-days";

  deadlineBtn.append(deadlineIcon, " Deadline");

  deadlineContainer.appendChild(deadlineBtn);

  otherActionsList.appendChild(deadlineContainer);

  // Priority
  const priorityContainer = document.createElement("li");

  priorityContainer.classList.add("task__toolbar-priority", "cursor", "hover");

  const priorityBtn = document.createElement("button");

  priorityBtn.classList.add(
    "task__toolbar-priority-action",
    "button-reset",
    "flex",
    "fs",
    "pd",
    "cursor",
  );

  priorityBtn.setAttribute("aria-label", "specify your task priority");

  priorityBtn.dataset.id = task.id;

  setAttributes(priorityBtn, ACTIONS.PROIORITY);

  const priorityIcon = document.createElement("i");
  priorityIcon.className = "fa-solid fa-flag";

  priorityBtn.append(priorityIcon, " Priority");

  priorityContainer.appendChild(priorityBtn);

  // Label
  const labelContainer = document.createElement("li");

  labelContainer.classList.add("task__toolbar-label", "cursor", "hover");

  const labelBtn = document.createElement("button");

  labelBtn.classList.add(
    "task__toolbar-label-action",
    "button-reset",
    "flex",
    "fs",
    "pd",
    "cursor",
  );

  labelBtn.dataset.id = task.id;

  labelBtn.setAttribute("aria-label", "label your task");

  setAttributes(labelBtn, ACTIONS.LABEL);

  const labelIcon = document.createElement("i");
  labelIcon.className = "fa-solid fa-tag";

  labelBtn.append(labelIcon, " Label");

  labelContainer.appendChild(labelBtn);

  // Append both items
  otherActionsList.append(priorityContainer, labelContainer);

  // Reminder
  const reminderContainer = document.createElement("li");

  reminderContainer.classList.add("task__toolbar-reminder", "cursor", "hover");

  const reminderBtn = document.createElement("button");

  reminderBtn.classList.add(
    "task__toolbar-reminder-action",
    "button-reset",
    "flex",
    "fs",
    "pd",
    "cursor",
  );

  reminderBtn.setAttribute("aria-label", "Set a reminder on your task");

  reminderBtn.dataset.id = task.id;

  setAttributes(reminderBtn, ACTIONS.TASK_REMINDER);

  const reminderIcon = document.createElement("i");
  reminderIcon.className = "fa-solid fa-bell";

  reminderBtn.append(reminderIcon, " Reminder");

  reminderContainer.appendChild(reminderBtn);

  // Location
  const locationContainer = document.createElement("li");

  locationContainer.classList.add("task__toolbar-location", "cursor", "hover");

  const locationBtn = document.createElement("button");

  locationBtn.classList.add(
    "task__toolbar-location-action",
    "button-reset",
    "flex",
    "fs",
    "pd",
    "cursor",
  );

  locationBtn.setAttribute("aria-label", "specify your task location");

  locationBtn.dataset.id = task.id;

  setAttributes(locationBtn, ACTIONS.LOCATION);

  const locationIcon = document.createElement("i");
  locationIcon.className = "fa-solid fa-location-dot";

  locationBtn.append(locationIcon, " Location");

  locationContainer.appendChild(locationBtn);

  // Append both items
  otherActionsList.append(reminderContainer, locationContainer);

  // Description
  const descriptionContainer = document.createElement("li");

  descriptionContainer.classList.add(
    "task__toolbar-description",
    "cursor",
    "hover",
  );

  descriptionContainer.dataset.id = task.id;

  const descriptionBtn = document.createElement("button");

  descriptionBtn.classList.add(
    "task__toolbar-description-action",
    "button-reset",
    "flex",
    "fs",
    "pd",
    "cursor",
  );

  descriptionBtn.setAttribute("aria-label", "write your task a description");

  descriptionBtn.dataset.id = task.id;

  setAttributes(descriptionBtn, ACTIONS.DESCRIPTION);

  const descriptionIcon = document.createElement("i");
  descriptionIcon.className = "fa-solid fa-align-left";

  descriptionBtn.append(descriptionIcon, " Description");

  descriptionContainer.appendChild(descriptionBtn);

  // Move to
  const moveToContainer = document.createElement("li");

  moveToContainer.classList.add("task__toolbar-move-to", "cursor", "hover");

  const moveToBtn = document.createElement("button");

  moveToBtn.classList.add(
    "task__toolbar-move-to-action",
    "button-reset",
    "flex",
    "fs",
    "pd",
    "cursor",
  );

  moveToBtn.setAttribute(
    "aria-label",
    "move your task to the other categories",
  );

  moveToBtn.dataset.id = task.id;

  setAttributes(moveToBtn, ACTIONS.MOVE_TASK);

  const moveToIcon = document.createElement("i");
  moveToIcon.className = "fa-solid fa-arrows-up-down-left-right";

  moveToBtn.append(moveToIcon, " Move to");

  moveToContainer.appendChild(moveToBtn);

  // Append both items
  otherActionsList.append(descriptionContainer, moveToContainer);

  const subtasksDetails = document.createElement("details");

  setAttributes(subtasksDetails, ACTIONS.TOOLBAR_SUBTASKS_TOGGLER);

  subtasksDetails.setAttribute(
    CHECK_STATES.TOOLBAR_SUBTASK_TOGGLER,
    HIDDEN.SUBTASK_TOGGLER,
  );

  const subtasksSummary = document.createElement("summary");
  subtasksSummary.textContent = "sub-task";

  const subtasksContainer = document.createElement("ul");

  subtasksContainer.classList.add("task__subtasks-container");

  subtasksContainer.dataset.id = task.id;

  subtasksContainer.setAttribute(ATTR.SUBTASKS_CONTAINER, "");

  subtasksDetails.append(subtasksSummary, subtasksContainer);

  toolbarScrollableArea.appendChild(subtasksDetails);

  const addSubtaskContainer = document.createElement("li");

  addSubtaskContainer.classList.add("task__toolbar-subtask");

  addSubtaskContainer.setAttribute(ATTR.SUB_TASK_CON, "");

  addSubtaskContainer.dataset.id = task.id;

  const addSubtaskBtn = document.createElement("button");

  addSubtaskBtn.classList.add(
    "task__toolbar-subtask-action",
    "button-reset",
    "fs",
    "cursor",
    "hover",
  );

  addSubtaskBtn.setAttribute("aria-label", "add a subtask");

  addSubtaskBtn.dataset.id = task.id;

  setAttributes(addSubtaskBtn, ACTIONS.SUB_TASK);

  addSubtaskBtn.textContent = "+  add sub-task";

  addSubtaskContainer.appendChild(addSubtaskBtn);

  toolbarScrollableArea.appendChild(addSubtaskContainer);

  // rest
  const taskCommentContainer = document.createElement("li");

  taskCommentContainer.classList.add(
    "task__toolbar-comment",
    "flex-space-between",
    "bg-grey",
    "radius",
    "pd",
  );

  taskCommentContainer.setAttribute(ATTR.TASK_COMMENT_CON, "");

  // Comment area
  const taskCommentAction = document.createElement("div");

  taskCommentAction.classList.add("task__toolbar-comment-action");

  taskCommentAction.dataset.id = task.id;
  taskCommentAction.tabIndex = 0;

  taskCommentAction.setAttribute(
    "aria-label",
    "enter a comment in input field",
  );

  taskCommentAction.setAttribute("role", "textbox");
  taskCommentAction.setAttribute("aria-multiline", "true");
  taskCommentAction.dataset.placeholder = "Enter a comment";

  taskCommentAction.textContent = "add a comment";

  // Attachment label
  const attachmentLabel = document.createElement("label");

  attachmentLabel.classList.add("cursor");
  attachmentLabel.htmlFor = "file";

  const attachmentIcon = document.createElement("i");
  attachmentIcon.className = "fa-solid fa-paperclip";

  attachmentLabel.appendChild(attachmentIcon);

  // File input
  const commentFileInput = document.createElement("input");

  commentFileInput.type = "file";
  commentFileInput.id = "file";

  commentFileInput.classList.add("task__toolbar-comment-file-input", "hidden");

  commentFileInput.dataset.id = task.id;

  // Assemble the comment section
  taskCommentContainer.append(
    taskCommentAction,
    attachmentLabel,
    commentFileInput,
  );

  const toolbarFragment = document.createDocumentFragment();

  toolbarContainer.append(
    actionBtnContainer,
    inboxContainer,
    scrollabelAreaContainer,
    taskCommentContainer,
  );

  toolbarFragment.append(closeToolbar, toolbarContainer);

  return toolbarFragment;
};

const clearListContainer = (task) => {
  const listContainer = document.querySelector(`
    [${ATTR.DEFAULT_LIST}][data-id="${activeUlId.ul}"]`);
  // since we're checking the length of the task after a task is added we check if the lenght is 1
  const isThereTask = task.length === 1;
  if (isThereTask) {
    listContainer.textContent = "";
  }
  return listContainer;
};

export const highlightSearchMatches = (text, query) => {
  const normalizedText = text.toLowerCase();
  const normalizedQuery = query.toLowerCase().trim();

  const fragment = document.createDocumentFragment();

  if (!normalizedQuery) {
    fragment.append(document.createTextNode(text));
    return fragment;
  }

  let cursor = 0;

  let matchIndex = normalizedText.indexOf(normalizedQuery, cursor);

  while (matchIndex !== -1) {
    const matchEndIndex = matchIndex + normalizedQuery.length;

    fragment.append(document.createTextNode(text.slice(cursor, matchIndex)));

    const mark = document.createElement("mark");

    mark.textContent = text.slice(matchIndex, matchEndIndex);

    fragment.append(mark);

    cursor = matchEndIndex;

    matchIndex = normalizedText.indexOf(normalizedQuery, cursor);
  }

  fragment.append(document.createTextNode(text.slice(cursor)));

  return fragment;
};

export const renderTask = (task, operationType) => {
  const taskContainer = document.createElement("li");

  taskContainer.classList.add("task");

  taskContainer.draggable = true;
  taskContainer.dataset.id = task.id;
  taskContainer.dataset.isCompleted = task.isCompleted;

  taskContainer.setAttribute(ATTR.TASK_ITEM, "");

  // Main task container
  const taskContentContainer = document.createElement("ul");

  taskContentContainer.classList.add("task__container");

  // Main task information
  const taskInfoContainer = document.createElement("li");

  taskInfoContainer.classList.add("task__item", "flex-space-between");

  // Input and text group
  const groupInputAndText = document.createElement("div");

  groupInputAndText.classList.add("group-input-and-text", "flex");

  groupInputAndText.setAttribute(ATTR.SUBTASK_INDENT, "");

  const mainTaskCheckbox = document.createElement("input");

  mainTaskCheckbox.type = "checkbox";
  mainTaskCheckbox.dataset.id = task.id;

  mainTaskCheckbox.classList.add(
    task.isCompleted
      ? "task__completed-main-task-checkbox"
      : "task__main-task-checkbox",
    "check-layout",
  );

  setAttributes(
    mainTaskCheckbox,
    task.isCompleted ? ACTIONS.UNCOMPLETE_TASK : ACTIONS.COMPLETE_TASK,
  );

  mainTaskCheckbox.checked = task.isCompleted;

  const taskTextContainer = document.createElement("div");

  taskTextContainer.classList.add("task__wrap-task-and-description");

  // Task text
  const taskTextEl = document.createElement("p");

  taskTextEl.classList.add("task__text", "word-wrap");

  taskTextEl.setAttribute(ATTR.MAIN_TASK_TEXT, "");

  taskTextEl.dataset.truncateText = task.text;
  taskTextEl.append(
    operationType === "search"
      ? highlightSearchMatches(task.text, elements.inputElement.textContent)
      : document.createTextNode(task.text),
  );
  // Task description
  const taskDescriptionEl = document.createElement("p");

  taskDescriptionEl.classList.add("task__description", "color", "word-wrap");

  taskDescriptionEl.setAttribute(ATTR.MAIN_TASK_DESCRIPTION, "");

  const taskDescription = task.description || "";
  taskDescriptionEl.dataset.truncateText = task.description || "";
  taskDescriptionEl.append(
    operationType === "search"
      ? highlightSearchMatches(
          taskDescription,
          elements.inputElement.textContent,
        )
      : document.createTextNode(taskDescription),
  );

  // Visible due date
  const visibleDueDate = document.createElement("p");

  visibleDueDate.classList.add("task__visible-due-date");

  visibleDueDate.dataset.id = task.id;

  visibleDueDate.setAttribute(ATTR.VISIBLE_DUE_DATE, "");
  setAttributes(visibleDueDate, getDueDateStateAttribute(task));

  taskTextContainer.append(taskTextEl, taskDescriptionEl, visibleDueDate);

  if (task.dueDate) {
    const calendarIcon = document.createElement("i");

    calendarIcon.className = "fa fa-calendar";
    calendarIcon.setAttribute("aria-hidden", "true");

    visibleDueDate.append(calendarIcon, ` ${formatTaskDueDate(task)}`);
  }

  groupInputAndText.append(mainTaskCheckbox, taskTextContainer);

  taskInfoContainer.appendChild(groupInputAndText);

  const taskActionsContainer = document.createElement("div");

  taskActionsContainer.classList.add("task__actions");

  taskActionsContainer.setAttribute(ATTR.MAIN_SUBTASK_TOGGLER_CONTAINER, "");

  // Important button
  const importantTaskBtn = document.createElement("button");

  importantTaskBtn.classList.add("task__important", "button-reset", "cursor");

  importantTaskBtn.setAttribute("title", "mark your tasks as important");

  importantTaskBtn.setAttribute(
    "aria-label",
    "mark your active task as important",
  );

  importantTaskBtn.dataset.id = task.id;

  setAttributes(importantTaskBtn, ACTIONS.IMPORTANT_TASK);

  const importantTaskIcon = document.createElement("i");

  importantTaskIcon.className = "fa-regular fa-star";

  importantTaskBtn.appendChild(importantTaskIcon);

  // Subtasks toggler button
  const subtasksTogglerBtn = document.createElement("button");

  subtasksTogglerBtn.classList.add(
    "task__subtasks_toggler",
    "button-reset",
    "cursor",
  );

  subtasksTogglerBtn.setAttribute("aria-label", "hide or show subtasks");

  subtasksTogglerBtn.dataset.id = task.id;

  subtasksTogglerBtn.setAttribute("title", "show or hide subtasks");

  setAttributes(subtasksTogglerBtn, ACTIONS.SUBTASK_TOGGLER);

  subtasksTogglerBtn.setAttribute(
    CHECK_STATES.MAIN_SUBTASK_TOGGLER,
    HIDDEN.SUBTASK_TOGGLER,
  );
  const subtasksTogglerIcon = document.createElement("i");

  subtasksTogglerIcon.className = "fas fa-chevron-down";

  subtasksTogglerIcon.setAttribute("aria-hidden", "true");

  subtasksTogglerBtn.appendChild(subtasksTogglerIcon);

  // Assemble the actions
  taskActionsContainer.append(importantTaskBtn, subtasksTogglerBtn);

  taskInfoContainer.appendChild(taskActionsContainer);

  const taskToolbarContainer = document.createElement("li");

  taskToolbarContainer.classList.add("task__toolbar", "bg");

  taskToolbarContainer.appendChild(createToolbar(task));

  taskContentContainer.append(taskInfoContainer, taskToolbarContainer);

  taskContainer.appendChild(taskContentContainer);

  return taskContainer;
};

export const renderTasks = (task, eachTask) => {
  const listContainer = clearListContainer(task);

  if (!listContainer) return;

  if (task.length === 0 || eachTask === undefined) return;

  const list = renderTask(eachTask);

  listContainer.prepend(list);
};
