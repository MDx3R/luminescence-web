import {
  bulkDecisionMessage,
  editsWaitingLabel,
  finishedFileMessage,
  reviewFileMeta,
  singleDecisionMessage,
} from "@/features/documents/editor/agent-review";
import { formatCount } from "@/lib/plural";
import { FILE_FORMS } from "@/lib/word-forms";

export type ReviewVerdict = "ok" | "no";

export type ChapterChange = {
  id: string;
  deleted: string;
  inserted: string;
  /** Кусок той же ячейки перед правкой. На артборде он есть только у четвёртой. */
  prefix?: string;
};

/** Четыре правки главы 1 в порядке текста на артборде. */
export const CHAPTER_CHANGES: readonly ChapterChange[] = [
  {
    id: "1",
    deleted: "хорошо справляются с генерацией текста",
    inserted: "уверенно пишут связный текст",
  },
  {
    id: "2",
    deleted: "извлекает релевантные фрагменты",
    inserted: "находит подходящие фрагменты",
  },
  {
    id: "3",
    deleted: "отвечающий по материалам дисциплины",
    inserted: "который отвечает только по материалам дисциплины",
  },
  {
    id: "4",
    prefix: "ссылка ",
    deleted: "на страницу",
    inserted: "и номер страницы",
  },
];

export const CHAPTER_REVIEW_PATH = "Главы/Глава 1. Обзор литературы.md";

export const NOTES_REVIEW = {
  name: "Заметки к теме",
  path: "Заметки к теме.md",
} as const;

export const NOTES_OPEN_TOAST =
  "Откроются «Заметки к теме»: 1 правка, тот же островок";

export type ReviewBoard = {
  decisions: Record<string, ReviewVerdict>;
  /** Какая правка обведена. Пусто, когда в главе ничего не ждёт. */
  currentId: string | null;
  clean: boolean;
  /** Вердикт по единственной правке «Заметок к теме». */
  notes: ReviewVerdict | null;
};

export const INITIAL_REVIEW: ReviewBoard = {
  decisions: {},
  currentId: "1",
  clean: false,
  notes: null,
};

export type ReviewMode = "pending" | "next" | "folder";

export type ChangeFace = {
  id: string;
  deleted: string;
  inserted: string;
  prefix: string;
  pending: boolean;
  current: boolean;
  /** Что остаётся в тексте, когда правка уже решена. */
  final: string;
};

export type WaitingFile = {
  path: string;
  meta: string;
  notes: boolean;
};

export function pendingChangeIds(board: ReviewBoard): string[] {
  return CHAPTER_CHANGES.filter((change) => !board.decisions[change.id]).map(
    (change) => change.id
  );
}

export function activeChangeId(board: ReviewBoard): string | null {
  const pending = pendingChangeIds(board);
  if (board.currentId && pending.includes(board.currentId)) {
    return board.currentId;
  }
  return pending[0] ?? null;
}

export function reviewMode(board: ReviewBoard): ReviewMode {
  if (pendingChangeIds(board).length > 0) return "pending";
  if (!board.notes) return "next";
  return "folder";
}

export function reviewPosition(board: ReviewBoard): string {
  const pending = pendingChangeIds(board);
  const current = activeChangeId(board);
  if (!current) return "";
  return `${pending.indexOf(current) + 1} из ${pending.length}`;
}

export function chapterWaitLabel(board: ReviewBoard): string {
  return editsWaitingLabel(pendingChangeIds(board).length);
}

/** «2 файла»: артборд считает файлы, а не правки внутри них. */
export function filesWaitLabel(board: ReviewBoard): string {
  return formatCount(waitingFiles(board).length, FILE_FORMS);
}

export function waitingFiles(board: ReviewBoard): WaitingFile[] {
  const files: WaitingFile[] = [];
  const chapterLeft = pendingChangeIds(board).length;
  if (chapterLeft > 0) {
    files.push({
      path: CHAPTER_REVIEW_PATH,
      meta: reviewFileMeta(chapterLeft),
      notes: false,
    });
  }
  if (!board.notes) {
    files.push({
      path: NOTES_REVIEW.path,
      meta: reviewFileMeta(1),
      notes: true,
    });
  }
  return files;
}

