"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { type CSSProperties, type ReactNode, Suspense, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { agentQueries, useAgentCommands } from "@/features/agents/api";
import {
  UPDATE_CHANGES,
  UPDATE_NOTE,
  applyLibraryUpdate,
  buildAgent,
  canCreateAgent,
  chosenUpdateCount,
  defaultUpdatePick,
} from "@/features/agents/catalog";
import {
  AgentMark,
  GlyphIcon,
  type IconChoice,
  IconPicker,
} from "@/features/agents/glyphs";
import {
  ArrowRightIcon,
  BookSaveIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyMenuIcon,
  FilledSparkleIcon,
  PublishDocIcon,
  PublishSlidersIcon,
  StayLockIcon,
  TagIcon,
  WrenchIcon,
} from "@/features/agents/icons";
import {
  AGENT_CATEGORIES,
  type Agent,
  CREATE_BASIS,
  PERMISSIONS,
  type PermissionKey,
  type PublicationVisibility,
  hueOf,
} from "@/features/agents/model";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useAgentUiStore } from "@/stores/agent-ui";
import { useToastStore } from "@/stores/toast";

export function AgentDialogs() {
  return (
    <Suspense>
      <CreateAgentDialog />
      <PublishAgentDialog />
      <UpdateAgentDialog />
    </Suspense>
  );
}

function CreateAgentDialog() {
  const target = useAgentUiStore((state) => state.create);
  const closeCreate = useAgentUiStore((state) => state.closeCreate);
  return (
    <Dialog
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) closeCreate();
      }}
    >
      <DialogContent aria-label="Новый агент" className="w-[480px]">
        {target && <CreateForm target={target} onClose={closeCreate} />}
      </DialogContent>
    </Dialog>
  );
}

