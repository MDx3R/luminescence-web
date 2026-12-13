import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { ListRow } from "@/shared/ui/list-row";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile } from "@/shared/ui/tile";

import {
  Sidebar,
  SidebarActionRow,
  SidebarBanner,
  SidebarDivider,
  SidebarGroup,
  SidebarHead,
  SidebarList,
  SidebarLooseBadge,
  SidebarMore,
  SidebarPaneHead,
  SidebarSegmentedWrap,
  SidebarTitle,
  SidebarZones,
  SidebarZoneTab,
} from "./sidebar";

const meta = {
  title: "components/Sidebar",
  component: Sidebar,
} satisfies Meta<typeof Sidebar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FolderChats: Story = {
  args: {
    ariaLabel: "Панель папки",
    head: (
      <SidebarHead>
        <Tile size="sm" tone="accent" aria-hidden="true">
          M
        </Tile>
        <SidebarTitle>ML-курсовая</SidebarTitle>
        <Icon name="chevron-down" size="sm" aria-hidden />
        <IconButton label="Настройки папки" tooltip={false}>
          <Icon name="sliders-horizontal" size="md" />
        </IconButton>
        <IconButton label="Поиск" tooltip={false}>
          <Icon name="search" size="md" />
        </IconButton>
      </SidebarHead>
    ),
    banner: (
      <SidebarBanner
        icon={<StatusIndicator status="working" decorative />}
        text="Аналитик работает в «Идеи для методологии»"
      />
    ),
    zones: (
      <SidebarZones aria-label="Зоны папки">
        <SidebarZoneTab icon="agents" label="Агенты" />
        <SidebarZoneTab icon="chat" label="Чаты" active />
        <SidebarZoneTab icon="document" label="Документы" />
      </SidebarZones>
    ),
    children: (
      <>
        <SidebarDivider />
        <SidebarPaneHead>
          <span>Чаты</span>
          <IconButton size="sm" label="Новый чат" tooltip={false}>
            <Icon name="plus" size="md" />
          </IconButton>
        </SidebarPaneHead>
        <SidebarList>
          <SidebarGroup>Закреплённые</SidebarGroup>
          <SidebarActionRow
            rowProps={{
              active: true,
              title: "Обзор источников",
              meta: <StatusIndicator status="working" label="Работает" />,
            }}
          />
          <SidebarGroup>Сегодня</SidebarGroup>
          <SidebarActionRow
            hovered
            rowProps={{ title: "Идеи для методологии" }}
            onPin={() => {}}
            onMenu={() => {}}
          />
          <SidebarActionRow rowProps={{ title: "План введения" }} />
          <SidebarActionRow rowProps={{ title: "Сравнение метрик" }} />
          <SidebarMore>Ещё 4</SidebarMore>
        </SidebarList>
      </>
    ),
  },
};

export const FolderDocuments: Story = {
  args: {
    ariaLabel: "Документы папки",
    head: (
      <SidebarHead>
        <Tile size="sm" tone="accent" aria-hidden="true">
          M
        </Tile>
        <SidebarTitle>ML-курсовая</SidebarTitle>
        <Icon name="chevron-down" size="sm" aria-hidden />
        <IconButton label="Поиск" tooltip={false}>
          <Icon name="search" size="md" />
        </IconButton>
      </SidebarHead>
    ),
    zones: (
      <SidebarZones aria-label="Зоны папки">
        <SidebarZoneTab icon="agents" label="Агенты" />
        <SidebarZoneTab icon="chat" label="Чаты" />
        <SidebarZoneTab icon="document" label="Документы" active />
      </SidebarZones>
    ),
    children: (
      <>
        <SidebarDivider />
        <SidebarPaneHead>
          <span>Документы</span>
          <IconButton size="sm" label="Новый документ" tooltip={false}>
            <Icon name="plus" size="md" />
          </IconButton>
        </SidebarPaneHead>
        <SidebarList>
          <SidebarGroup>Главы</SidebarGroup>
          <ListRow
            active
            leading={<Icon name="document" size="md" className="shrink-0" />}
            title="Глава 1. Обзор литературы.md"
          />
          <ListRow
            leading={<Icon name="document" size="md" className="shrink-0" />}
            title="Глава 2. Методология.md"
          />
          <ListRow
            leading={<Icon name="document" size="md" className="shrink-0" />}
            title="Заключение.md"
          />
        </SidebarList>
      </>
    ),
  },
};