export function changeFaces(board: ReviewBoard): ChangeFace[] {
  const current = activeChangeId(board);
  return CHAPTER_CHANGES.map((change) => {
    const verdict = board.decisions[change.id] ?? null;
    const prefix = change.prefix ?? "";
    const kept = verdict === "ok" ? change.inserted : change.deleted;
    return {
      id: change.id,
      deleted: change.deleted,
      inserted: change.inserted,
      prefix,
      pending: verdict === null,
      current: change.id === current,
      final: `${prefix}${kept}`,
    };
  });
}

/** Сколько правок карточка «Глава 1» ещё ждёт. Пусто — показать +/−. */
export function chapterCardWait(board: ReviewBoard): string | null {
  const left = pendingChangeIds(board).length;
  return left > 0 ? reviewFileMeta(left) : null;
}

export function notesCardWait(board: ReviewBoard): string | null {
  return board.notes ? null : reviewFileMeta(1);
}

export function focusChange(board: ReviewBoard, id: string): ReviewBoard {
  if (!pendingChangeIds(board).includes(id)) return board;
  return { ...board, currentId: id };
}

export function stepChange(board: ReviewBoard, delta: number): ReviewBoard {
  const pending = pendingChangeIds(board);
  const current = activeChangeId(board);
  if (!current || pending.length === 0) return board;
  const index = pending.indexOf(current);
  const next = pending[(index + delta + pending.length) % pending.length];
  return next ? { ...board, currentId: next } : board;
}

export function toggleClean(board: ReviewBoard): ReviewBoard {
  return { ...board, clean: !board.clean };
}

function withVerdict(
  board: ReviewBoard,
  id: string,
  verdict: ReviewVerdict
): ReviewBoard {
  const pending = pendingChangeIds(board).filter((item) => item !== id);
  const after =
    pending.find((item) => Number(item) > Number(id)) ?? pending[0] ?? null;
  return {
    ...board,
    decisions: { ...board.decisions, [id]: verdict },
    currentId: after,
  };
}

export function decideChange(
  board: ReviewBoard,
  id: string,
  verdict: ReviewVerdict
): { board: ReviewBoard; toast: string } | null {
  if (!pendingChangeIds(board).includes(id)) return null;
  const next = withVerdict(board, id, verdict);
  const left = pendingChangeIds(next).length;
  const accepted = Object.values(next.decisions).filter(
    (item) => item === "ok"
  ).length;
  const toast =
    left > 0
      ? singleDecisionMessage(verdict)
      : finishedFileMessage(accepted, CHAPTER_CHANGES.length);
  return { board: next, toast };
}

export function decideChapter(
  board: ReviewBoard,
  verdict: ReviewVerdict
): { board: ReviewBoard; toast: string } | null {
  const pending = pendingChangeIds(board);
  if (pending.length === 0) return null;
  const decisions = { ...board.decisions };
  for (const id of pending) decisions[id] = verdict;
  return {
    board: { ...board, decisions, currentId: null },
    toast: bulkDecisionMessage(verdict, pending.length),
  };
}

function inFiles(count: number): string {
  const word = count % 10 === 1 && count % 100 !== 11 ? "файле" : "файлах";
  return `в ${count} ${word}`;
}

/** «Принять все» над полем: и глава, и заметки. */
export function decideAllFiles(
  board: ReviewBoard,
  verdict: ReviewVerdict
): { board: ReviewBoard; toast: string } | null {
  const files = waitingFiles(board);
  if (files.length === 0) return null;
  const chapterLeft = pendingChangeIds(board).length;
  const notesLeft = board.notes ? 0 : 1;
  const decisions = { ...board.decisions };
  for (const change of CHAPTER_CHANGES) {
    if (!decisions[change.id]) decisions[change.id] = verdict;
  }
  return {
    board: {
      ...board,
      decisions,
      currentId: null,
      notes: board.notes ?? verdict,
    },
    toast: `${bulkDecisionMessage(verdict, chapterLeft + notesLeft)} ${inFiles(files.length)}`,
  };
}
