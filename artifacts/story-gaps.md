# Story gaps

Компоненты системы из `luminescence-design/design-system/project/components`, которых в web пока нет как переиспользуемой реализации на нескольких экранах. Стори для них не добавляли.

| Компонент системы | Примечание |
| --- | --- |
| Activity | Отдельного модуля нет; роль закрывает `ActivityBar` |
| AgentCard | Карточка только в библиотеке агентов |
| AgentPicker | Только в сценариях создания агента |
| Ask | Состояние страницы чата, не выделенный компонент |
| Chart | Нет в `src/` |
| Citation | Разметка в сообщениях чата |
| CommandPalette | Нет в `src/` |
| Comment | Контур комментариев в редакторе |
| Composer | Полный `Composer` чата не вынесен; частично `HomeComposer`, `SideComposer` |
| Cover | Нет в `src/` |
| Document | Экран документа, не атом |
| EditingIsland | Острова только в экране документа |
| FolderPicker | Нет в `src/` |
| FolderSettings | Нет в `src/` |
| Island | Острова документа |
| Kbd | Разметка `kbd`, отдельного компонента нет |
| ListRow | Строка закрыта в `folders-panel` |
| Message | Разметка в `features/chats/components` |
| ModelPicker | Только меню модели в чате |
| Panel | Оболочка сайдбара, не атом |
| Participants | Нет в `src/` |
| Permission | Нет в `src/` |
| Picker | Обобщённый пикер не вынесен |
| Rail | В web — `ActivityBar` (есть стори) |
| Sidebar | Оболочка `workspace` |
| SourcePicker | Пикер в features/sources и чате |
| Tile | Нет отдельного компонента |
| WorkspaceHeader | Нет в `src/` |

Компоненты с существующими стори (боевые, несколько экранов): Button, IconButton, Icon, Field, Input, Textarea, Checkbox, Switch, Radio, Tabs, Menu, Popover, Dialog, Tooltip, ContextMenu, NativeSelect, StatusIndicator, EntityAvatar, Spinner, RingSpinner, Toast, ChipRadioGroup, SegmentedControl, RadioCard, MoreToggle, ToolbarDivider, ResizeHandle, NewBadge, ActivityBar, SidebarToggle, HomeComposer (часть Composer).