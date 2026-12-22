# Renamed variables and functions

Only local names changed. Names other groups import (`h`, `registerView`, `navigate`, `api`, `execute` ...), API fields (`source_code`, `is_hidden` ...) and CSS classes are the same as before. `diagnostics.js` (shared with Group 8) and Group 9's Compare page were not renamed.

## `js/api.js`

| Before | Now |
|---|---|
| `timer` | `timeoutTimer` |
| `res` | `httpResponse` |
| `err` | `requestError` |
| `asText` | `toText` |
| `v` | `value` |
| `raw` | `rawStatus` |
| `alias` | `alternativeName` |
| `r` | `response` |
| `list` | `languageList` |
| `l` | `language` |
| `wrap` | `toApiResult` |
| `error` | `errorMessage` |

## `js/app.js`

| Before | Now |
|---|---|
| `root` | `rootElement` |
| `isDark` | `isDarkTheme` |
| `statusEl` | `apiStatusElement` |
| `pollHealth` | `updateApiStatus` |
| `up` | `isApiOnline` |
| `info` | `languageList` |
| `avail` | `availableLanguageCount` |
| `l` | `language` |

## `js/router.js`

| Before | Now |
|---|---|
| `views` | `registeredViews` |
| `current` | `currentView` |
| `navEl` | `navElement` |
| `containerEl` | `containerElement` |
| `rerender` | `rerenderCurrentView` |
| `query` | `queryString` |
| `go` | `showViewFromUrl` |
| `path` | `requestedViewId` |
| `err` | `error` |
| `a` | `navLink` |
| `active` | `isActive`, `activeLink` |
| `v` | `view` |

## `js/dom.js`

| Before | Now |
|---|---|
| `attrs` | `attributes` |
| `name` | `tagName` |
| `rest` | `selectorParts` |
| `el` | `element` |
| `part` | `selectorPart` |
| `k` | `attributeName` |
| `v` | `attributeValue`, `storedValue` |
| `c` | `child` |

## `js/ui.js`

| Before | Now |
|---|---|
| `cls` | `selector` |
| `head` | `headerRow` |
| `c` | `column` |
| `body` | `bodyRows` |
| `value` | `cellValue` |
| `fieldCount` | `generatedFieldCount` |
| `attrs` | `attributes` |
| `el` | `selectElement`, `toastElement` |
| `o` | `option` |
| `ms` | `durationMs` |
| `area` | `toastArea` |

## `js/pages.js`

| Before | Now |
|---|---|
| `p` | `page` |
| `mod` | `pageModule` |
| `err` | `error` |

## `js/code-panel.js`

| Before | Now |
|---|---|
| `lang` | `selectedLanguage` |
| `output` | `outputConsole` |
| `runBtn` | `runButton` |
| `submitBtn` | `submitButton` |
| `busy` | `isBusy` |
| `text` | `consoleText`, `stdinText` |
| `err` | `error` |
| `id` | `languageId` |

## `js/editor.js`

| Before | Now |
|---|---|
| `CM` | `CodeMirrorLibrary` |
| `opts` | `options` |
| `cm` | `codeMirror` |
| `ed` | `editorInstance` |
| `marked` | `markedLines` |
| `c` | `cursor` |
| `v` | `newValue` |
| `px` | `fontSizePx` |
| `d` | `diagnostic` |
| `idx` | `lineIndex` |
| `cls` | `cssClass` |
| `m` | `markedLine` |
| `col` | `column` |
| `pos` | `position` |
| `ta` | `textArea` |
| `e` | `event` |
| `s` | `selectionStart` |
| `before` | `linesBeforeCursor` |
| `n` | `charactersSoFar` |
| `l` | `lineText` |

## `js/views/api-check.js`

| Before | Now |
|---|---|
| `runBtn` | `runButton` |
| `onlyAvailable` | `onlyAvailableCheckbox` |
| `tbody` | `tableBody` |
| `details` | `detailsConsole` |
| `t` | `columnTitle` |
| `rows` | `languageRows` |
| `lang` | `language` |
| `judge` | `judgeResult` |
| `item` | `addEndpointResult` |
| `ok` | `isOk` |
| `up` | `isApiOnline` |
| `passed` | `passedCount` |
| `failed` | `failedCount` |
| `mocked` | `mockedCount` |
| `skipped` | `skippedCount` |
| `info` | `languageInfoById` |
| `l` | `languageInfo` |
| `row` | `languageRow` |
| `meta` | `languageInfo` |
| `c` | `resultCell` |
| `total` | `totalTimeMs` |
| `i` | `checkIndex` |

## `pages/shared/data.js`

| Before | Now |
|---|---|
| `forced` | `forcedDemoMode` |
| `res` | `response` |
| `list` | `extractList` |
| `key` | `listKey` |
| `query` | `queryString` |
| `t` | `testCase` |
| `i` | `testCaseIndex` |
| `sid` | `studentId` |
| `qid` | `questionId` |
| `norm` | `normalizedFilter` |
| `v` | `filterValue` |
| `numMark` | `numericMark` |

