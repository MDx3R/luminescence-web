# Storywright: пробелы по дизайн-системе

Здесь только варианты из `luminescence-design/design-system/project/components`, которые в web ещё не вынесены в отдельную сторью или не собираются из существующих частей.

## Composer (главная и чат)

| Состояние в системе | В web | Стори |
|---|---|---|
| Покой (пустое поле) | `HomeComposer` | `features/home/HomeComposer/Rest` |
| Покой с текстом | `HomeComposer` | `features/home/HomeComposer/WithDraft`, `SendReady` |
| Запись голоса | `VoiceRecorder` в чате, не на главной | нет |
| Список `#` (источники) | `HashMentionList` в `Composer` | нет: нужен изолированный кадр поповера |
| Список `@` (агенты в тексте) | нет на главной; в чате частично | нет |
| Полоса «Сейчас работают» | нет | нет |
| Полоса «Правки» | нет | нет |

## AgentPicker

| Состояние | Стори |
|---|---|
| Закрытый чип | `features/chats/AgentPicker/ChipRest` |
| Открытое меню с выбором | `features/chats/AgentPicker/MenuOpen` (сборка из `EntityAvatar`, без живого `PresetMenu`) |
| Строка поиска с фильтром | нет |
| Подвал «Библиотека агентов» | нет |

## Прочее

| Компонент | Заметка |
|---|---|
| Rail / Activity | сторис есть с русскими id; в набор owned-visual не входит, пока не переименованы |
| Toast | в системе есть; сторис на main с русскими id |
| Chip (отдельно от Composer) | `ComposerChip` не вынесен в атомарную сторью |