export const LooseChats: Story = {
  args: {
    ariaLabel: "Чаты без папки",
    head: (
      <SidebarHead>
        <SidebarLooseBadge />
        <SidebarTitle>Без папки</SidebarTitle>
        <Icon name="chevron-down" size="sm" aria-hidden />
        <IconButton label="Новый чат" tooltip={false}>
          <Icon name="plus" size="md" />
        </IconButton>
      </SidebarHead>
    ),
    children: (
      <SidebarList>
        <SidebarGroup>Закреплённые</SidebarGroup>
        <ListRow active title="Как оформить список литературы" />
        <SidebarGroup>Сегодня</SidebarGroup>
        <ListRow title="Перевод аннотации на английский" />
        <ListRow title="Подбор формулы для F1-меры" />
      </SidebarList>
    ),
  },
};

export const Sources: Story = {
  args: {
    ariaLabel: "Источники",
    head: (
      <SidebarHead>
        <SidebarTitle>Источники</SidebarTitle>
        <IconButton label="Поиск" tooltip={false}>
          <Icon name="search" size="md" />
        </IconButton>
      </SidebarHead>
    ),
    zones: (
      <SidebarZones aria-label="Разделы источников">
        <SidebarZoneTab icon="database" label="Базы знаний" active />
        <SidebarZoneTab icon="tag" label="Теги" />
        <SidebarZoneTab icon="document" label="Все источники" />
      </SidebarZones>
    ),
    children: (
      <>
        <SidebarDivider />
        <SidebarPaneHead>
          <span>Базы знаний</span>
          <IconButton size="sm" label="Новая база знаний" tooltip={false}>
            <Icon name="plus" size="md" />
          </IconButton>
        </SidebarPaneHead>
        <SidebarList>
          <ListRow active title="Курсовая по RAG" meta="14" />
          <ListRow title="Оформление по ГОСТ" meta="9" />
          <ListRow title="Эксперименты и метрики" meta="19" />
        </SidebarList>
      </>
    ),
  },
};

export const MyAgents: Story = {
  args: {
    ariaLabel: "Мои агенты",
    head: (
      <SidebarHead>
        <SidebarTitle>Мои агенты</SidebarTitle>
        <IconButton label="Поиск" tooltip={false}>
          <Icon name="search" size="md" />
        </IconButton>
        <IconButton label="Создать агента" tooltip={false}>
          <Icon name="plus" size="md" />
        </IconButton>
      </SidebarHead>
    ),
    segmented: (
      <SidebarSegmentedWrap>
        <SegmentedControl
          label="Фильтр агентов"
          value="all"
          onValueChange={() => {}}
          disableTooltip
          options={[
            { value: "all", icon: "layout-grid", label: "Все агенты" },
            { value: "own", icon: "circle-user", label: "Свои агенты" },
            { value: "lib", icon: "sources", label: "Из библиотеки" },
          ]}
        />
      </SidebarSegmentedWrap>
    ),
    footer: (
      <ListRow
        leading={<Icon name="layout-grid" size="md" className="shrink-0" />}
        title="Библиотека агентов"
      />
    ),
    children: (
      <SidebarList>
        <SidebarGroup>В папках</SidebarGroup>
        <ListRow
          active
          leading={
            <Tile size="sm" tone="accent" aria-hidden="true">
              А
            </Tile>
          }
          title="Аналитик литературы"
        />
        <ListRow
          leading={
            <Tile size="sm" tone="info" aria-hidden="true">
              М
            </Tile>
          }
          title="Методолог"
        />
        <SidebarGroup>Библиотека</SidebarGroup>
        <ListRow
          leading={
            <Tile size="sm" tone="success" aria-hidden="true">
              К
            </Tile>
          }
          title="Нормоконтролёр"
        />
      </SidebarList>
    ),
  },
};
