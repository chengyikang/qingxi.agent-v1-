# Qingxi · Parallel Letters

**V10 · Play in a browser**　[中文说明](README.zh-CN.md) · [All versions](https://github.com/chengyikang/qingxi.agent-v1-#readme) · [Changes](CHANGELOG.md)

Qingxi is a Chinese-language companion and a collection of short, playable stories. One evening, the night market and a reading class in Chang’an both ask for the last lantern. A cautious Qingxi suggests lighting the bridge. A curious one checks when the market closes and finds a way to share the light. You decide which idea to pursue.

**[Download Lite](https://github.com/chengyikang/qingxi.agent-v1-/raw/refs/heads/qingxi-v10/offline/Qingxi_v10_lite.html)** · [Download original artwork edition](https://github.com/chengyikang/qingxi.agent-v1-/raw/refs/heads/qingxi-v10/offline/Qingxi_v10.html) · [Source ZIP](https://github.com/chengyikang/qingxi.agent-v1-/archive/refs/heads/qingxi-v10.zip)

Save one HTML file, then open it in Chrome or Edge. If GitHub displays the source, use **Download raw file** or **Save link as**. The two editions have identical gameplay. Lite embeds WebP illustrations. The larger file embeds the original PNG sheets. The offline page needs no account, installation, server or API key. Its replies use local rules and authored dialogue. **The interface and stories are in Simplified Chinese.** The labels below match the buttons in the app.

<img src="tools/lite/qingxi-worlds.webp" alt="Qingxi holding her cat in six outfits, from sky courier to sea chart maker" width="700">

## Start here

| Goal | Navigation |
| --- | --- |
| Try a story without setting anything up | **平行世界 → 云鲸**, then pick a letter route |
| Play a longer game | **平行世界 → 长安 → 七夜灯会** for resource management, or **平行世界 → 十三站 → 进入循环** for the time loop |
| Create a character | **人格工坊** for eight traits, **换性格** for presets, **旅行衣橱** for outfits |
| Write a story | **平行世界 → 故事工坊 → 写一部故事** for the editable sample |
| Move a save | Gear menu → **导出** in the old build, then **导入** in this build |

## V10 | Memory on your terms

Open **时光册 → 写一张** to save a memory. In **聊天**, use **选记忆** below the composer to search by keyword or review recent entries. You can also use the current draft as the search query. Pick one card, check its source, and remove it at any point before sending. Cards marked **仅自己看** (private) never appear here. Editing or deleting a selected card, or marking it private, detaches it. Offline chat quotes the selected record locally. If a model is enabled, a separate confirmation shows the exact text and the one-turn scope before sending. The model may quote it in its answer. Chat history and backups can retain those answers. Server-side retrieval in the full application remains separate. **今日手记** in the study room reflects the local day, completed study, and your displayed travel keepsake. [Selection and consent](frontend/src/companion/recall.mjs).

[Previous build · V9](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v9)

## V9 | Story library and branching editor

Open **平行世界 → 故事工坊** for a library of six playable scripts. The original seventh-world editor remains available. Start from the sample or import its older two-ending world pack. Write one scene per line, for example `1 | The bell rings | Follow > 2 | Wait > 3`. A line with only an ID and text is an ending. Prefix an action with `?` to reveal it after inspecting the cat’s clue. The editor checks the start scene, unique IDs, destinations, reachability and cycles. PNG, JPEG or WebP artwork up to 100 KB is optional. Exported scripts include authored text and artwork but omit play progress. [Format and validation](frontend/src/companion/library.mjs).

[Previous build · V8](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v8)

## V8 | A shared study room

In **自习室 → 共同家园**, choose a spot by the window, shelf, desk or bed. Place a collected souvenir, swap two pieces by selecting an occupied item, or put one away without losing the letter. The lamp toggles between warm light and a starry night. Four positions and the lamp are saved. Each city counter leads back to its unfinished collection. [Room logic](frontend/src/companion/cabin.mjs).

[Previous build · V7.1](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v7.1)

## V7.1 | Midnight at Station Thirteen

Open **平行世界 → 十三站 → 进入循环**. Two investigations take you from 23:58 to midnight. Switch between your companion and her cat to search different places. Carry exactly one clue into the next loop, then find its counterpart before the clock strikes. Both endings remain in the case log. Closing the page resumes the current loop. [Rules and clues](frontend/src/companion/rail.mjs).

[Previous build · V7](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v7)

## V7 | Seven Nights in Chang’an

Select **平行世界 → 长安 → 七夜灯会**. Spend lamp oil on seven consecutive nights. A market earns oil, a school teaches residents and a bridge brings people together. Your first night changes the request on night three. Watch the oil counter before confirming a choice. Read the closing letter after night seven. Replaying this campaign leaves your V6 travel collection intact. The campaign is saved after each decision. [Story and rules](frontend/src/companion/lantern.mjs).

[Previous build · V6.1](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v6.1)

## V6.1 | Compare and refine personalities

Open **人格工坊** and press **记为对照** to freeze a trial reply. Change any of the eight rows, then use **换一句** to preview both sets in the same situation. The comparison remains local to that dialog. Lock individual rows to protect them from preset resets and card imports. The adjustment log stores up to 12 manual or confirmed changes per preset. Restore a prior profile or erase the log without losing chat.

[Previous build · V6](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v6)

## Which file should I share?

| File | Export from | Includes |
| --- | --- | --- |
| Personality card | 人格工坊 | Preset number and eight choices |
| Two-ending world | 创造第七个世界 | One setting, two actions, two letters and an art index |
| Branching script | 故事工坊 | Scene graph, text, clue and any attached illustration |
| Full save | Gear menu | Personal progress and local data. Keep this one private. |

The first three formats have separate import buttons. The story library can also open a two-ending world. Up to six scripts can coexist with the original custom world.

## A first trip in three minutes

1. Open **人格工坊** (personality workshop) under the portrait. Give your companion and her cat names. Choose **求证** (investigate) on the **决策** row. Click **保存设定** to save.
2. Open **平行世界 → 长安** (Parallel Worlds → Chang’an). If the third option is hidden, ask the cat to find a clue. Choose the option to move the light when the market closes.
3. Read the second scene, select the three locations in order, and press **确认答案**. A wrong guess costs nothing. Use the cat’s perspective for a hint.
4. Choose **带回书桌**. Open **自习室** (study room) and click the new desktop ornament. In local chat, send `读读回信` to hear about the trip. Other souvenirs stay in **旅行收藏**.

## V6 features carried forward

| Feature | How it works |
| --- | --- |
| Six personality presets | **换性格** opens the original campus gallery. Each preset remembers its own choices for tone, support style, initiative, decision style, expressiveness, personal space, humor and cooling off. Names are shared. |
| Preference suggestions | In local chat, request the same different support style twice. Try `先听我说` (just listen), `问问我` (ask me a question) or `给点建议` (give advice). You can accept, apply only to that turn, lock the current preference, or undo an accepted change in the workshop. There is no background model training. |
| Outfits | **旅行衣橱** changes the travel outfit automatically or pins one for daily use. Rename the current world and outfit there. Returning to campus restores the selected campus portrait unless a travel outfit is pinned. |
| Replay | Each built-in world offers two regular choices and a third one that depends on decision style. Replay with three different decision styles to collect all five outcomes. Each choice has a follow-up puzzle. Letters remain in the collection after replay. |
| Study together | Complete a focus session to add one page to the companion’s project. Three pages form a volume. Progress is calculated from retained study sessions. |
| Your own world | **创造第七个世界** opens an editor for one user story with a rule, a job, an outfit description, a clue and two playable endings. Use **试填** for a working example. Choose from six portraits. Editing story content resets just that story’s collection. |

## Six settings and their rules

| Select | Setting and Qingxi’s role | Second scene |
| --- | --- | --- |
| 云鲸 | **Cloud Whale Post**. A navigator in a mint cape charts routes between moving islands. | Stamp the stops in travel order. |
| 十三站 | **Station Thirteen**. A conductor with a pocket watch rides a train that resets at midnight. | Keep the one piece of evidence that resolves this route. |
| 借梦 | **Dream Bookshop**. A bookbinder in a violet cloak joins two sounds into a dream. | Arrange two sound cues. Text labels make sound optional. |
| 长安 | **Lanterns of Chang’an**. In an alternate Tang capital with open nights, a keeper in a scarlet skirt distributes light. | Schedule the market, school and bridge across three watches. |
| 汴京 | **Bianjing Gazette**. A proofreader in a bamboo-green jacket works for an alternate Song daily. | Select two independent sources to verify a report. |
| 海图 | **Maritime Atlas Office**. A surveyor in indigo maps ports with local pilots in an alternate Ming setting. | Pick two terms that honor both parties’ commitments. |

The last three settings are historical fiction. Collect one letter from each city to unlock a note, then all 30 for a final message. The optional custom story has two separate keepsakes.

## Save files, sharing and privacy

- Before moving the page, open the gear menu and choose **导出** (export). In the new page choose **导入** (import). Releases from V6 onward use a compatible JSON envelope. Import into the newer release and retain a backup for older builds. Keep the old JSON if you may go back. Moving an HTML file or switching browser profiles can change which storage is accessible.
- **Full backups are plaintext.** They can include chat, notes, private cards, goals, settings and story state. Keep them private. A browser backup does not replace a server database.
- A **personality card** from the workshop contains only the base preset and eight values. A **world pack** from the editor contains the authored text and an illustration index. Review what you wrote before sharing. Each format has its own import button.
- The offline build blocks network connections. Local replies recognize a limited set of Chinese phrases. In the optional model modes, the eight custom choices can be sent as numbers. Custom names, travel saves and journal cards are not automatically included as new profile fields. Anything you type into a connected chat can reach the configured service.

## Run from source

```bash
git clone --branch qingxi-v10 --single-branch https://github.com/chengyikang/qingxi.agent-v1-.git qingxi
cd qingxi
python tools/build_demo.py
```

Python 3.10+ and the standard library are enough for the offline build. Open the generated HTML in [offline/](offline/). Make changes in the source files first. Rebuilding replaces both generated pages.

| Mode | Entry point | Data and costs |
| --- | --- | --- |
| Offline | One HTML file | Browser storage. No model calls. |
| Local launcher | `python -m launcher.start_ai` or [Start_AI.cmd](launcher/Start_AI.cmd) | On first run edit the generated `ai.env` using [the example](launcher/ai.env.example), then restart. Open the local URL and confirm **启用 AI**. The launcher sends the current message, settings and up to six recent turns from this session. Provider charges may apply. |
| Full application | [Setup guide](docs/setup.md#docker) · [Docker Compose](docker-compose.yml) | Next.js, FastAPI and PostgreSQL. The connected backend may add retrieved context and call the model for memory and profile updates. Intended for local use. Browser IDs do not provide authentication. |

Keep local configuration and exported data out of Git. For more detail see [setup](docs/setup.md), [gameplay](docs/play.md) and the [backend notes](backend/README.md) in Chinese.

## Where to make changes

| Task | Files |
| --- | --- |
| Change personality or feedback | [Trait rules](frontend/src/companion/temper.mjs) · [Workshop UI](frontend/src/companion/workshop.mjs) · [Model preferences](backend/qingxi_roles.py) |
| Write a route or puzzle | [World text](frontend/src/companion/journeys.mjs) · [Puzzle data and validation](frontend/src/companion/trials.mjs) |
| Change saves or story progress | [Save migration](frontend/src/companion/core.mjs) · [World state](frontend/src/companion/voyage.mjs) |
| Edit travel screens | [Views](frontend/src/companion/atlas.mjs) · [Events](frontend/src/companion/travel-controls.mjs) · [Pixel scenes](frontend/src/companion/horizon.mjs) · [Styles](frontend/src/companion/horizon.css) |
| Work on campus features | [App entry](frontend/src/companion/app.mjs) · [Campus story](frontend/src/companion/story.mjs) · [Journal](frontend/src/companion/journal.mjs) · [Developer index](docs/development.md) |

### Checks

Run the following from the project root. Use Node.js 22.18+ for the JavaScript suite. Browser checks use Playwright with Chromium or a local Chrome executable specified by `CHROME_PATH`. The launcher test uses a simulated upstream service.

```bash
node tests/voyage.mjs
node tests/voyage.cjs
node tests/releases.cjs
python -X utf8 tests/test_lite.py
```

The integrated browser suite runs the workshop, both campaigns, room, library and recall flow together. The first test covers migration, 30 built-in routes, both custom endings, saves and consent. The browser test exercises the UI, local chat, outfit selection, exports and imports. See [all regression checks](docs/development.md) and [the version index](docs/roadmap.md).

## License

MIT
