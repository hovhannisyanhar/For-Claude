# «Кино»: команды

## Команды

`npm run new -- <slug> --cinema` → `npm run cost -- <slug>` → `npm run tts -- <slug>` (`--only=2,5` — отдельные сцены) → `npm run tighten -- <slug>` → `npm run stills -- <slug> …` → `npm run render -- <slug>` → `npm run review -- <slug>` → `npm run tiktok -- <slug>` (версия TikTok/Shorts). `npm run insta -- <slug>` — только обложка (посмотреть до рендера или после правки); `render` делает её сам, отдельно после него не запускать.

**Без лишних шагов** (на результат не влияет, экономит время и токены):
- Скрипты вызывать `npm run -s …`. Свои просмотрщики кадров, склейки и ffmpeg-команды не писать: всё ниже уже есть в скриптах.
- **Кадры в нужные моменты** — одной командой: `npm run scenes3d -- <slug> --stills --at="1:0.2,1.6,4.5 3:2.0"` (сцена:секунды; секунда слова из вывода `tighten` + 0,13) или `--at=0.1,0.5,0.9` (доли длины, все сцены) → листы `out/<slug>/scenes2d/sheet-N.jpg`, 2 сцены на лист, кадры 540×960. После правки снимать только исправленные сцены. Крупный кроп — `--w=1080 --h=1920`.
- **Ошибка в файле сцены** — скрипт сразу выходит с текстом и строкой ошибки (раньше ждал до 10 минут). Если `--stills` молчит дольше 2 минут — остановить и разбираться, а не ждать.
- **Долгое** (клипы ~3 мин, рендер ~5 мин) — одной фоновой командой `npm run -s scenes3d -- <slug> && npm run -s render -- <slug>` (`run_in_background`), пока идёт — посты, саундтреки, кадр для комментария. О завершении придёт уведомление: `sleep` и опрос лога не нужны.
- **Один перерендер на все замечания**: сначала просмотреть все листы `review` и собрать список, исправить всё, проверить `--stills`, затем `scenes3d --only=<исправленные>` и один `render`. Правка только субтитров, постера или обложки клипов не требует.
- `tmdb`: номера картинок — на листе, в выводе только размеры. `get … --from=stills|posters|person-<id>` берёт номер из любого уже полученного списка, заново запрашивать его не нужно.
- `cutout`: по одному кадру за запуск и по очереди (`a && b`), не параллельно и не вместе с рендером: два сразу не помещаются в память, процесс убивает система.

**3D (Пиксар):**
- План сцены — функция в `scenes3d/<slug>.js`, возвращает `{cam, focus, update(t)}`; имя плана = `set` сцены в сценарии.
- Черновые кадры: `npm run scenes3d -- <slug> --stills [--at=0.5]` → `out/<slug>/scenes3d/` (540×960, ~5 с/кадр в облаке).
- Клипы: `npm run scenes3d -- <slug> [--only=2,5]` → `public/generated/<slug>/clips/scene-N.mp4`; `npm run render` сам подставляет их вместо 2D.
- Финальные клипы — на MacBook пользователя (GPU, на macOS включается сам, иначе `SCENES3D_GPU=1`); в облаке ~13 с/кадр — только проверка. Озвучку (`public/generated/<slug>/*.mp3` + `manifest.json`) коммитить `git add -f`.
- На Mac без Playwright: `npm install --no-save playwright@<версия>` перед `npm run scenes3d`; первый `npm run render` на новом компьютере требует интернет.
- Рабочая папка на Mac пользователя — `~/Downloads/For-Claude-git` (клон с git; `~/Downloads/For-Claude` — старый zip без git, не использовать). Команды давать с `cd ~/Downloads/For-Claude-git` и `git pull origin claude/zen-bohr-8z10y2`, рендер — с `caffeinate -dims` (иначе Mac засыпает).
- Сидящие герои в 3D — поза `seiza` на настоящем стуле (сиденье ~0.2, стол ~0.42), не опускать стоящую фигурку в пол: иначе «сидят под столом» («Треугольник печали»). Проверять на черновом кадре, что над столом видны плечи и руки.
- Фото-стикер не должен попадать в зону текста (y≈290–700): ставить стикер выше/ниже или сдвигать текст сцены полем `textY` (напр. 1180 — текст под стикером, «Треугольник печали»).
- Лаборатория стилей: `lab/styles/scene.js` (3D, `?style=pixar|diorama|…`), `lab/styles/flat.html` (2D, `?style=vector|…`); кадр — `node lab/styles/shot.cjs pixar diorama 2d-vector --w=1080 --h=1920`; анимация → mp4 — `lab/styles/frames.cjs` (`window.renderAt(t)`). 2D — Chromium с `--disable-gpu`, 3D — WebGL через SwiftShader.
- Постеры, кадры и фото актёров — официальный API TMDB (токен — секрет облачной среды, прокси подставляет сам; локально — `TMDB_TOKEN`): `npm run tmdb -- search "Original Title" --year=2024` (`--tv` для сериала) → `posters <slug> <id>` / `stills <slug> <id>` / `cast <slug> <id>` → `person <slug> <personId> --movie=<id>` → посмотреть контакт-лист `out/<slug>/tmdb/*-sheet.jpg` → `get <slug> <номер из последнего списка> --as=poster` (оригинал в `public/assets/<slug>/`, источник в `credits.json`).
- **Свежая облачная сессия** («Кунг-фу жеребец»): если `npm run tmdb` получает 403 от прокси на api.themoviedb.org, сессия запущена в окружении Default — перевести её в окружение «For-Claude» (там TMDB, ElevenLabs и разрешённые хосты), `switch_environment` в режиме network_only. `npm ci` — только если нет `node_modules/.bin/remotion` (в «For-Claude» его ставит setup-скрипт). rembg и модель вырезки ставит setup-скрипт «For-Claude»; если их нет, `npm run cutout` доставит сам.
