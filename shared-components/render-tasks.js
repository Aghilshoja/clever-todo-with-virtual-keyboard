import {
  ACTIONS,
  ATTR,
  CHECK_STATES,
  CLOSED,
  DUE_DATE_STATES,
  HIDDEN,
} from "../constants/todo-constants.js";
import { elements, lists } from "../todos-controller/todos-controller.js";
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
    ? `${format24HourTime(dueDate.getHours(), dueDate.getMinutes())}`
    : "";

  const currentYear = new Date().getFullYear();

  return `<i class="fa fa-calendar" aria-hidden="true"></i> ${daysOfWeek[dueDate.getDay()]}, ${
    months[dueDate.getMonth()]
  } ${dueDate.getDate()} ${dueDate.getFullYear() === currentYear ? "" : dueDate.getFullYear()} ${time}`;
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

const createMoreOptions = (task) => {
  const moreOptions = `
    <li class="task__date"><span>${task.isCompleted ? `${createdAt(task)} on ${formatExactDate(task.completedAt)}` : `${createdAt(task)} on ${formatExactDate(task.createdAt)}`}</span></li>
      <li class="task__edit" data-id="${task.id}">
      <button data-id="${task.id}" class="task__edit-action button-reset fs cursor hover" aria-label="Edit your task" ${ACTIONS.EDIT}><i class="fa-solid fa-pen-to-square"></i> Edit</button>
      </li>
      <li class="task__duplication" data-id="${task.id}">
      <button data-id="${task.id}" class="task__duplication-action button-reset fs cursor hover" aria-label="duplicate your task" ${ACTIONS.DUPLICATE}><i class="fa-solid fa-copy"></i> Duplicate</button>
      </li>
      <li class="task__hide-completed-subtask fs"><button data-id="${task.id}" class="task__hide-completed-action button-reset fs cursor hover" aria-label="mark your task as completed"><i class="fa-solid fa-eye-slash"></i> Hide completed subtasks</button>
      </li>
      <li class="task__activity-log fs"><button data-id="${task.id}" class="task__activity-log-action button-reset fs cursor hover" aria-label="see your recent acitvity (deleting, editing , completing them and so on)" ${ACTIONS.ACTIVITY_LOG}><i class="fa-solid fa-clock-rotate-left"></i> Activity log</button>
      </li>
      <li class="task__delete fs" data-id="${task.id}"><button data-id="${task.id}" class="task__delete-action button-reset fs cursor hover" aria-label="delete your task" ${ACTIONS.DELETE}><i class="fa-solid fa-trash"></i> Delete task</button>
      </li>
  `;
  return moreOptions;
};
const createToolbar = (task) => {
  const toolbar = `
    <div class="close-toolbar" ${ACTIONS.CLOSE_TOOLBAR}></div>
    <ul class="task__toolbar-actions b-radius bg box-shodow pd" ${ATTR.TASK_TOOLBAR} ${CHECK_STATES.TASK_TOOLBAR}='${CLOSED.TASK_TOOLBAR}'>
    <li class="task__action-buttons-container" ${ATTR.ACTION_BUTTONS_CON} ${CHECK_STATES.ACTION_BUTTONS_CONTAINER_STATE}='${HIDDEN.ACTION_BUTTONS_CON}'>
      <button
    class="task__cancel-editing button-reset fs pd"
    aria-label="cancel editing" ${ACTIONS.EXIT_EDIT}
  >
    < Edit task
  </button>
  <button
    class="task__save-edited-task pd fs button-reset"
    aria-label="save edited task" ${ACTIONS.SAVE_EDIT}
    disabled
  >
    Save
  </button>
    </li>
              <li class="task__inbox flex-space-between" ${ATTR.TASK_INBOX_CON}>
    <button class="task__inbox-btn button-reset cursor fs hover" aria-label="close inbox" ${ACTIONS.CLOSE_TOOLBAR}><i class="fa-solid fa-inbox"></i> inbox > </button>
    <button class="task__more-options button-reset cursor fs hover" aria-label="click to see more options" ${ACTIONS.OPEN_TOOLBAR_MENU}><i class="fa-solid fa-ellipsis-vertical"></i>
    </button>
      <ul class="task__manu  pd box-shodow b-radius bg" ${ATTR.TOOLBAR_MENU} ${CHECK_STATES.TOOLBAR_MENU}="${CLOSED.TASK_MENU}">${createMoreOptions(task)}</ul>
    </li>

    <li> 
    <ul class="task__toolbar-scrollable-area">
      <li class="task__toolbar-list-item flex pd">
          
    <input type="checkbox" data-id="${task.id}" class="${task.isCompleted ? `task__toolbar-completed-task-checkbox check-layout` : `task__toolbar-task-checkbox check-layout`}" ${task.isCompleted ? ACTIONS.UNCOMPLETE_TASK : ACTIONS.COMPLETE_TASK} ${task.isCompleted ? "checked" : ""}>
    <p class="task__toolbar-task-text word-wrap" ${ATTR.TASK_TEXT} data-truncate-text="${task.text}">${task.text}</p>
      <button class="task__toolbar-important button-reset cursor" aria-label='mark you task aas important' ${ACTIONS.IMPORTANT_TASK}><i class="fa-regular fa-star"></i></button>
    </li>
    <li class="task__toolbar--description">
      <p class="task__toolbar-description-text word-wrap color" ${ATTR.TASK_DESCRIPTION}  data-truncate-text="${task.description ? task.description : ""}">${task.description ? task.description : ""}</p>
    </li>
    <li class="task__date" ${ATTR.TASK_DATE_BTN_CON}>
    <button class="task__set-due-date fs button-reset cursor" ${getDueDateStateAttribute(task)}  ${ACTIONS.TASK_DATE} aria-label="set due date" data-id="${task.id}">${task.dueDate === null ? `<i class="fa fa-calendar" aria-hidden="true"></i>  Date` : formatTaskDueDate(task)}</button>
    </li>
    <li class="task__other-actions">
    <ul class="task__other-actions-list flex overflow" ${ATTR.OTHER_ACTIONS}>
    <li class="task__toolbar-deadline cursor hover"><button class="task__deadline button-reset flex pd fs cursor" data-id="${task.id}" aria-label="specify a deadline for your task" ${ACTIONS.DEADLINE}><i class="fa-solid fa-calendar-days"></i> Deadline</button>
    </li>
    <li class="task__toolbar-priority cursor hover"><button class="task__toolbar-priority-action button-reset flex fs pd cursor" aria-label="specify your task priority" data-id="${task.id}" ${ACTIONS.PROIORITY}><i class="fa-solid fa-flag"></i> Priority</button>
    </li>
    <li class="task__toolbar-label cursor hover"><button class="task__toolbar-label-action button-reset flex fs pd cursor" data-id="${task.id}" aria-label="label your task" ${ACTIONS.LABEL}><i class="fa-solid fa-tag"></i> Label</button>
    </li>
    <li class="task__toolbar-reminder cursor hover"><button class="task__toolbar-reminder-action button-reset flex fs pd cursor" aria-label="Set a reminder on your task" data-id="${task.id}" ${ACTIONS.TASK_REMINDER}><i class="fa-solid fa-bell"></i> Reminder</button>
    </li>
    <li class="task__toolbar-location cursor hover"><button class="task__toolbar-location-action button-reset flex fs pd cursor" aria-label="specify your task location" data-id="${task.id}" ${ACTIONS.LOCATION}><i class="fa-solid fa-location-dot"></i> Location</button>
    </li>
    <li class="task__toolbar-description cursor hover" data-id="${task.id}"><button class="task__toolbar-description-action button-reset flex fs pd cursor" aria-label="write your task a description" data-id="${task.id}" ${ACTIONS.DESCRIPTION}><i class="fa-solid fa-align-left"></i> Description</button>
    </li>
    <li class="task__toolbar-move-to cursor hover"><button class="task__toolbar-move-to-action button-reset flex fs pd cursor" aria-label="move your task to the other categories" data-id="${task.id}" ${ACTIONS.MOVE_TASK}><i class="fa-solid fa-arrows-up-down-left-right"></i> Move to</button>
    </li>
    </ul>
    </li>
    <details ${ACTIONS.TOOLBAR_SUBTASKS_TOGGLER} ${CHECK_STATES.TOOLBAR_SUBTASK_TOGGLER}="${HIDDEN.SUBTASK_TOGGLER}">
    <summary>sub-task</summary>
    <ul class="task__subtasks-container" data-id="${task.id}" ${ATTR.SUBTASKS_CONTAINER}></ul>
    </details>
    <li class="task__toolbar-subtask" ${ATTR.SUB_TASK_CON} data-id="${task.id}"><button class="task__toolbar-subtask-action button-reset fs cursor hover" aria-label="add a subtask" data-id="${task.id}" ${ACTIONS.SUB_TASK}>+  add sub-task</button>
    </li>
    </li>
    </li> 
    </ul>
    <li class="task__toolbar-comment flex-space-between bg-grey radius pd" ${ATTR.TASK_COMMENT_CON}>
    <div class="task__toolbar-comment-action" data-id="${task.id}"  tabindex="0"
      aria-label="enter a comment in input field"
      role="textbox"
      aria-multiline="true"
      data-placeholder="Enter a comment">add a comment</div>
      <label class="cursor" for="file"><i class="fa-solid fa-paperclip"></i></label>
      <input type="file" id="file" class="task__toolbar-comment-file-input hidden" data-id="${task.id}">
    </li>
    </ul>
  `;
  return toolbar;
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

  if (!normalizedQuery) return text;

  let result = "";
  let cursor = 0;

  let matchIndex = normalizedText.indexOf(normalizedQuery, cursor);

  while (matchIndex !== -1) {
    const matchEndIndex = matchIndex + normalizedQuery.length;

    result += text.slice(cursor, matchIndex);

    result += `<mark>${text.slice(matchIndex, matchEndIndex)}</mark>`;

    cursor = matchEndIndex;

    matchIndex = normalizedText.indexOf(normalizedQuery, cursor);
  }

  result += text.slice(cursor);

  return result;
};

