"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { type CSSProperties, type ReactNode, Suspense, useState } from "react";

import { Icon } from "@/components/icon";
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
        <DialogTitle className="text-heading flex-1">Новый агент</DialogTitle>
        <IconButton label="Закрыть" render={<DialogClose />}>
          <Icon name="close" size="md" />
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
          className="text-label inline-flex w-fit cursor-pointer items-center gap-1.5 text-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon name="sparkles" size="md" />
          {composed
            ? "Инструкция составится при создании"
            : "Составить инструкцию по описанию"}
        </button>
        <Field label="Категория">
          <Menu>
            <MenuTrigger className="border-border-strong text-label inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5">
              <Icon name="tag" size="md" />
              {category}
              <Icon name="chevron-down" size="md" />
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
                  <span className="text-label block truncate">{row.name}</span>
                  <span className="text-caption text-subtle-foreground block truncate">
                    {row.role}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <footer className="border-separator flex justify-end gap-2 border-t px-5 py-3">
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
        <DialogTitle className="text-heading flex-1">
          {published ? "Что видят в библиотеке" : "Публикация агента"}
        </DialogTitle>
        <IconButton label="Закрыть" render={<DialogClose />}>
          <Icon name="close" size="md" />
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
              <MenuTrigger className="border-border-strong text-label inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5">
                {category}
                <Icon name="chevron-down" size="md" />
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
            <h3 className="text-label mb-2 font-medium">
              Что получит тот, кто добавит агента
            </h3>
            <ul className="rounded-xl border-border-strong overflow-hidden border">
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
                    <Icon name="file-text" size="md" />
                  </PublishIconTile>
                }
                title="Инструкция"
                detail="Открыта: видна в библиотеке, в копии её можно поправить"
              />
              <PublishRow
                icon={
                  <PublishIconTile className="bg-chrome text-muted-foreground">
                    <Icon name="sliders-horizontal" size="md" />
                  </PublishIconTile>
                }
                title="Модель и права"
                detail="Как настройки по умолчанию — у каждого свои"
              />
              <li className="flex items-center gap-3 px-3 py-2.5">
                <PublishIconTile className="bg-chrome text-muted-foreground">
                  <Icon name="book" size="md" />
                </PublishIconTile>
                <span className="min-w-0 flex-1">
                  <span className="text-body block">Свои знания</span>
                  <span className="text-caption text-subtle-foreground block">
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
            <h3 className="text-label mb-2 font-medium">Остаётся у вас</h3>
            <ul className="rounded-xl border-border-strong text-body overflow-hidden border">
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
          <p className="text-caption text-subtle-foreground mb-2">
            Так увидят в библиотеке
          </p>
          <div className="rounded-xl border-border-strong border bg-surface p-3">
            <div className="flex items-center gap-2">
              <AgentMark glyph={agent.glyph} hue={agent.hue} />
              <span>
                <span className="text-body block font-medium">
                  {agent.name}
                </span>
                <span className="text-caption text-subtle-foreground">
                  Дмитрий К.
                </span>
              </span>
              <span
                className="text-micro ml-auto rounded-full px-1.5 font-medium"
                style={{ backgroundColor: hue.tint, color: hue.color }}
              >
                ваш
              </span>
            </div>
            <p className="text-label text-muted-foreground mt-2">
              {agent.role}
            </p>
            <div className="text-caption text-subtle-foreground mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span
                className={cn(
                  "inline-flex items-center gap-1",
                  agent.auto && "text-link"
                )}
              >
                {agent.auto && <Icon name="sparkles" size="sm" />}
                {agent.auto ? "Auto" : "Claude Sonnet 5.5"}
              </span>
              <span
                title={enabledToolNames(agent)}
                className="inline-flex items-center gap-1"
              >
                <Icon name="settings" size="sm" aria-hidden />
                {enabledToolCount(agent)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Icon name="copy" size="md" aria-hidden />
                {agent.publication?.adds ?? 0}
              </span>
              <Link
                href={routes.library}
                className="text-link inline-flex items-center gap-0.5 font-medium"
              >
                Открыть
                <Icon name="chevron-right" size="md" aria-hidden />
              </Link>
            </div>
          </div>
          <p className="text-caption text-subtle-foreground mt-3 leading-snug">
            Кто добавит агента, получит свою копию. Новые версии придут к нему
            предложением обновиться.
          </p>
        </aside>
      </div>
      <footer className="border-separator flex justify-end gap-2 border-t px-5 py-3">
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
    <li className="border-separator flex items-center gap-3 border-b px-3 py-2.5 last:border-b-0">
      {icon}
      <span className="min-w-0 flex-1">
        <span className="text-body block">{title}</span>
        <span className="text-caption text-subtle-foreground block">
          {detail}
        </span>
      </span>
      <Icon name="check" size="md" className="text-success" />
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
    <li className="border-separator flex items-center gap-3 border-b px-3 py-2.5 last:border-b-0">
      <PublishIconTile className="bg-chrome text-muted-foreground">
        <Icon name="lock" size="md" />
      </PublishIconTile>
      <span className="min-w-0 flex-1">
        <span className="block">{title}</span>
        <span className="text-caption text-subtle-foreground block">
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
          <DialogTitle className="text-heading flex-1">
            Обновить «{agent.name}»
          </DialogTitle>
          <IconButton label="Закрыть" render={<DialogClose />}>
            <Icon name="close" size="md" />
          </IconButton>
        </div>
        <p className="text-body mt-2">
          Отметьте, что взять из новой версии. Остальное останется как у вас.
        </p>
        <div className="mt-3 flex flex-col gap-1 rounded-[10px] border border-[#e4e4fa] bg-[#f6f6fe] px-3.5 py-3">
          <p className="text-label text-link font-medium">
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
            className="text-label cursor-pointer text-accent"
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
                    <span className="text-body block font-medium">
                      {change.title}
                    </span>
                    {change.what && (
                      <span className="text-label text-muted-foreground block">
                        {change.what}
                      </span>
                    )}
                    {change.from && (
                      <span className="text-caption text-subtle-foreground inline-flex items-center gap-1">
                        {change.from}
                        <Icon name="arrow-right" size="md" />
                        {change.to}
                      </span>
                    )}
                    {change.conflict && on && agent.instructionEdited && (
                      <span className="text-caption text-caution block">
                        Вы меняли инструкцию — ваши правки заменятся
                      </span>
                    )}
                    {change.conflict && !on && agent.instructionEdited && (
                      <span className="text-caption text-subtle-foreground block">
                        Останется ваша инструкция
                      </span>
                    )}
                  </span>
                </label>
                {change.diff && (
                  <button
                    type="button"
                    className="text-caption mt-1 ml-6 cursor-pointer text-accent"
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
                  <ul className="text-label mt-1 ml-6 flex flex-col gap-1">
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
      <footer className="border-separator flex items-center justify-end gap-2 border-t px-5 py-3">
        <p className="text-caption text-subtle-foreground mr-auto inline-flex items-center gap-1.5">
          <Icon name="lock" size="md" />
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
