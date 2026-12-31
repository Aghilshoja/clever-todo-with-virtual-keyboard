import { ATTR } from "../../constants/todo-constants.js";
import { virtualKeyboard } from "../../keyboard-controler/keyboard-controler.js";
import { updateTextEditor } from "../../keyboard-view/keyboard-caret-positioning.js";
import { ensureCaret } from "../../keyboard-view/keyboard-input-caret.js";
import { elements, lists } from "../../todos-controller/todos-controller.js";
import { handleTaskCharacterLimit } from "../handle-task-character-limit.js";
import { createdAt } from "../render-tasks.js";
import { saveInputText } from "../save-drafted-text-input-to-local-storage.js";
import { appStateUi } from "../todo-states/states.js";

const resetInputEditor = () => {
  const caret = ensureCaret(elements.inputElement);
  virtualKeyboard.caretManeger.text = "";
  virtualKeyboard.caretManeger.caretPosition = 0;
  updateTextEditor(elements.inputElement, caret);
};

const getLastCommandLineElement = () => {
  return (
    document.querySelector(
      `[${ATTR.COMMAND_LINE}][data-command-line-id="${appStateUi.commandLineInfo?.id}"]`,
    ) || null
  );
};

const buildACodeElement = () => document.createElement("code");

const renderHelpOutput = () => {
  const help = document.createElement("div");
  help.className = "clever-help";

  // Header
  const heading = document.createElement("h1");
  heading.textContent = "clever — terminal commands";

  const instructions = document.createElement("p");

  const codeExample = buildACodeElement();
  codeExample.textContent = ";";

  instructions.append(
    "Run any command below. Arguments are separated by",
    codeExample,
  );

  const header = document.createElement("div");
  header.className = "clever-help__header";
  header.append(heading, instructions);
  help.appendChild(header);

  // Sections: [title, [commands]]
  // Each command: { usage, description }
  const sections = [
    {
      title: "add — create tasks, descriptions, subtasks",
      commands: [
        {
          usage:
            "clever add -t | --task &lt;task text&gt;; &lt;description&gt;; &lt;date&gt;",
          description: "Add a task with text, description, and date.",
        },
        {
          usage:
            "clever add -d | --description &lt;taskId&gt;; &lt;description text&gt;",
          description: "Add a description to an existing task.",
        },
        {
          usage:
            "clever add -ts | --task--section &lt;section id&gt;; &lt;task text&gt;; &lt;description &gt;",
          description: "Add a task to a section.",
        },
        {
          usage:
            "clever add -sub | --subtask &lt;taskId&gt;; &lt;task text&gt;",
          description: "Add a subtask under an existing task or subtask.",
        },
      ],
    },
    {
      title: "delete — remove a task",
      commands: [
        {
          usage: "clever delete -t | --task &lt;taskId&gt;",
          description: "Delete the task with the given id.",
        },
      ],
    },
    {
      title: "complete / uncomplete — change task state",
      commands: [
        {
          usage: "clever complete &lt;taskId&gt;",
          description: "Mark the task as completed.",
        },
        {
          usage: "clever uncomplete &lt;taskId&gt;",
          description: "Mark the task as not completed.",
        },
      ],
    },
    {
      title: "create — create a section",
      commands: [
        {
          usage:
            "clever create -s | --section &lt;task text&gt;; &lt;task description&gt;",
          description: "Create a section with a name and description.",
        },
      ],
    },
    {
      title: "log — show tasks",
      commands: [
        {
          usage: "clever log -dt | --default--task",
          description: "Log the default tasks in the terminal.",
        },
        {
          usage: "clever log -ts | --task--section",
          description: "Log the tasks in the sections.",
        },
      ],
    },
    {
      title: "history — show task history",
      commands: [
        {
          usage: "clever history added",
          description: "Show the tasks that were added.",
        },
        {
          usage: "clever history completed",
          description: "Show the tasks that were completed.",
        },
        {
          usage: "clever history deleted",
          description: "Show the tasks that were deleted.",
        },
      ],
    },
    {
      title: "undo — restore the last operation",
      commands: [
        {
          usage: "clever undo",
          description:
            "Undo the last operation on the task no id needed the last completion or uncompletion would get undone.",
        },
      ],
    },
    {
      title: "toggle — show / hide completed tasks",
      commands: [
        {
          usage: "clever toggle",
          description:
            "Show completed tasks if hidden, hide them if visible. No id needed.",
        },
      ],
    },
    {
      title: "toggle-subtask — show / hide subtasks",
      commands: [
        {
          usage: "clever toggle-subtask &lt;taskId&gt;",
          description:
            "Toggle subtask visibility under their parent, and update the chevron icon (▸ / ▾).",
        },
      ],
    },
    {
      title: "duplicate — copy a task",
      commands: [
        {
          usage: "clever duplicate &lt;taskId&gt;",
          description: "Duplicate the task with the given id.",
        },
      ],
    },
    {
      title: "clear — clear the terminal",
      commands: [
        { usage: "clever clear", description: "Clear the terminal output." },
      ],
    },
  ];

  // Build each section
  for (const section of sections) {
    const sectionEl = document.createElement("section");
    sectionEl.className = "clever-help__section";

    const titleEl = document.createElement("h2");
    titleEl.textContent = section.title;
    sectionEl.appendChild(titleEl);

    for (const command of section.commands) {
      const cmdEl = document.createElement("div");
      cmdEl.className = "clever-help__cmd";

      const usageEl = document.createElement("p");
      usageEl.className = "clever-help__usage";

      const codeExample = buildACodeElement();
      codeExample.textContent = `${command.usage}`;
      usageEl.appendChild(codeExample);
      cmdEl.appendChild(usageEl);

      const descEl = document.createElement("p");
      descEl.className = "clever-help__desc";
      descEl.textContent = command.description;

      cmdEl.appendChild(descEl);

      sectionEl.appendChild(cmdEl);
    }

    help.appendChild(sectionEl);
  }

  // Footer
  const footer = document.createElement("div");
  footer.className = "clever-help__footer";

  const commandInstruction = document.createElement("p");

  const semicolonCodeExample = buildACodeElement();
  semicolonCodeExample.textContent = ";";

  const commandLineCodeExample = buildACodeElement();
  commandLineCodeExample.textContent =
    "clever add -t Buy milk; for tomorrow; 2026-11-20";

  commandInstruction.append(
    "Arguments are separated by",
    semicolonCodeExample,
    "Example:",
    commandLineCodeExample,
  );

  footer.appendChild(commandInstruction);

  help.appendChild(footer);
  return help;
};

