import { appStateUi } from "../../todo-states/states.js";

const parseDateString = (dateString) => {
  if (!dateString) return "";

  const match = dateString
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/);

  if (!match) return null;

  const [, yearStr, monthStr, dayStr, hourStr, minuteStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const hasTime = hourStr !== undefined;
  appStateUi.hasTime = hasTime;

  const hour = hasTime ? Number(hourStr) : 23;
  const minute = hasTime ? Number(minuteStr) : 59;

  const parsedDate = new Date(year, month - 1, day, hour, minute);

  // Validate that the date is real
  if (
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day ||
    parsedDate.getHours() !== hour ||
    parsedDate.getMinutes() !== minute
  ) {
    return null;
  }

  return parsedDate;
};

export const parseUserCommand = (rawInput) => {
  const trimmedInput = rawInput.trim();
  if (!trimmedInput) return null;

  const tokens = [...trimmedInput.matchAll(/\S+/g)];

  const commandName = tokens[0]?.[0] || "";
  const operation = tokens[1]?.[0] || "";
  const option = tokens[2]?.[0] || "";

  const thirdToken = tokens[2];

  const payloadStart = thirdToken
    ? thirdToken.index + thirdToken[0].length
    : trimmedInput.length;

  const payload = trimmedInput.slice(payloadStart).trim();

  const [taskText = "", description = "", datePart = ""] = payload
    .split(";")
    .map((part) => part.trim());

  let date = null;
  if (option === "-ts" || option === "--task--section") {
    date = datePart; // keep as string for sections
  } else {
    date = parseDateString(datePart);
  }

  return {
    commandName,
    operation,
    option,
    taskText,
    description,
    date,
    rawInput: trimmedInput,
  };
};