## `pages/shared/demo.js`

| Before | Now |
|---|---|
| `SEED` | `STARTER_QUESTIONS` |
| `load` | `loadFromBrowser` |
| `raw` | `storedJson` |
| `save` | `saveToBrowser` |
| `questions` | `loadQuestions` |
| `submissions` | `loadSubmissions` |
| `ok` | `successResponse` |
| `notFound` | `notFoundResponse` |
| `what` | `itemName` |
| `q` | `question`, `candidate`, `storedQuestion` |
| `rest` | `summary` |
| `t` | `testCase` |
| `found` | `match` |
| `a` | `testCaseA`, `submissionA` |
| `b` | `testCaseB`, `submissionB` |
| `all` | `allQuestions`, `allSubmissions` |
| `i` | `index`, `testCaseIndex` |
| `item` | `candidate` |
| `clean` | `normalizeOutput` |
| `s` | `text`, `storedSubmission`, `submission`, `candidate` |
| `l` | `line` |
| `full` | `fullQuestion` |
| `tests` | `orderedTestCases` |
| `test` | `testCase` |
| `stdinVal` | `testInput` |
| `expectedVal` | `expectedOutput` |
| `run` | `executionResult` |
| `r` | `result` |
| `compileRow` | `compileErrorResult` |
| `fullQ` | `fullQuestion` |
| `qid` | `questionId` |
| `sid` | `studentId` |
| `now` | `submittedAt` |
| `seen` | `seenKeys` |
| `copy` | `visibleSubmission` |
| `sub` | `submission` |

## `pages/shared/results.js`

| Before | Now |
|---|---|
| `level` | `difficulty` |
| `iso` | `isoTimestamp` |
| `d` | `date` |
| `sub` | `submission` |
| `short` | `isShort` |
| `r` | `result` |
| `i` | `index` |
| `idx` | `testNumber` |
| `st` | `executionStatus` |
| `secret` | `isConcealed` |
| `pre` | `codeCell` |
| `cls` | `extraClass` |
| `out` | `actualOutput` |
| `err` | `errorOutput` |

## `pages/exercises/index.js`

| Before | Now |
|---|---|
| `state` | `pageState` |
| `top` | `bannerHost` |
| `subNav` | `pageTabs` |
| `body` | `pageBody` |
| `mode` | `currentMode` |
| `s` | `submission`, `latestSubmission` |
| `sub` | `submission`, `latestSubmission` |
| `max` | `maxMark` |
| `renderSubNav` | `renderPageTabs` |
| `active` | `activeTabId`, `isSelected` |
| `tab` | `tabLink` |
| `id` | `tabId` |
| `search` | `searchInput` |
| `latestByEx` | `latestSubmissionByQuestion` |
| `preloadCode` | `submissionIdToRestore` |
| `q` | `searchText` |
| `shown` | `matchingExercises` |
| `e` | `exercise` |
| `prefillSub` | `submissionToRestore` |
| `res` | `response` |
| `ex` | `exercise` |
| `t` | `testCase` |
| `sample` | `firstSampleTest` |
| `initialLang` | `initialLanguageId` |
| `idx` | `index`, `testNumber` |
| `chosenLang` | `chosenLanguageId` |
| `langPicker` | `languagePicker` |
| `l` | `language` |
| `langId` | `languageId` |
| `sid` | `currentStudentId` |
| `subRes` | `submissionResponse`, `submissionsResponse` |
| `done` | `completedCount` |
| `total` | `totalCount` |
| `currentSub` | `currentSubmission` |
| `full` | `fullSubmission` |
| `load` | `loadExercises` |
| `exRes` | `questionsResponse` |
| `qid` | `questionId` |
| `target` | `exerciseToOpen` |
| `exFilter` | `exerciseFilter` |
| `allSubs` | `submissions` |
| `exTitles` | `exerciseTitles` |
| `tbl` | `submissionsTable` |
| `extra` | `remainingTestCount` |
| `r` | `result` |
| `i` | `index` |
| `st` | `executionStatus` |
| `fbBox` | `feedbackBox` |
| `viewCodeBtn` | `viewCodeButton` |
| `init` | `loadPage` |

## `pages/lecturer/index.js`

