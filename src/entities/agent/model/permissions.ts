import type { IconName } from "@/shared/ui/icon";

/** Канонические 6 разрешений агента из luminescence-design@97e716f. */
export type PermissionId =
  "search" | "web" | "edit" | "create" | "del" | "code";

/** Режим доступа к разрешению: всегда, спрашивать или выключено. */
export type PermissionMode = "always" | "ask" | "no";

/** Политика разрешений агента по всем 6 каноническим пунктам. */
export type PermissionPolicy = Record<PermissionId, PermissionMode>;

/** Временные сессионные переопределения разрешений (на время текущего диалога). */
export type SessionPermissionOverride = Partial<
  Record<PermissionId, PermissionMode>
>;

export type PermissionDescriptor = {
  id: PermissionId;
  label: string;
  shortLabel: string;
  icon: IconName;
  allowedModes: readonly PermissionMode[];
  defaultMode: PermissionMode;
  dangerous?: boolean;
};

const SEARCH_PERMISSION: PermissionDescriptor = {
  id: "search",
  label: "Поиск по источникам",
  shortLabel: "Поиск по источникам",
  icon: "search",
  allowedModes: ["always", "no"],
  defaultMode: "always",
};

const WEB_PERMISSION: PermissionDescriptor = {
  id: "web",
  label: "Поиск в интернете",
  shortLabel: "Интернет",
  icon: "globe",
  allowedModes: ["always", "ask", "no"],
  defaultMode: "ask",
};

const EDIT_PERMISSION: PermissionDescriptor = {
  id: "edit",
  label: "Правка документов",
  shortLabel: "Правка документов",
  icon: "pencil",
  allowedModes: ["always", "no"],
  defaultMode: "always",
};

const CREATE_PERMISSION: PermissionDescriptor = {
  id: "create",
  label: "Создание документов",
  shortLabel: "Создание документов",
  icon: "file-text",
  allowedModes: ["always", "ask", "no"],
  defaultMode: "ask",
};

const DELETE_PERMISSION: PermissionDescriptor = {
  id: "del",
  label: "Удаление документов",
  shortLabel: "Удаление документов",
  icon: "trash-2",
  allowedModes: ["ask", "no"],
  defaultMode: "ask",
  dangerous: true,
};

const CODE_PERMISSION: PermissionDescriptor = {
  id: "code",
  label: "Выполнение кода и расчётов",
  shortLabel: "Код и расчёты",
  icon: "code",
  allowedModes: ["always", "ask", "no"],
  defaultMode: "no",
};

/** Единый реестр 6 канонических разрешений агента. */
export const CANONICAL_PERMISSIONS: readonly PermissionDescriptor[] = [
  SEARCH_PERMISSION,
  WEB_PERMISSION,
  EDIT_PERMISSION,
  CREATE_PERMISSION,
  DELETE_PERMISSION,
  CODE_PERMISSION,
] as const;

const PERMISSION_BY_ID: Readonly<Record<PermissionId, PermissionDescriptor>> = {
  search: SEARCH_PERMISSION,
  web: WEB_PERMISSION,
  edit: EDIT_PERMISSION,
  create: CREATE_PERMISSION,
  del: DELETE_PERMISSION,
  code: CODE_PERMISSION,
};

export function isPermissionId(value: unknown): value is PermissionId {
  return typeof value === "string" && Object.hasOwn(PERMISSION_BY_ID, value);
}

export function getPermissionDescriptor(
  id: PermissionId
): PermissionDescriptor {
  return PERMISSION_BY_ID[id];
}

export function isPermissionModeAllowed(
  id: PermissionId,
  mode: PermissionMode
): boolean {
  return PERMISSION_BY_ID[id].allowedModes.includes(mode);
}

/**
 * Приводит режим к допустимому для данного разрешения:
 * `search` и `edit` не поддерживают `ask`, а `del` никогда не бывает `always`.
 */
export function normalizePermissionMode(
  id: PermissionId,
  mode: PermissionMode
): PermissionMode {
  if (isPermissionModeAllowed(id, mode)) {
    return mode;
  }
  return PERMISSION_BY_ID[id].defaultMode;
}

export function createDefaultPermissionPolicy(
  overrides?: Partial<PermissionPolicy>
): PermissionPolicy {
  return {
    search: normalizePermissionMode("search", overrides?.search ?? "always"),
    web: normalizePermissionMode("web", overrides?.web ?? "ask"),
    edit: normalizePermissionMode("edit", overrides?.edit ?? "always"),
    create: normalizePermissionMode("create", overrides?.create ?? "ask"),
    del: normalizePermissionMode("del", overrides?.del ?? "ask"),
    code: normalizePermissionMode("code", overrides?.code ?? "no"),
  };
}

/** Применяет временные переопределения сессии поверх постоянной политики агента. */
export function resolveSessionPermissions(
  base: PermissionPolicy,
  sessionOverrides: SessionPermissionOverride
): PermissionPolicy {
  return {
    search: normalizePermissionMode(
      "search",
      sessionOverrides.search ?? base.search
    ),
    web: normalizePermissionMode("web", sessionOverrides.web ?? base.web),
    edit: normalizePermissionMode("edit", sessionOverrides.edit ?? base.edit),
    create: normalizePermissionMode(
      "create",
      sessionOverrides.create ?? base.create
    ),
    del: normalizePermissionMode("del", sessionOverrides.del ?? base.del),
    code: normalizePermissionMode("code", sessionOverrides.code ?? base.code),
  };
}

/** Количество разрешений, отличных от «выключено» (`no`). */
export function countEnabledPermissions(policy: PermissionPolicy): number {
  return CANONICAL_PERMISSIONS.filter((perm) => policy[perm.id] !== "no")
    .length;
}

/** Читаемый список активных разрешений для подсказки на карточке агента. */
export function describeEnabledPermissions(policy: PermissionPolicy): string {
  return CANONICAL_PERMISSIONS.filter((perm) => policy[perm.id] !== "no")
    .map((perm) => perm.shortLabel)
    .join(", ");
}
