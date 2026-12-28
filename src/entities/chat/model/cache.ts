import type {
  AssistantMessage,
  ChatMessage,
  ChatPermissionId,
  ChatSummary,
  ChatThread,
  FileEditDecision,
  UserAnswerItem,
  UserMessage,
} from "./types";

/** Добавляет реплику пользователя в чат и переводит статус в working. */
export function appendUserMessage(
  chat: ChatThread,
  message: UserMessage
): ChatThread {
  return {
    ...chat,
    status: "working",
    updatedAt: message.createdAt,
    messages: [...chat.messages, message],
  };
}

/** Добавляет ответ ассистента и вычисляет итоговый статус чата. */
export function appendAssistantMessage(
  chat: ChatThread,
  message: AssistantMessage
): ChatThread {
  const nextStatus =
    message.status === "writing"
      ? "working"
      : message.status === "error"
        ? "error"
        : message.ask?.status === "pending" ||
            message.confirm?.status === "pending"
          ? "waiting"
          : "idle";

  return {
    ...chat,
    status: nextStatus,
    updatedAt: message.createdAt,
    messages: [...chat.messages, message],
  };
}

/** Заменяет сообщение по id (например, при завершении стриминга или повторе). */
export function replaceMessageInChat(
  chat: ChatThread,
  messageId: string,
  updater: (message: ChatMessage) => ChatMessage
): ChatThread {
  let changed = false;
  const messages = chat.messages.map((msg) => {
    if (msg.id !== messageId) return msg;
    changed = true;
    return updater(msg);
  });
  return changed ? { ...chat, messages } : chat;
}

/** Закрывает карточку Ask в сообщении ассистента с ответами пользователя. */
export function resolveAskInChat(
  chat: ChatThread,
  messageId: string,
  answers: UserAnswerItem[],
  skipped: boolean,
  resolvedAt: string
): ChatThread {
  const updated = replaceMessageInChat(chat, messageId, (msg) => {
    if (msg.role !== "assistant" || !msg.ask) return msg;
    return {
      ...msg,
      ask: {
        ...msg.ask,
        status: skipped ? "skipped" : "answered",
        answers,
      },
    };
  });
  return {
    ...updated,
    status: "idle",
    updatedAt: resolvedAt,
  };
}

/** Выдаёт временное разрешение чату (повторная выдача обновляет область). */
export function grantChatPermission(
  chat: ChatThread,
  permissionId: ChatPermissionId,
  scope: "once" | "chat",
  grantedAt: string
): ChatThread {
  const withoutExisting = chat.temporaryPermissions.filter(
    (grant) => grant.permissionId !== permissionId
  );
  return {
    ...chat,
    temporaryPermissions: [
      ...withoutExisting,
      { permissionId, scope, grantedAt },
    ],
  };
}

/** Сбрасывает все временные разрешения текущего чата. */
export function resetChatPermissions(chat: ChatThread): ChatThread {
  if (chat.temporaryPermissions.length === 0) return chat;
  return {
    ...chat,
    temporaryPermissions: [],
  };
}

/** Фиксирует решение по карточке Confirm и при необходимости выдаёт временное право чату. */
export function resolveConfirmInChat(
  chat: ChatThread,
  messageId: string,
  decision: "allowed-once" | "allowed-chat" | "denied",
  decisionText: string,
  resolvedAt: string,
  note?: string
): ChatThread {
  let targetPermissionId: ChatPermissionId | null = null;

  const updated = replaceMessageInChat(chat, messageId, (msg) => {
    if (msg.role !== "assistant" || !msg.confirm) return msg;
    targetPermissionId = msg.confirm.permissionId;
    const nextLine = {
      id: `${msg.confirm.id}-decision`,
      text: decisionText,
      rejected: decision === "denied",
    };
    return {
      ...msg,
      confirm: {
        ...msg.confirm,
        status: decision,
        note,
      },
      decisionLines: [...(msg.decisionLines ?? []), nextLine],
    };
  });

  const withGrant =
    decision === "allowed-chat" && targetPermissionId !== null
      ? grantChatPermission(updated, targetPermissionId, "chat", resolvedAt)
      : updated;

  return {
    ...withGrant,
    status: "idle",
    updatedAt: resolvedAt,
  };
}

/** Устанавливает или сбрасывает (null) переопределение модели на уровне чата. */
export function setChatModelOverride(
  chat: ChatThread,
  modelId: string | null
): ChatThread {
  if (chat.modelOverride === modelId) return chat;
  return {
    ...chat,
    modelOverride: modelId,
  };
}

/** Обновляет статус правки файла (или всех файлов папки) внутри сообщения ассистента. */
export function updateFileEditDecision(
  chat: ChatThread,
  messageId: string,
  decision: FileEditDecision,
  fileId?: string
): ChatThread {
  return replaceMessageInChat(chat, messageId, (msg) => {
    if (msg.role !== "assistant" || !msg.fileEdits) return msg;
    if (msg.fileEdits.variant === "inline") {
      return {
        ...msg,
        fileEdits: {
          ...msg.fileEdits,
          status: decision === "applied" ? "applied" : "pending",
          statusLabel:
            decision === "applied"
              ? undefined
              : decision === "reverted"
                ? "Отклонено"
                : "Ждёт решения",
        },
      };
    }

    return {
      ...msg,
      fileEdits: {
        ...msg.fileEdits,
        files: msg.fileEdits.files.map((file) =>
          fileId === undefined || file.id === fileId
            ? { ...file, state: decision }
            : file
        ),
      },
    };
  });
}

/** Переименовывает чат в кэшированном списке чатов. */
export function renameChatInList(
  list: readonly ChatSummary[],
  chatId: string,
  title: string
): ChatSummary[] {
  const trimmed = title.trim();
  if (!trimmed) return [...list];
  return list.map((item) =>
    item.id === chatId ? { ...item, title: trimmed } : item
  );
}

/** Удаляет чат из кэшированного списка чатов. */
export function removeChatFromList(
  list: readonly ChatSummary[],
  chatId: string
): ChatSummary[] {
  return list.filter((item) => item.id !== chatId);
}

/** Заменяет временный идентификатор чата на серверный без дубликатов. */
export function replaceChatIdInList(
  list: readonly ChatSummary[],
  oldId: string,
  newId: string
): ChatSummary[] {
  const seen = new Set<string>();
  const result: ChatSummary[] = [];
  for (const item of list) {
    const nextId = item.id === oldId ? newId : item.id;
    if (seen.has(nextId)) continue;
    seen.add(nextId);
    result.push(item.id === oldId ? { ...item, id: newId } : item);
  }
  return result;
}

/** Добавляет или обновляет сводку чата в начале списка. */
export function upsertChatSummary(
  list: readonly ChatSummary[],
  summary: ChatSummary
): ChatSummary[] {
  const rest = list.filter((item) => item.id !== summary.id);
  return [summary, ...rest];
}

/** Собирает сводку ChatSummary из полного ChatThread. */
export function toChatSummary(chat: ChatThread): ChatSummary {
  return {
    id: chat.id,
    title: chat.title,
    folderId: chat.folderId,
    agentId: chat.agentId,
    status: chat.status,
    updatedAt: chat.updatedAt,
    messageCount: chat.messages.length,
  };
}