| Before | Now |
|---|---|
| `state` | `pageState` |
| `top` | `bannerHost` |
| `body` | `pageBody` |
| `mode` | `currentMode` |
| `s` | `submission`, `candidate` |
| `list` | `errorList` |
| `e` | `validationError`, `question` |
| `newBtn` | `newQuestionButton` |
| `showArchivedIn` | `showArchivedCheckbox` |
| `exercises` | `questions` |
| `count` | `testCaseCount` |
| `ex` | `question` |
| `res` | `response` |
| `titleIn` | `titleInput` |
| `langOpts` | `languageOptions` |
| `l` | `language` |
| `langSel` | `languageSelect` |
| `maxMarkIn` | `maxMarkInput` |
| `descIn` | `descriptionInput` |
| `el` | `errorElement` |
| `generalMsgs` | `generalMessages` |
| `err` | `validationError` |
| `key` | `fieldName` |
| `rows` | `testCaseRows` |
| `a` | `testCaseA` |
| `b` | `testCaseB` |
| `t` | `testCase` |
| `i` | `index` |
| `tbody` | `testCaseTableBody` |
| `r` | `testCase`, `result` |
| `inBox` | `stdinInput` |
| `outBox` | `expectedOutputInput` |
| `visSel` | `visibilitySelect` |
| `rmBtn` | `removeButton` |
| `addTestBtn` | `addTestCaseButton` |
| `persist` | `validateAndSaveQuestion` |
| `saved` | `saveResponse` |
| `errs` | `validationErrors` |
| `archiveBtn` | `archiveButton` |
| `delBtn` | `deleteButton` |
| `yes` | `isConfirmed` |
| `d` | `deleteResponse` |
| `saveBtn` | `saveButton` |
| `reload` | `reloadQuestions` |
| `target` | `questionToOpen` |
| `exFilter` | `exerciseFilter` |
| `showFilter` | `attemptFilter` |
| `allSubs` | `submissions` |
| `exTitles` | `exerciseTitles` |
| `tbl` | `submissionsTable` |
| `active` | `isSelected` |
| `sub` | `submission` |
| `rerunBtn` | `rerunButton` |
| `done` | `completedCount` |
| `tot` | `totalCount` |
| `row` | `submissionRow` |
| `fbIn` | `feedbackInput` |
| `markIn` | `markInput` |
| `val` | `markText` |
| `num` | `markValue` |
| `qid` | `questionId` |
| `exTitle` | `exerciseTitle` |
| `filter` | `submissionFilter` |
| `subRes` | `submissionsResponse` |
| `init` | `loadPage` |
| `exRes` | `questionsResponse` |
| `wantedEx` | `requestedExerciseId` |

## `js/languages.js`

| Before | Now |
|---|---|
| `l` | `language` |
| `lang` | `language` |
| `m` | `declarationMatch` |

## `js/views/playground.js`

| Before | Now |
|---|---|
| `lang` | `selectedLanguage` |
| `availability` | `languageInfoById` |
| `running` | `isRunning` |
| `saveTimer` | `draftSaveTimer` |
| `langSelect` | `languageSelect` |
| `p` | `paradigm` |
| `id` | `languageId` |
| `resetBtn` | `resetButton` |
| `downloadBtn` | `downloadButton` |
| `n` | `fontSizePx` |
| `runBtn` | `runButton` |
| `langMeta` | `languageDetails` |
| `cursorPos` | `cursorPosition` |
| `badge` | `statusBadge` |
| `resultMsg` | `resultMessage` |
| `resultMeta` | `resultTimings` |
| `tabs` | `resultTabs` |
| `outPre` | `outputConsole` |
| `diagList` | `diagnosticList` |
| `panel` | `resultPanel` |
| `l` | `language`, `line`, `languageInfo` |
| `c` | `column` |
| `updateLangMeta` | `updateLanguageDetails` |
| `a` | `languageInfo`, `temporaryLink` |
| `forLang` | `requestedLanguageId` |
| `ex` | `example` |
| `i` | `index` |
| `source` | `sourceCode` |
| `t0` | `startTime` |
| `ticker` | `elapsedTimer` |
| `runLang` | `languageId` |
| `r` | `result` |
| `meta` | `timings` |
| `stderrText` | `errorOutput` |
| `diags` | `diagnostics` |
| `d` | `diagnostic` |
| `hasDiag` | `hasErrors` |
| `preferErrors` | `shouldShowErrors` |
| `name` | `tabName` |
| `k` | `key` |
| `b` | `tabButton` |
| `blob` | `sourceFile` |
| `onKey` | `handleRunShortcut` |
| `e` | `event` |
| `list` | `languageList` |
| `opt` | `option` |
| `base` | `languageName` |

## `pages/compare/index.js`

| Before | Now |
|---|---|
| `MAX_LANGS` | `MAX_LANGUAGES` |
| `id` | `languageId` |
| `p` | `paradigm`, `problemOption` |
| `chosen` | `chosenLanguageIds` |
| `l` | `language` |
| `picker` | `languagePicker` |
| `box` | `checkbox` |
| `next` | `nextLanguageIds` |
| `x` | `chosenId` |
| `stdin` | `stdinInput` |
| `runAllBtn` | `runAllButton` |
| `summary` | `summaryHost` |
| `grid` | `panelGrid` |
| `prog` | `program` |
| `slot` | `panelSlot` |
| `results` | `runs` |
| `real` | `realRuns` |
| `r` | `run` |