const createNewCommandLineElements = (message = "") => {
  const fragment = document.createElement("div");

  if (message) {
    const messageElement = document.createElement("p");
    messageElement.style.color = "white";
    messageElement.textContent = message;
    fragment.appendChild(messageElement);
  }

  const commandLine = document.createElement("div");
  commandLine.className = "command__line";
  commandLine.setAttribute(ATTR.COMMAND_LINE, "");
  commandLine.dataset.commandLineId = lists.default.generateId();
  appStateUi.commandLineInfo.id = commandLine.dataset.commandLineId;

  const terminalPrompt = document.createElement("span");
  terminalPrompt.textContent = "CTM/lists/default";
  terminalPrompt.classList.add("terminal__prompt");
  terminalPrompt.setAttribute(ATTR.TERMINAL_PROMPT, "");

  const terminalPath = document.createElement("span");
  terminalPath.textContent = "~ $";

  commandLine.append(terminalPrompt, terminalPath, elements.inputElement);

  fragment.appendChild(commandLine);
  return [...fragment.children];
};

const appendExecutedCommandToPreviousLine = () => {
  const previousCommandLine = getLastCommandLineElement();

  if (!previousCommandLine) return;

  const typedText = elements.inputElement.textContent.trim();
  if (!typedText) return;

  const [commandName, ...restOfCommand] = typedText.split(" ");

  const commandContainer = document.createElement("span");

  const commandNameElement = document.createElement("span");
  commandNameElement.textContent = commandName + " ";
  commandNameElement.style.color = "yellow";

  const argumentsElement = document.createElement("span");
  argumentsElement.textContent = restOfCommand.join(" ");

  commandContainer.append(commandNameElement, argumentsElement);
  previousCommandLine.appendChild(commandContainer);
};

const displayTasksInTerminal = (tasks, emptyMessage = "No tasks found") => {
  const lastCommandLine = getLastCommandLineElement();
  if (!lastCommandLine) return;

  if (!tasks || tasks.length === 0) {
    const emptyMessageElement = document.createElement("div");
    emptyMessageElement.className = "log-container";
    emptyMessageElement.textContent = emptyMessage;
    lastCommandLine.before(emptyMessageElement);
    return;
  }

  tasks.forEach((task) => {
    const taskContainer = document.createElement("div");
    taskContainer.className = "log-container";

    const taskTextElement = document.createElement("span");
    taskTextElement.textContent = task?.text ?? "";

    const taskIdElement = document.createElement("span");
    taskIdElement.textContent = task?.id ?? "";

    const createdAtElement = document.createElement("span");
    if (task?.id) {
      createdAtElement.textContent = createdAt(task);
    }

    taskContainer.append(taskTextElement, createdAtElement, taskIdElement);
    lastCommandLine.before(taskContainer);
  });
};

const insertContextMenuBeforeNewCommandLine = () => {
  const lastCommandlineEl = getLastCommandLineElement();
  if (lastCommandlineEl) {
    lastCommandlineEl.before(elements.contextMenu);
  }
};

const moveToNextCommandLine = (message = "") => {
  appendExecutedCommandToPreviousLine();
  elements.terminalBody.append(...createNewCommandLineElements(message));
  insertContextMenuBeforeNewCommandLine();
  resetInputEditor();
  elements.terminalContainer.scrollTop =
    elements.terminalContainer.scrollHeight;

  saveInputText();
  handleTaskCharacterLimit();
};

const clearEntireTerminal = () => {
  elements.terminalBody.textContent = "";
  elements.terminalBody.append(...createNewCommandLineElements(""));
  insertContextMenuBeforeNewCommandLine();
  resetInputEditor();
};

export {
  renderHelpOutput,
  moveToNextCommandLine,
  displayTasksInTerminal,
  clearEntireTerminal,
  appendExecutedCommandToPreviousLine,
};