export const renderTask = (task, operationType) => {
  const displayedTaskText =
    operationType === "search"
      ? highlightSearchMatches(task.text, elements.inputElement.textContent)
      : task.text;

  const taskDescription = task.description ? task.description : "";

  const displayTaskDescription =
    operationType === "search"
      ? highlightSearchMatches(
          taskDescription,
          elements.inputElement.textContent,
        )
      : taskDescription;

  const list = `
  <li class="task" draggable="true" data-id="${task.id}" ${ATTR.TASK_ITEM}  data-is-completed="${task.isCompleted}">
  <ul class="task__container">
  <li class="task__item flex-space-between">
  <div class="group-input-and-text flex" ${ATTR.SUBTASK_INDENT}>
  <input type="checkbox" data-id="${task.id}" class="${task.isCompleted ? `task__completed-main-task-checkbox check-layout` : `task__main-task-checkbox check-layout`}" ${task.isCompleted ? `${ACTIONS.UNCOMPLETE_TASK}` : `${ACTIONS.COMPLETE_TASK}`}  ${task.isCompleted ? "checked" : ""}>
    <div class="task__wrap-task-and-description">
    <p class="task__text word-wrap" ${ATTR.MAIN_TASK_TEXT} data-truncate-text="${task.text}">${displayedTaskText}</p>
    <p class="task__description color word-wrap" ${ATTR.MAIN_TASK_DESCRIPTION} data-truncate-text="${task.description ? task.description : ""}">${displayTaskDescription}</p>
    <p class="task__visible-due-date" data-id="${task.id}" ${ATTR.VISIBLE_DUE_DATE} ${getDueDateStateAttribute(task)}>${formatTaskDueDate(task)}</p>
    </div>
    </div>
    <div class='task__actions' ${ATTR.MAIN_SUBTASK_TOGGLER_CONTAINER}>
    <button class="task__important button-reset cursor" title="mark your tasks as important" aria-label="mark your active task as important" data-id="${task.id}" ${ACTIONS.IMPORTANT_TASK}><i class="fa-regular fa-star"></i></button>
    <button class="task__subtasks_toggler button-reset cursor" aria-label="hide or show subtasks" data-id="${task.id}" title="show or hide subtasks" ${ACTIONS.SUBTASK_TOGGLER} ${CHECK_STATES.MAIN_SUBTASK_TOGGLER}="${HIDDEN.SUBTASK_TOGGLER}"><i class="fas fa-chevron-down" aria-hidden="true"></i></button>
    </div>
    </li>
    <li class="task__toolbar bg">${createToolbar(task)}
    </li>
    </ul>
    </li>
    `;
  return list;
};

export const renderTasks = (task, eachTask) => {
  const listContainer = clearListContainer(task);
  if (!listContainer) return;
  if (task.length === 0 || eachTask === undefined) return;
  const list = renderTask(eachTask);

  listContainer.insertAdjacentHTML("afterbegin", list);
};
