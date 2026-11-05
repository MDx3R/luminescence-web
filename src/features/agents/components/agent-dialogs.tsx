"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Check, Sparkles, X } from "lucide-react";
import { Suspense, useState } from "react";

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
  mineAgents,
} from "@/features/agents/catalog";
import { AgentMark } from "@/features/agents/glyphs";
import {
  AGENT_CATEGORIES,
  type Agent,
  type AgentGlyph,
  type PublicationVisibility,
  hueOf,
} from "@/features/agents/model";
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
  const [glyph, setGlyph] = useState<AgentGlyph>("pen");
  const [hue, setHue] = useState(0);
  const [basisMode, setBasisMode] = useState<"zero" | "mine">("zero");
  const [basisId, setBasisId] = useState<string | null>(null);
  const [composed, setComposed] = useState(false);
  const mine = mineAgents(agents);
  const basis = mine.find((agent) => agent.id === basisId) ?? null;
  const ready =
    canCreateAgent(name) && (basisMode === "zero" || basis !== null);

  const create = () => {
    if (!ready) return;
    const folderId = target.scope === "folder" ? target.folderId : null;
    commands.add(
      buildAgent({
        name,
        role,
        category,
        hue,
        glyph,
        compose: composed || basis === null,
        basis: basisMode === "mine" ? basis : null,
        folderId,
        fromLabel: basis ? `Создан на основе «${basis.name}»` : "Создан с нуля",
      })
    );
    onClose();
  };

  return (
    <>
      <header className="flex items-center px-5 pt-4 pb-2">
        <DialogTitle className="flex-1 text-heading">Новый агент</DialogTitle>
        <IconButton label="Закрыть" render={<DialogClose />}>
          <X />
        </IconButton>
      </header>
      <div className="flex flex-col gap-3 px-5 pb-4">
        <div className="flex items-end gap-3">
          <button
            type="button"
            aria-label="Иконка агента"
            onClick={() =>
              setGlyph((current) => (current === "pen" ? "book" : "pen"))
            }
            className="cursor-pointer"
          >
            <AgentMark glyph={glyph} hue={hue} size="md" />
          </button>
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
          <Sparkles className="size-3.5" />
          {composed
            ? "Инструкция составится при создании"
            : "Составить инструкцию по описанию"}
        </button>
        <Field label="Категория">
          <Menu>
            <MenuTrigger className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border-strong px-2.5 text-label">
              {category}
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
            {mine.map((agent) => (
              <button
                key={agent.id}
                type="button"
                aria-pressed={basisId === agent.id}
                onClick={() => {
                  setBasisId(agent.id);
                  setGlyph(agent.glyph);
                  setHue(agent.hue);
                  setCategory(agent.category);
                }}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-label hover:bg-hover",
                  basisId === agent.id && "bg-hover"
                )}
              >
                <AgentMark glyph={agent.glyph} hue={agent.hue} size="sm" />
                {agent.name}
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
          <X />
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
              <MenuTrigger className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border-strong px-2.5 text-label">
                {category}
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
                title="Имя, иконка, описание"
                detail="Как на странице агента"
              />
              <PublishRow
                title="Инструкция"
                detail="Открыта: видна в библиотеке, в копии её можно поправить"
              />
              <PublishRow
                title="Модель и права"
                detail="Как настройки по умолчанию — у каждого свои"
              />
              <li className="flex items-center gap-3 px-3 py-2.5">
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
                title="Документы папки"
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

function PublishRow({ title, detail }: { title: string; detail: string }) {
  return (
    <li className="flex items-center gap-3 border-b border-separator px-3 py-2.5 last:border-b-0">
      <span className="min-w-0 flex-1">
        <span className="block text-body">{title}</span>
        <span className="block text-caption text-subtle-foreground">
          {detail}
        </span>
      </span>
      <Check className="size-4 text-success" />
    </li>
  );
}

function StayRow({ title, detail }: { title: string; detail: string }) {
  return (
    <li className="border-b border-separator px-3 py-2.5 last:border-b-0">
      <span className="block">{title}</span>
      <span className="block text-caption text-subtle-foreground">
        {detail}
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
            <X />
          </IconButton>
        </div>
        <p className="mt-2 text-body">{UPDATE_NOTE.text}</p>
        <p className="text-caption text-subtle-foreground">{UPDATE_NOTE.by}</p>
      </header>
      <div className="px-5 py-3">
        <button
          type="button"
          className="mb-2 cursor-pointer text-label text-accent"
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
                      <span className="block text-caption text-subtle-foreground">
                        {change.from} → {change.to}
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
      <footer className="flex justify-end gap-2 border-t border-separator px-5 py-3">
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
