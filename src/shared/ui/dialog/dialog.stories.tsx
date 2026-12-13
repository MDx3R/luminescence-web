import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  DialogBody,
  DialogFooterActions,
  DialogFooterNote,
  DialogSurface,
} from "./dialog";
import {
  DialogActionButton,
  DialogFolderSettingsBody,
  DialogPublishBody,
  DialogUpdateBody,
} from "./dialog-sections";

const meta: Meta<typeof DialogSurface> = {
  title: "components/Dialog",
  component: DialogSurface,
};

export default meta;
type Story = StoryObj<typeof DialogSurface>;

const noop = () => undefined;

export const Confirm: Story = {
  args: {
    role: "alertdialog",
    "aria-label": "Удалить папку",
    title: "Удалить папку «ML-курсовая»?",
    children: (
      <DialogBody>
        Документы и чаты папки перенесутся в «Без папки». Источники в библиотеке
        останутся.
      </DialogBody>
    ),
    footer: (
      <>
        <DialogActionButton variant="quiet" onClick={noop}>
          Отмена
        </DialogActionButton>
        <DialogActionButton variant="danger-fill" onClick={noop}>
          Удалить
        </DialogActionButton>
      </>
    ),
  },
};

export const FolderSettings: Story = {
  args: {
    variant: "folder-settings",
    "aria-label": "Настройки папки",
    children: (
      <DialogFolderSettingsBody
        folderLetter="M"
        folderName="ML-курсовая"
        groupLabel="Для всех чатов папки"
        onRename={noop}
        rows={[
          {
            kind: "nav",
            id: "sources",
            leadTone: "cite",
            leadIcon: "database",
            title: "Источники",
            subtitle: (
              <>
                <span className="text-cite">Курсовая по RAG</span>{" "}
                <span className="text-tag">#методичка</span>
              </>
            ),
          },
          {
            kind: "nav",
            id: "orchestrator",
            leadTone: "letter",
            leadLetter: "А",
            title: "Оркестратор",
            subtitle: "Аналитик литературы",
          },
          {
            kind: "switch",
            id: "autocomplete",
            leadIcon: "sparkles-dashed",
            title: "Автодополнение в документах",
            checked: true,
          },
          { kind: "divider", id: "sep" },
          {
            kind: "danger",
            id: "delete",
            leadIcon: "trash-2",
            title: "Удалить папку",
          },
        ]}
      />
    ),
  },
};

export const AgentPublish: Story = {
  args: {
    variant: "publish",
    "aria-label": "Опубликовать агента",
    title: "Опубликовать агента",
    closable: true,
    onClose: noop,
    children: (
      <DialogPublishBody
        visibility="library"
        previewName="Аналитик литературы"
        previewDescription="Ищет и сравнивает статьи о RAG в образовании, ведёт таблицу обзора литературы."
        knowledgeSelectedSummary="Выбрано 3 из 3"
        knowledgeEnabled
        tags={[
          { id: "all", label: "Все", isAll: true, active: true },
          { id: "preprint", label: "#препринт" },
          { id: "manual", label: "#методичка" },
        ]}
        knowledgeItems={[
          {
            id: "k1",
            checked: true,
            tileTone: "cite",
            tileIcon: "database",
            title: "Курсовая по RAG",
            meta: "14 док.",
          },
          {
            id: "k2",
            checked: true,
            tileTone: "pdf",
            tileExt: "PDF",
            title: "Систематический обзор RAG-систем.pdf",
            meta: "#препринт",
          },
          {
            id: "k3",
            checked: true,
            tileTone: "pdf",
            tileExt: "PDF",
            title: "ГОСТ Р 7.0.100-2018.pdf",
            meta: "#методичка",
          },
        ]}
        commentDefaultValue="Добавлена проверка источников по ГОСТ Р 7.0.100-2018 и сводная таблица методов."
      />
    ),
    footer: (
      <>
        <DialogFooterNote>Память и чаты останутся личными</DialogFooterNote>
        <DialogFooterActions>
          <DialogActionButton variant="line" onClick={noop}>
            Отмена
          </DialogActionButton>
          <DialogActionButton variant="fill" onClick={noop}>
            Опубликовать
          </DialogActionButton>
        </DialogFooterActions>
      </>
    ),
  },
};

export const AgentUpdate: Story = {
  args: {
    variant: "update",
    "aria-label": "Обновить «Научный руководитель»",
    title: "Обновить «Научный руководитель»",
    subtitle: "Новая версия от Luminescence · 3 нояб.",
    closable: true,
    onClose: noop,
    children: (
      <DialogUpdateBody
        banner="Выводы теперь сверяются с задачами из введения. Добавлены актуальные материалы по RAG и обновлён ГОСТ."
        sectionLabel="Что изменится"
        rows={[
          { id: "instruction", title: "Инструкция", pills: ["Изменена"] },
          { id: "permissions", title: "Права", pills: ["Изменены"] },
          { id: "sources", title: "Источники", pills: ["Обновлены"] },
        ]}
      />
    ),
    footer: (
      <>
        <DialogFooterNote>Память, папки и чаты не изменятся</DialogFooterNote>
        <DialogFooterActions>
          <DialogActionButton variant="line" onClick={noop}>
            Отмена
          </DialogActionButton>
          <DialogActionButton variant="fill" onClick={noop}>
            Обновить
          </DialogActionButton>
        </DialogFooterActions>
      </>
    ),
  },
};