function CreateForm({
  target,
  onClose,
}: {
  target: { scope: "mine" } | { scope: "folder"; folderId: string };
  onClose: () => void;
}) {
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const commands = useAgentCommands();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [category, setCategory] = useState("Общие");
  const [icon, setIcon] = useState<IconChoice>({
    glyph: "pen",
    hue: 0,
    mark: "glyph",
    letters: "",
    emoji: "",
  });
  const [basisMode, setBasisMode] = useState<"zero" | "mine">("zero");
  const [basisName, setBasisName] = useState<string | null>(null);
  const [composed, setComposed] = useState(false);
  const basisRow = CREATE_BASIS.find((item) => item.name === basisName) ?? null;
  const basis =
    basisRow?.agentId != null
      ? (agents.find((agent) => agent.id === basisRow.agentId) ?? null)
      : null;
  const ready =
    canCreateAgent(name) && (basisMode === "zero" || basisRow !== null);

  const create = () => {
    if (!ready) return;
    const folderId = target.scope === "folder" ? target.folderId : null;
    commands.add(
      buildAgent({
        name,
        role,
        category,
        hue: icon.hue,
        glyph: icon.glyph,
        mark: icon.mark,
        letters: icon.letters,
        emoji: icon.emoji,
        compose: composed || basis === null,
        basis: basisMode === "mine" ? basis : null,
        folderId,
        fromLabel: basisRow
          ? `Создан на основе «${basisRow.name}»`
          : "Создан с нуля",
      })
    );
    onClose();
  };

  return (
    <>
      <header className="flex items-center px-5 pt-4 pb-2">
        <DialogTitle className="flex-1 text-heading">Новый агент</DialogTitle>
        <IconButton label="Закрыть" render={<DialogClose />}>
          <CloseIcon />
        </IconButton>
      </header>
      <div className="flex flex-col gap-3 px-5 pb-4">
        <div className="flex items-end gap-3">
          <IconPicker value={icon} onChange={setIcon} />
          <Field label="Имя" className="flex-1">
            <Input
              aria-label="Имя"
              value={name}
              placeholder="Например, Нормоконтролёр"
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
        </div>
        <Field label="Что он делает">
          <Textarea
            aria-label="Что он делает"
            value={role}
            rows={3}
            placeholder="Например: проверяет оформление глав по ГОСТ и методичке кафедры"
            onChange={(event) => {
              setRole(event.target.value);
              setComposed(false);
            }}
          />
        </Field>
        <button
          type="button"
          disabled={!role.trim()}
          onClick={() => setComposed(true)}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-label text-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FilledSparkleIcon />
          {composed
            ? "Инструкция составится при создании"
            : "Составить инструкцию по описанию"}
        </button>
        <Field label="Категория">
          <Menu>
            <MenuTrigger className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong px-2.5 text-label">
              <TagIcon />
              {category}
              <ChevronDownIcon />
            </MenuTrigger>
            <MenuContent className="max-h-64 w-52 overflow-y-auto">
              {AGENT_CATEGORIES.map((item) => (
                <MenuItem key={item} onClick={() => setCategory(item)}>
                  {item}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
        </Field>
        <Field label="Основа">
          <SegmentedControl
            label="Основа"
            size="md"
            value={basisMode}
            onValueChange={setBasisMode}
            options={[
              { value: "zero", label: "С нуля" },
              { value: "mine", label: "Из моих агентов" },
            ]}
          />
        </Field>
        {basisMode === "mine" && (
          <div className="flex max-h-40 flex-col gap-0.5 overflow-y-auto">
            {CREATE_BASIS.map((row) => (
              <button
                key={row.name}
                type="button"
                aria-pressed={basisName === row.name}
                onClick={() => {
                  setBasisName(row.name);
                  const source =
                    row.agentId == null
                      ? null
                      : agents.find((agent) => agent.id === row.agentId);
                  if (source) {
                    setIcon({
                      glyph: source.glyph,
                      hue: source.hue,
                      mark: source.mark ?? "glyph",
                      letters: source.letters ?? "",
                      emoji: source.emoji ?? "",
                    });
                    setCategory(source.category);
                  } else {
                    setIcon((current) => ({
                      ...current,
                      mark: "letter",
                      letters: row.letter,
                    }));
                  }
                }}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-hover",
                  basisName === row.name && "bg-hover"
                )}
              >
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent-tint text-[13px] font-semibold text-accent">
                  {row.letter}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-label">{row.name}</span>
                  <span className="block truncate text-caption text-subtle-foreground">
                    {row.role}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <footer className="flex justify-end gap-2 border-t border-separator px-5 py-3">
        <DialogClose render={<Button className="h-8 rounded-lg" />}>
          Отмена
        </DialogClose>
        <Button
          variant="primary"
          className="h-8 rounded-lg px-3"
          disabled={!ready}
          onClick={create}
        >
          Создать агента
        </Button>
      </footer>
    </>
  );
}

function PublishAgentDialog() {
  const publishId = useAgentUiStore((state) => state.publishId);
  const closePublish = useAgentUiStore((state) => state.closePublish);
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const agent = agents.find((item) => item.id === publishId) ?? null;
  return (
    <Dialog
      open={agent !== null}
      onOpenChange={(open) => {
        if (!open) closePublish();
      }}
    >
      <DialogContent
        aria-label={
          agent?.publication ? "Что видят в библиотеке" : "Публикация агента"
        }
        className="w-[820px]"
      >
        {agent && <PublishForm agent={agent} onClose={closePublish} />}
      </DialogContent>
    </Dialog>
  );
}

function PublishForm({
  agent,
  onClose,
}: {
  agent: Agent;
  onClose: () => void;
}) {
  const commands = useAgentCommands();
  const showToast = useToastStore((state) => state.showToast);
  const published = Boolean(agent.publication);
  const [visibility, setVisibility] = useState<PublicationVisibility>(
    agent.publication?.visibility ?? "all"
  );
  const [category, setCategory] = useState(
    agent.publication?.category ?? agent.category
  );
  const [shareKnowledge, setShareKnowledge] = useState(
    agent.publication?.shareKnowledge ?? false
  );
  const hue = hueOf(agent.hue);
  const extra = agent.knowledge
    .filter((item) => !item.locked)
    .reduce((sum, item) => sum + item.count, 0);

  const save = () => {
    commands.replace({
      ...agent,
      publication: {
        visibility,
        category,
        shareKnowledge,
        adds: agent.publication?.adds ?? 0,
        version: agent.publication?.version ?? agent.version,
      },
    });
    showToast(
      published
        ? "Публикация обновлена"
        : visibility === "all"
          ? "Опубликован · всем в библиотеке"
          : "Опубликован · по ссылке"
    );
    onClose();
  };

  return (
    <>
      <header className="flex items-center px-5 pt-4">
        <DialogTitle className="flex-1 text-heading">
          {published ? "Что видят в библиотеке" : "Публикация агента"}
        </DialogTitle>
        <IconButton label="Закрыть" render={<DialogClose />}>
          <CloseIcon />
        </IconButton>
      </header>
      <div className="grid gap-6 px-5 py-4 md:grid-cols-[1fr_240px]">
        <div className="flex flex-col gap-4">
          <Field label="Доступ">
            <SegmentedControl
              label="Доступ"
              size="md"
              value={visibility}
              onValueChange={setVisibility}
              options={[
                { value: "link", label: "По ссылке" },
                { value: "all", label: "В библиотеке" },
              ]}
            />
            <p className="text-caption text-subtle-foreground">
              {visibility === "all"
                ? "Агента найдут в библиотеке по названию и категории"
                : "Агента откроют только по ссылке"}
            </p>
          </Field>
          <Field label="Категория">
            <Menu>
              <MenuTrigger className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong px-2.5 text-label">
                {category}
                <ChevronDownIcon />
              </MenuTrigger>
              <MenuContent className="max-h-56 overflow-y-auto">
                {AGENT_CATEGORIES.map((item) => (
                  <MenuItem key={item} onClick={() => setCategory(item)}>
                    {item}
                  </MenuItem>
                ))}
              </MenuContent>
            </Menu>
          </Field>
          <div>
            <h3 className="mb-2 text-label font-medium">
              Что получит тот, кто добавит агента
            </h3>
            <ul className="overflow-hidden rounded-xl border border-border-strong">
              <PublishRow
                icon={
                  <PublishIconTile
                    style={{ backgroundColor: hue.tint, color: hue.color }}
                  >
                    <GlyphIcon
                      glyph={agent.glyph}
                      size={16}
                      className="stroke-[2.1]"
                    />
                  </PublishIconTile>
                }
                title="Имя, иконка, описание"
                detail="Как на странице агента"
              />
              <PublishRow
                icon={
                  <PublishIconTile className="bg-chrome text-muted-foreground">
                    <PublishDocIcon className="stroke-[1.95]" />
                  </PublishIconTile>
                }
                title="Инструкция"
                detail="Открыта: видна в библиотеке, в копии её можно поправить"
              />
              <PublishRow
                icon={
                  <PublishIconTile className="bg-chrome text-muted-foreground">
                    <PublishSlidersIcon className="stroke-[1.95]" />
                  </PublishIconTile>
                }
                title="Модель и права"
                detail="Как настройки по умолчанию — у каждого свои"
              />
              <li className="flex items-center gap-3 px-3 py-2.5">
                <PublishIconTile className="bg-chrome text-muted-foreground">
                  <BookSaveIcon className="stroke-[1.95]" />
                </PublishIconTile>
                <span className="min-w-0 flex-1">
                  <span className="block text-body">Свои знания</span>
                  <span className="block text-caption text-subtle-foreground">
                    {shareKnowledge
                      ? `Приложены · ${extra} док.`
                      : `Не прикладываются · ${extra} документов остаются у вас`}
                  </span>
                </span>
                <Switch
                  checked={shareKnowledge}
                  onCheckedChange={setShareKnowledge}
                  aria-label="Приложить свои знания"
                />
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-label font-medium">Остаётся у вас</h3>
            <ul className="overflow-hidden rounded-xl border border-border-strong text-body">
              <StayRow
                title="Память"
                detail="У нового владельца память начнётся с нуля"
              />
              <StayRow
                title="Документы папки «ML-курсовая»"
                detail="Агент получит документы той папки, куда его добавят"
              />
              <StayRow
                title="Чаты"
                detail="Ваши разговоры с агентом не видит никто"
              />
            </ul>
          </div>
        </div>
        <aside className="rounded-xl bg-inset p-3">
          <p className="mb-2 text-caption text-subtle-foreground">
            Так увидят в библиотеке
          </p>
          <div className="rounded-xl border border-border-strong bg-surface p-3">
            <div className="flex items-center gap-2">
              <AgentMark glyph={agent.glyph} hue={agent.hue} />
              <span>
                <span className="block text-body font-medium">
                  {agent.name}
                </span>
                <span className="text-caption text-subtle-foreground">
                  Дмитрий К.
                </span>
              </span>
              <span
                className="ml-auto rounded-full px-1.5 text-micro font-medium"
                style={{ backgroundColor: hue.tint, color: hue.color }}
              >
                ваш
              </span>
            </div>
            <p className="mt-2 text-label text-muted-foreground">
              {agent.role}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-subtle-foreground">
              <span
                className={cn(
                  "inline-flex items-center gap-1",
                  agent.auto && "text-link"
                )}
              >
                {agent.auto && (
                  <FilledSparkleIcon width={14} height={14} aria-hidden />
                )}
                {agent.auto ? "Auto" : "Claude Sonnet 5.5"}
              </span>
              <span
                title={enabledToolNames(agent)}
                className="inline-flex items-center gap-1"
              >
                <WrenchIcon aria-hidden />
                {enabledToolCount(agent)}
              </span>
              <span className="inline-flex items-center gap-1">
                <CopyMenuIcon size={12} strokeWidth={2.6} aria-hidden />
                {agent.publication?.adds ?? 0}
              </span>
              <Link
                href={routes.library}
                className="inline-flex items-center gap-0.5 font-medium text-link"
              >
                Открыть
                <ChevronRightIcon aria-hidden />
              </Link>
            </div>
          </div>
          <p className="mt-3 text-caption leading-snug text-subtle-foreground">
            Кто добавит агента, получит свою копию. Новые версии придут к нему
            предложением обновиться.
          </p>
        </aside>
      </div>
      <footer className="flex justify-end gap-2 border-t border-separator px-5 py-3">
        <DialogClose render={<Button className="h-8 rounded-lg" />}>
          Отмена
        </DialogClose>
        <Button
          variant="primary"
          className="h-8 rounded-lg px-3"
          onClick={save}
        >
          {published ? "Сохранить" : "Опубликовать"}
        </Button>
      </footer>
    </>
  );
}

function PublishIconTile({
  className,
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex size-[28px] shrink-0 items-center justify-center rounded-[8px]",
        className
      )}
      style={style}
    >
      {children}
    </span>
  );
}

function PublishRow({
  icon,
  title,
  detail,
}: {
  icon: ReactNode;
  title: string;
  detail: string;
}) {
  return (
    <li className="flex items-center gap-3 border-b border-separator px-3 py-2.5 last:border-b-0">
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block text-body">{title}</span>
        <span className="block text-caption text-subtle-foreground">
          {detail}
        </span>
      </span>
      <CheckIcon size={16} strokeWidth={1.95} className="text-success" />
    </li>
  );
}

const LIBRARY_CARD_TOOL: Record<PermissionKey, string> = {
  search: "Поиск по источникам",
  web: "Интернет",
  edit: "Правка документов",
  create: "Создание документов",
  del: "Удаление",
};

function enabledTools(agent: Agent): PermissionKey[] {
  return PERMISSIONS.filter((item) => agent.permissions[item.key] !== "no").map(
    (item) => item.key
  );
}

function enabledToolNames(agent: Agent): string {
  return enabledTools(agent)
    .map((key) => LIBRARY_CARD_TOOL[key])
    .join(", ");
}

function enabledToolCount(agent: Agent): number {
  return enabledTools(agent).length;
}

function StayRow({ title, detail }: { title: string; detail: string }) {
  return (
    <li className="flex items-center gap-3 border-b border-separator px-3 py-2.5 last:border-b-0">
      <PublishIconTile className="bg-chrome text-muted-foreground">
        <StayLockIcon className="stroke-[1.95]" />
      </PublishIconTile>
      <span className="min-w-0 flex-1">
        <span className="block">{title}</span>
        <span className="block text-caption text-subtle-foreground">
          {detail}
        </span>
      </span>
    </li>
  );
}

function UpdateAgentDialog() {
  const updateId = useAgentUiStore((state) => state.updateId);
  const closeUpdate = useAgentUiStore((state) => state.closeUpdate);
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const agent = agents.find((item) => item.id === updateId) ?? null;
  return (
    <Dialog
      open={agent !== null}
      onOpenChange={(open) => {
        if (!open) closeUpdate();
      }}
    >
      <DialogContent aria-label="Обновление агента" className="w-[640px]">
        {agent && <UpdateForm agent={agent} onClose={closeUpdate} />}
      </DialogContent>
    </Dialog>
  );
}

function UpdateForm({ agent, onClose }: { agent: Agent; onClose: () => void }) {
  const commands = useAgentCommands();
  const showToast = useToastStore((state) => state.showToast);
  const [pick, setPick] = useState(() =>
    defaultUpdatePick(Boolean(agent.instructionEdited))
  );
  const [openDiff, setOpenDiff] = useState<Record<string, boolean>>({});
  const chosen = chosenUpdateCount(pick);
  const allOn = chosen === UPDATE_CHANGES.length;

  const apply = () => {
    if (chosen === 0) return;
    commands.replace(applyLibraryUpdate(agent, pick));
    showToast(
      allOn
        ? "Агент обновлён"
        : `Агент обновлён · применено ${chosen} из ${UPDATE_CHANGES.length}`
    );
    onClose();
  };

  return (
    <>
      <header className="px-5 pt-4">
        <div className="flex items-center">
          <DialogTitle className="flex-1 text-heading">
            Обновить «{agent.name}»
          </DialogTitle>
          <IconButton label="Закрыть" render={<DialogClose />}>
            <CloseIcon />
          </IconButton>
        </div>
        <p className="mt-2 text-body">
          Отметьте, что взять из новой версии. Остальное останется как у вас.
        </p>
        <div className="mt-3 flex flex-col gap-1 rounded-[10px] border border-[#e4e4fa] bg-[#f6f6fe] px-3.5 py-3">
          <p className="text-label font-medium text-link">
            Что нового · {UPDATE_NOTE.by}
          </p>
          <p className="text-body leading-[1.55]">{UPDATE_NOTE.text}</p>
        </div>
      </header>
      <div className="px-5 py-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-label font-medium">
            Изменения · {UPDATE_CHANGES.length}
          </h3>
          <button
            type="button"
            className="cursor-pointer text-label text-accent"
            onClick={() =>
              setPick(
                Object.fromEntries(
                  UPDATE_CHANGES.map((change) => [change.key, !allOn])
                )
              )
            }
          >
            {allOn ? "Снять все" : "Выбрать все"}
          </button>
        </div>
        <ul className="flex flex-col gap-1">
          {UPDATE_CHANGES.map((change) => {
            const on = Boolean(pick[change.key]);
            return (
              <li
                key={change.key}
                className={cn("rounded-lg px-2 py-2", !on && "opacity-50")}
              >
                <label className="flex cursor-pointer items-start gap-2">
                  <Checkbox
                    checked={on}
                    onCheckedChange={(checked) =>
                      setPick((current) => ({
                        ...current,
                        [change.key]: checked === true,
                      }))
                    }
                    aria-label={change.title}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-body font-medium">
                      {change.title}
                    </span>
                    {change.what && (
                      <span className="block text-label text-muted-foreground">
                        {change.what}
                      </span>
                    )}
                    {change.from && (
                      <span className="inline-flex items-center gap-1 text-caption text-subtle-foreground">
                        {change.from}
                        <ArrowRightIcon />
                        {change.to}
                      </span>
                    )}
                    {change.conflict && on && agent.instructionEdited && (
                      <span className="block text-caption text-caution">
                        Вы меняли инструкцию — ваши правки заменятся
                      </span>
                    )}
                    {change.conflict && !on && agent.instructionEdited && (
                      <span className="block text-caption text-subtle-foreground">
                        Останется ваша инструкция
                      </span>
                    )}
                  </span>
                </label>
                {change.diff && (
                  <button
                    type="button"
                    className="mt-1 ml-6 cursor-pointer text-caption text-accent"
                    onClick={() =>
                      setOpenDiff((current) => ({
                        ...current,
                        [change.key]: !current[change.key],
                      }))
                    }
                  >
                    {openDiff[change.key] ? "Скрыть" : "Что изменилось"}
                  </button>
                )}
                {change.diff && openDiff[change.key] && (
                  <ul className="mt-1 ml-6 flex flex-col gap-1 text-label">
                    {change.diff.map((line) => (
                      <li
                        key={line.text}
                        className={cn(
                          line.kind === "add" && "text-inline-added-foreground",
                          line.kind === "del" &&
                            "text-diff-removed line-through"
                        )}
                      >
                        {line.text}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <footer className="flex items-center justify-end gap-2 border-t border-separator px-5 py-3">
        <p className="mr-auto inline-flex items-center gap-1.5 text-caption text-subtle-foreground">
          <StayLockIcon size={12} strokeWidth={2.6} />
          Память, папки и чаты не меняются
        </p>
        <DialogClose render={<Button className="h-8 rounded-lg" />}>
          Отмена
        </DialogClose>
        <Button
          variant="primary"
          className="h-8 rounded-lg px-3"
          disabled={chosen === 0}
          onClick={apply}
        >
          {allOn
            ? "Применить все"
            : `Применить ${chosen} из ${UPDATE_CHANGES.length}`}
        </Button>
      </footer>
    </>
  );
}
