// core / i18n: classic script; dependencies and order are declared in index.html.
const RU = {
  "LOCAL CAREER WORKSPACE": "ЛОКАЛЬНОЕ ПРОСТРАНСТВО ПОИСКА РАБОТЫ",
  "Primary navigation": "Основная навигация",
  "Vacancy sections": "Разделы вакансии",
  "Vacancies": "Вакансии", "Master Resume": "Главное резюме", "Analytics": "Аналитика", "+ Add vacancy": "+ Добавить вакансию", "LOCAL PROCESS ANALYTICS": "ЛОКАЛЬНАЯ АНАЛИТИКА ПРОЦЕССА", "Activity uses event dates; funnel uses vacancies added in the selected period.": "Активность считается по датам событий, а воронка — по вакансиям, добавленным в выбранном периоде.", "How analytics works": "Как работает аналитика", "Got it": "Понятно", "Period": "Период", "Grouping": "Группировка", "From": "От", "To": "До", "All time": "Всё время", "Current month": "Текущий месяц", "Last 3 months": "Последние 3 месяца", "Current year": "Текущий год", "Custom range": "Произвольный диапазон", "By month": "По месяцам", "By week": "По неделям", "Vacancies added": "Добавлено вакансий", "Applications sent": "Отправлено откликов", "Vacancies with interview": "Вакансий с интервью", "Interviews completed": "Проведено интервью", "Offers received": "Получено офферов", "Rejections received": "Получено отказов", "Active processes": "Активных процессов", "Successfully completed": "Успешно завершено", "Job-search funnel": "Воронка поиска работы", "Conversions": "Конверсии", "Transition": "Переход", "Base": "База", "Reached": "Достигли", "Conversion": "Конверсия", "Final outcomes": "Конечные результаты", "Activity trend": "Динамика активности", "Added / applications / interviews": "Добавлено / отклики / интервью", "Vacancies": "Вакансии", "Applications": "Отклики", "Interviews": "Интервью", "No activity in this period.": "В этом периоде активности нет.", "CareerFlow calculates analytics from recorded structured events. Mark submitted resumes, interview results, offers and final outcomes for accurate statistics.": "CareerFlow считает аналитику по зафиксированным структурированным событиям. Отмечайте отправленные резюме, результаты интервью, офферы и конечные исходы.", "Activity cards and the trend use events that happened within the selected period. The funnel and conversion table use vacancies added within that period and inspect their full history.": "Карточки активности и динамика используют события выбранного периода. Воронка и таблица конверсий учитывают вакансии, добавленные в этот период, и анализируют всю их историю.", "Several interview rounds count as several activity events, but as one vacancy in the funnel. Legacy vacancies archived during the analytics migration are intentionally excluded.": "Несколько раундов интервью считаются отдельными событиями активности, но одной вакансией в воронке. Архивные вакансии, созданные до миграции аналитики, намеренно исключены.", "Incomplete data": "Неполные данные",
  "Archived": "Архив", "Build your job-search workspace": "Создайте рабочее пространство для поиска работы",
  "Add a vacancy by pasting its text or dropping a TXT, HTML, PDF, or DOCX file.": "Добавьте вакансию: вставьте текст или перетащите файл TXT, HTML, PDF или DOCX.",
  "Add your first vacancy": "Добавить первую вакансию", "NEW RECORD": "НОВАЯ ЗАПИСЬ", "Add vacancy": "Добавить вакансию",
  "Close": "Закрыть", "Drop a file here": "Перетащите файл сюда", "or click to choose TXT, HTML, PDF, or DOCX": "или нажмите, чтобы выбрать TXT, HTML, PDF или DOCX",
  "or paste vacancy text": "или вставьте текст вакансии", "Description": "Описание", "Paste the full vacancy description…": "Вставьте полное описание вакансии…",
  "Use Codex to classify page clutter": "Использовать Codex для классификации лишних блоков", "Only when requested; vacancy text will be sent to the local Codex CLI.": "Только по запросу; текст вакансии будет передан локальному Codex CLI.",
  "Title (optional)": "Название (необязательно)", "Company (optional)": "Компания (необязательно)", "Salary (optional)": "Зарплата (необязательно)", "Source (optional)": "Источник (необязательно)",
  "Detected fields": "Определённые поля", "Posted": "Опубликовано", "Locations": "Локации",
  "Auto-detected": "Определится автоматически", "LinkedIn, referral…": "LinkedIn, рекомендация…", "Cancel": "Отмена", "Review description": "Проверить описание",
  "No archived vacancies.": "Архивных вакансий нет.", "No vacancies yet.": "Вакансий пока нет.", "Company not set": "Компания не указана", "Salary not specified": "Зарплата не указана", "No summary yet": "Описание пока отсутствует",
  "Saved": "Сохранена", "Applied": "Отклик отправлен", "Interview": "Собеседование", "Waiting": "Ожидание", "Offer": "Оффер", "Rejected": "Отказ",
  "Vacancy stage": "Этап вакансии", "Added": "Добавлена", "ATS": "ATS", "AI": "AI", "Heuristic ATS text-match score, not a probability of getting the job": "Эвристическая оценка совпадения ATS, не вероятность получения работы",
  "ATS and resume review": "ATS и аудит резюме", "EVIDENCE-BASED REVIEW": "ПРОВЕРКА ПО СВИДЕТЕЛЬСТВАМ", "Run local comparison": "Запустить локальное сравнение", "Run local comparison again": "Повторить локальное сравнение", "Vacancy Resume": "Резюме вакансии", "Resume version": "Версия резюме", "Evidence-based Codex review": "Проверка резюме через Codex", "Audit this resume": "Провести аудит резюме", "Match against vacancy": "Сопоставить с вакансией", "Manager audit checks role clarity, evidence, seniority signals, and common resume risk patterns. Vacancy match cites resume lines against this vacancy. Neither produces a hiring probability.": "Аудит проверяет ясность роли, подтверждённость результатов, сигналы уровня и типичные риски резюме. Сопоставление связывает требования вакансии со строками резюме. Ни одна проверка не оценивает вероятность найма.", "Local keyword coverage is a limited text comparison. Codex review is explicit, uses only the selected resume and confirmed vacancy text for matching, and does not change a resume automatically.": "Локальное совпадение ключевых слов — ограниченное текстовое сравнение. Проверка Codex запускается явно и использует только выбранное резюме, а для сопоставления — подтверждённый текст вакансии. Резюме автоматически не меняется.", "Manager resume audit": "Аудит резюме руководителя", "Vacancy requirement match": "Сопоставление с требованиями вакансии", "Historical result; source changed or was deleted": "Исторический результат: источник изменён или удалён", "Resume risk checks": "Проверка рисков резюме", "Priority improvements": "Приоритетные улучшения", "Resume evidence:": "Свидетельства в резюме:", "Resume content was deleted; assessment evidence was removed.": "Данные резюме удалены; свидетельства оценки очищены.", "No Codex assessments for this resume version yet.": "Для этой версии резюме пока нет оценок Codex.", "Codex returned an invalid format for the resume audit. Try running the audit again.": "Codex вернул результат аудита в неверном формате. Попробуйте запустить аудит ещё раз.", "Codex returned an invalid format for the vacancy match. Try running the match again.": "Codex вернул результат сопоставления в неверном формате. Попробуйте запустить сопоставление ещё раз.", "covered": "подтверждено", "partial": "частично", "not_evidenced": "не подтверждено", "insufficient_input": "недостаточно данных", "present": "обнаружено", "clear": "не обнаружено", "unrated": "не оценено",
  "Overview": "Обзор", "Resume": "Резюме", "Timeline": "История", "Notes": "Заметки", "Files": "Файлы", "AI / Codex": "AI / Codex",
  "Export .md": "Экспорт .md", "Edit": "Изменить", "Restore": "Восстановить", "Archive": "Архивировать", "Delete": "Удалить",
  "PERMANENT ACTION": "НЕОБРАТИМОЕ ДЕЙСТВИЕ", "Delete vacancy?": "Удалить вакансию?", "Delete vacancy": "Удалить вакансию", "Delete vacancy, keep CVs": "Удалить вакансию, сохранить CV", "Delete vacancy and CVs": "Удалить вакансию и CV",
  "This vacancy has": "У этой вакансии", "CV version(s). Choose whether to preserve them in the Master Resume library or delete them.": "версий CV. Выберите, сохранить их в библиотеке главных резюме или удалить.", "This permanently deletes the vacancy, its history, and stored files.": "Вакансия, её история и сохранённые файлы будут удалены без возможности восстановления.",
  "SALARY": "ЗАРПЛАТА", "SOURCE": "ИСТОЧНИК", "Not specified": "Не указана", "Summary": "Краткое описание", "No summary": "Описание отсутствует",
  "Confirmed vacancy description": "Подтверждённое описание вакансии", "Used for ATS and Codex context. The original import remains preserved.": "Используется для ATS и контекста Codex. Исходный импорт сохраняется.",
  "Use Codex for this review": "Использовать Codex для этой проверки", "Only when selected; vacancy text will be sent to the local Codex CLI.": "Только при выборе; текст вакансии будет передан локальному Codex CLI.", "Clean description": "Очистить описание", "Review the proposed text before confirming. Original vacancy content remains unchanged.": "Проверьте текст перед подтверждением. Исходное содержимое вакансии не изменится.",
  "Codex classification completed successfully.": "Классификация Codex успешно завершена.", "Codex classification failed; local rules were used. Review uncertain blocks before confirmation.": "Классификация Codex не удалась; использованы локальные правила. Проверьте сомнительные блоки перед подтверждением.",
  "The primary Codex model could not classify this description.": "Основная модель Codex не смогла классифицировать это описание.", "Retry once with the stronger model": "Повторить один раз с более мощной моделью",
  "Cleaning method:": "Метод очистки:", "Original imported text": "Исходный импортированный текст", "Cleaned draft (editable)": "Очищенный вариант (можно редактировать)", "Removed blocks": "Удалённые блоки", "Needs review": "Требует проверки", "Nothing removed": "Ничего не удалено", "No uncertain blocks": "Сомнительных блоков нет", "Removed": "Удалено", "Uncertain": "Сомнительно", "Back": "Назад", "Confirm": "Подтвердить", "Confirm cleaned description": "Подтвердить очищенное описание",
  "Title": "Название", "Company": "Компания", "Salary": "Зарплата", "Source": "Источник", "Save changes": "Сохранить изменения",
  "Source version deleted": "Исходная версия удалена", "Created independently": "Создано независимо", "Based on Master Resume": "На основе главного резюме", "Based on Vacancy Resume": "На основе резюме вакансии",
  "Preview": "Предпросмотр", "Create next version": "Создать следующую версию", "Create new version from this": "Создать новую версию на основе этой", "Download Markdown": "Скачать Markdown", "Download original": "Скачать оригинал", "Submitted": "Отправлено", "Mark submitted": "Отметить отправленным", "Version": "Версия", "Resume name": "Название резюме",
  "Permanently delete this resume version? Its stored text and original files will be permanently removed. ATS history and existing copied child versions will remain, and any submitted marker will be cleared. Saved AI/Codex run history and copies already returned or exported outside CareerFlow are not scrubbed automatically.": "Удалить эту версию резюме навсегда? Сохранённый текст и исходные файлы будут удалены. История ATS и уже скопированные дочерние версии останутся, а отметка об отправке будет снята. История запусков AI/Codex и уже экспортированные копии автоматически не очищаются.",
  "Resume version deleted": "Версия резюме удалена", "GLOBAL IMMUTABLE LIBRARY": "ГЛОБАЛЬНАЯ НЕИЗМЕНЯЕМАЯ БИБЛИОТЕКА", "MASTER RESUME": "ГЛАВНОЕ РЕЗЮМЕ", "Create a new version whenever your canonical resume changes.": "Создавайте новую версию при каждом изменении основного резюме.", "Resume list": "Список резюме", "Add resume": "Добавить резюме", "Create a Master Resume version": "Создать версию главного резюме", "Create a new version": "Создать новую версию", "Create a version": "Создать версию", "Version name": "Название версии", "Resume file (PDF, DOCX, TXT, MD)": "Файл резюме (PDF, DOCX, TXT, MD)", "Or edit Markdown": "Или отредактируйте Markdown", "Save Master Resume version": "Сохранить версию главного резюме", "Master Resume copied into an editable new-version draft.": "Главное резюме скопировано в редактируемый черновик новой версии.", "Master Resume version created": "Версия главного резюме создана",
  "VACANCY-SPECIFIC HISTORY": "ИСТОРИЯ ПО ВАКАНСИИ", "Resume versions for this vacancy": "Версии резюме для этой вакансии", "No vacancy-specific versions yet.": "Версий для этой вакансии пока нет.", "Create from Master Resume": "Создать из главного резюме", "Copy into draft": "Скопировать в черновик", "No Master Resume exists yet.": "Главного резюме пока нет.", "Create one in the Master Resume section.": "Создайте его в разделе «Главное резюме».", "Add a vacancy-specific version": "Добавить версию для вакансии", "Save vacancy resume version": "Сохранить версию резюме вакансии", "Vacancy resume version created": "Версия резюме вакансии создана", "Submitted version recorded": "Отправленная версия сохранена",
  "EVIDENCE-BASED LOCAL COMPARISON": "ЛОКАЛЬНОЕ СРАВНЕНИЕ НА ОСНОВЕ ФАКТОВ", "ATS analysis": "Анализ ATS", "Run analysis": "Запустить анализ", "Run again": "Запустить снова", "Loading ATS workspace…": "Загрузка рабочего пространства ATS…", "Review the cleaned vacancy description before running ATS.": "Проверьте очищенное описание вакансии перед запуском ATS.", "ATS analysis requires a resume.": "Для анализа ATS нужно резюме.", "Create a resume for this vacancy or use a Master Resume version.": "Создайте резюме для этой вакансии или используйте версию главного резюме.", "Select a resume version and run ATS analysis.": "Выберите версию резюме и запустите анализ ATS.", "Create from Master Resume": "Создать из главного резюме", "Add resume": "Добавить резюме", "Requirements and evidence": "Требования и подтверждения", "Keywords": "Ключевые слова", "Covered": "Подтверждено", "Partial": "Частично", "Missing": "Не найдено",
  "EVENT LOG": "ЖУРНАЛ СОБЫТИЙ", "Add interview": "Добавить собеседование", "Date and time": "Дата и время", "Type": "Тип", "Notes": "Заметки", "Result": "Результат", "Scheduled, passed, follow-up…": "Назначено, пройдено, дальнейшие шаги…", "Add interview": "Добавить собеседование", "Interview added": "Собеседование добавлено",
  "DATED NOTES": "ЗАМЕТКИ ПО ДАТАМ", "New note": "Новая заметка", "Interview preparation, company research, impressions…": "Подготовка к собеседованию, исследование компании, впечатления…", "Add note": "Добавить заметку", "No notes yet.": "Заметок пока нет.", "Save": "Сохранить", "Note added": "Заметка добавлена", "Note saved": "Заметка сохранена", "Delete this note?": "Удалить эту заметку?", "Note deleted": "Заметка удалена",
  "LOCAL STORAGE": "ЛОКАЛЬНОЕ ХРАНИЛИЩЕ", "Attach file": "Прикрепить файл", "Up to 100 MB. Audio is stored as-is; automatic transcription is outside the MVP.": "До 100 МБ. Аудио хранится как есть; автоматическая расшифровка не входит в MVP.", "No attachments yet.": "Вложений пока нет.", "Download": "Скачать", "Remove this attachment?": "Удалить это вложение?", "File attached": "Файл прикреплён", "File removed": "Файл удалён", "Building…": "Формирование…", "Markdown report generated": "Markdown-отчёт создан",
  "READ-ONLY CLI ASSISTANT": "CLI-АССИСТЕНТ ТОЛЬКО ДЛЯ ЧТЕНИЯ", "CareerFlow sends the generated vacancy Markdown context to": "CareerFlow отправляет сгенерированный Markdown-контекст вакансии в", "Action": "Действие", "Analyze vacancy": "Анализ вакансии", "Improve resume": "Улучшить резюме", "Review ATS analysis": "Проверить анализ ATS", "Match resume to vacancy": "Сопоставить резюме с вакансией", "Create tailored resume": "Создать резюме под вакансию", "Prepare for interview": "Подготовиться к собеседованию", "Analyze interview notes": "Проанализировать заметки собеседования", "Custom request": "Свой запрос", "Model": "Модель", "Reasoning effort": "Уровень рассуждений", "Response language": "Язык ответа", "Auto": "Авто", "Russian": "Русский", "English": "Английский", "Request": "Запрос", "Run Codex": "Запустить Codex", "Saved responses": "Сохранённые ответы", "No saved responses yet.": "Сохранённых ответов пока нет.", "Filter saved responses…": "Фильтр сохранённых ответов…", "Codex response saved below. Open it when you are ready to review.": "Ответ Codex сохранён ниже. Откройте его, когда будете готовы к просмотру.", "View response": "Открыть ответ", "Hide response": "Скрыть ответ", "Create editable resume draft": "Создать редактируемый черновик резюме", "Tailored resume copied into an editable draft. Review it before saving a new version.": "Резюме под вакансию скопировано в редактируемый черновик. Проверьте его перед сохранением новой версии.", "Codex is working…": "Codex работает…", "Codex response received": "Ответ Codex получен", "AI match score updated": "AI-оценка совпадения обновлена", "AI match score": "AI-оценка совпадения", "AI score is not available because the model did not return valid JSON.": "AI-оценка недоступна: модель не вернула корректный JSON.", "Review the response, then manually decide what to save as a new resume version or note.": "Проверьте ответ и вручную решите, что сохранить как новую версию резюме или заметку.", "Legacy model unknown": "Старая модель неизвестна", "effort unknown": "уровень неизвестен", "Open vacancy list": "Открыть список вакансий", "Close vacancy list": "Закрыть список вакансий", "Switch to dark theme": "Переключить на тёмную тему", "Switch to light theme": "Переключить на светлую тему",
  "Review description": "Проверить описание", "Preparing preview…": "Подготовка предпросмотра…", "Vacancy imported": "Вакансия импортирована", "Deletion cancelled": "Удаление отменено", "Vacancy deleted": "Вакансия удалена", "Vacancy archived": "Вакансия отправлена в архив", "Vacancy restored": "Вакансия восстановлена", "Vacancy updated": "Вакансия обновлена", "Status changed to": "Статус изменён на", "Invalid value": "Недопустимое значение", "Request failed": "Запрос не выполнен", "Error": "Ошибка"
};

RU["Show request"] = "Показать запрос";
Object.assign(RU, {
  "This explanation is in English.": "Это пояснение на английском языке.",
  "The required years are not evidenced by this resume sentence": "В этом фрагменте резюме не подтверждён требуемый стаж.",
  "Evidence found in this resume version": "В этой версии резюме найдено подтверждение.",
  "Some related evidence is present; the requirement may be under-described": "Есть близкие подтверждения, но требование может быть описано недостаточно подробно.",
  "Not evidenced in this resume version; this does not prove the experience is absent": "В этой версии резюме подтверждение не найдено; это не доказывает отсутствие опыта.",
  "Role family": "Профиль роли", "Grade support": "Подтверждение уровня",
  "Overall resume score": "Итоговая оценка резюме", "Resume risk checks": "Проверка рисков резюме",
  "Evidence and achievement review": "Проверка опыта и достижений", "10-second recruiter read": "Первое впечатление рекрутера",
  "Priority improvements": "Приоритетные улучшения", "Limitations": "Ограничения",
  "Score calculation": "Расчёт оценки", "Weighted total": "Итог с учётом весов",
  "Evidence": "Подтверждённость опыта", "RoleClarity": "Ясность роли", "AntiPersonaClean": "Риски профиля",
  "TenSecondRead": "Первое впечатление", "KeywordFit": "Совпадение ключевых слов", "Structure": "Структура",
  "claimed_title_or_years": "Заявленная должность или стаж", "supported_family_years": "Подтверждённый стаж по профилю",
  "total_it_years": "Общий стаж в IT", "direct_managerial_years": "Прямой менеджерский / delivery / product-опыт",
  "related_coordination_years": "Смежная координация и управление", "technical_ic_years": "Технический опыт без менеджерской роли",
  "chronology_basis": "Как оценивался стаж",
  "severity": "Уровень неопределённости", "line_refs": "Строки резюме",
  "grade": "Уровень", "domain": "Профиль", "first_bullet_impact": "Эффект первого достижения", "scope": "Масштаб ответственности", "tools": "Инструменты",
  "Historical ATS text match — rerun analysis": "Исторический результат ATS — запустите анализ заново",
  "ATS text-match score": "Оценка текстового совпадения ATS", "Analysis #": "Анализ №",
  "Heuristic comparison of vacancy wording with resume text. It is not a probability of getting the job or a definitive assessment of suitability.": "Локальное сравнение текста вакансии и резюме. Это не вероятность трудоустройства и не окончательная оценка соответствия.",
  "Heuristic text comparison only. Missing means not evidenced in this resume version, not that the candidate lacks the experience.": "Это только текстовое сравнение. «Не найдено» означает, что свидетельство отсутствует в этой версии резюме, а не что у кандидата нет такого опыта.",
  "The confirmed vacancy description changed after this run. This result is historical; run ATS again for a current score.": "Подтверждённое описание вакансии изменилось после анализа. Это исторический результат; повторите ATS-анализ для актуальной оценки.",
  "Historical result; source changed or was deleted": "Исторический результат: источник изменён или удалён",
  "Manager resume audit": "Аудит резюме руководителя", "Vacancy requirement match": "Сопоставление с требованиями вакансии",
  "Resume risk checks": "Проверка рисков резюме", "Evidence and achievement review": "Проверка опыта и достижений",
  "10-second recruiter read": "Первое впечатление рекрутера", "Score calculation": "Расчёт оценки",
  "CLEAR means no signal found; PARTIAL means some evidence or uncertainty; NONE means the signal is not supported. L1, L2, etc. point to numbered lines in the resume text used for this audit.": "CLEAR — сигнал не обнаружен; PARTIAL — есть частичные свидетельства или неопределённость; NONE — сигнал не подтверждён. L1, L2 и далее обозначают строки текста резюме, использованные в аудите.",
  "covered": "подтверждено", "partial": "частично", "not_evidenced": "не подтверждено", "insufficient_input": "недостаточно данных",
  "CLEAR": "Не обнаружено", "PARTIAL": "Частично", "NONE": "Не подтверждено", "PASS": "Подтверждено", "WEAK": "Слабое свидетельство", "FAIL": "Не подтверждено", "SCOPE": "Масштаб", "NOISE": "Лишняя информация"
  ,"ATS and resume review": "ATS и аудит резюме", "EVIDENCE-BASED REVIEW": "ПРОВЕРКА ПО СВИДЕТЕЛЬСТВАМ",
  "Resume version": "Версия резюме", "Run local comparison": "Запустить локальное сравнение", "Run local comparison again": "Повторить локальное сравнение",
  "Local keyword coverage is a limited text comparison. Codex review is explicit, uses only the selected resume and confirmed vacancy text for matching, and does not change a resume automatically.": "Локальный ATS сравнивает текст резюме с требованиями вакансии и показывает совпадения. Отдельный аудит через Codex запускается только по кнопке и оценивает резюме или его соответствие подтверждённой вакансии; резюме автоматически не меняется.",
  "Select a resume version and run ATS analysis.": "Выберите версию резюме и запустите локальный ATS-анализ.", "ATS is a local text comparison, not an employer decision and not a Codex analysis.": "ATS — локальное сравнение текста, а не решение работодателя и не анализ Codex.",
  "Evidence-based Codex review": "Проверка резюме через Codex", "Manager audit checks role clarity, evidence, seniority signals, and common resume risk patterns. Vacancy match cites resume lines against this vacancy. Neither produces a hiring probability.": "Аудит Codex отдельно проверяет ясность роли, свидетельства опыта, уровень и риски резюме. Сопоставление связывает требования выбранной вакансии со строками резюме. Оба действия запускаются явно и не оценивают вероятность найма.",
  "Audit this resume": "Провести аудит резюме", "Match against vacancy": "Сопоставить с вакансией",
  "Strengths": "Сильные стороны", "Gaps": "Пробелы", "Resume evidence:": "Строки резюме:",
  "Covered": "Подтверждено", "Partial": "Частично", "Missing": "Не найдено", "Requirements and evidence": "Требования и подтверждения", "Keywords": "Ключевые слова",
  "Historical result; source changed or was deleted": "Исторический результат: источник изменён или удалён",
  "master": "главное", "vacancy": "вакансии",
  "mismatch": "расхождение", "No Codex assessments for this resume version yet.": "Для этой версии резюме пока нет оценок Codex.",
  "This explanation is in English.": "Это пояснение на английском языке.", "Show original text": "Показать оригинальный текст",
  "Project administrator": "Администратор проекта", "Project proxy": "Представитель проекта", "Ritual agile PM": "Формальный Agile-менеджер",
  "Unimmersed delivery manager": "Delivery-менеджер без погружения в домен", "Manager-router": "Менеджер-передатчик задач", "General management without domain": "Общее управление без доменной экспертизы",
  "Cleaned description confirmed": "Очищенное описание подтверждено",
  "Stored Markdown copied into the new-version draft.": "Сохранённый Markdown скопирован в черновик новой версии.",
  "Master Resume copied into an editable draft. No AI generation was run.": "Главное резюме скопировано в редактируемый черновик. Генерация с помощью ИИ не выполнялась.",
  "ATS analysis completed": "Анализ ATS завершён",
  "Vacancy review saved as historical assessment": "Сопоставление с вакансией сохранено в истории",
  "Resume audit saved as historical assessment": "Аудит резюме сохранён в истории"
});

const ENGLISH_FROM_RUSSIAN = new Map(Object.entries(RU).map(([english, russian]) => [russian, english]));

function translateText(value) {
  const trimmed = value.trim();
  if (state.locale === "ru") {
    if (RU[trimmed]) return value.replace(trimmed, RU[trimmed]);
    return value
      .replace(/^Error:\s*/, `${RU.Error}: `)
      .replace(/Request failed(?: \((\d+)\))?/g, (_, status) => `${RU["Request failed"]}${status ? ` (${status})` : ""}`)
      .replace(/\bAdded\b/g, RU.Added)
      .replace(/\bATS (\d+%)/g, `${RU.ATS} $1`)
      .replace(/Company not set/g, RU["Company not set"])
      .replace(/Salary not specified/g, RU["Salary not specified"])
      .replace(/No summary yet/g, RU["No summary yet"])
      .replace(/Only when selected; vacancy text will be sent to the local Codex CLI\./g, RU["Only when selected; vacancy text will be sent to the local Codex CLI."])
      .replace(/Status changed to (.+)/g, (_, status) => `${RU["Status changed to"]} ${RU[status] || status}`)
      .replace(/Interview ·/g, `${RU.Interview} ·`)
      .replace(/Based on (Master Resume|Vacancy Resume) v(\d+)/g, (_, kind, version) => `${RU[`Based on ${kind}`]} v${version}`)
      .replace(/(Add interview) #(\d+)/g, (_, label, number) => `${RU[label]} #${number}`);
  }
  if (ENGLISH_FROM_RUSSIAN.has(trimmed)) return value.replace(trimmed, ENGLISH_FROM_RUSSIAN.get(trimmed));
  return value
    .replace(/^Ошибка:\s*/, "Error: ")
    .replace(/Запрос не выполнен(?: \((\d+)\))?/g, (_, status) => `Request failed${status ? ` (${status})` : ""}`)
    .replace(/Статус изменён на (.+)/g, (_, status) => `Status changed to ${ENGLISH_FROM_RUSSIAN.get(status) || status}`)
    .replace(/Собеседование ·/g, "Interview ·")
    .replace(/На основе (главного резюме|резюме вакансии) v(\d+)/g, (_, kind, version) => `Based on ${kind === "главного резюме" ? "Master Resume" : "Vacancy Resume"} v${version}`)
    .replace(/Добавить собеседование #(\d+)/g, (_, number) => `Add interview #${number}`);
}

const localizedText = new WeakMap();
const localizedAttributes = new WeakMap();

function applyLocale(root = document.body) {
  if (!root) return;
  const walker = document.createTreeWalker?.(root, typeof NodeFilter === "undefined" ? 4 : NodeFilter.SHOW_TEXT);
  if (walker) {
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest("textarea, pre, blockquote, .overview-text, .markdown-preview, .ai-response, .tag")) continue;
      const previous = localizedText.get(node);
      const source = previous && node.nodeValue === previous.translated ? previous.source : node.nodeValue;
      const translated = translateText(source);
      localizedText.set(node, { source, translated });
      if (node.nodeValue !== translated) node.nodeValue = translated;
    }
  }
  root.querySelectorAll?.("[placeholder], [title], [aria-label]").forEach(element => {
    for (const attribute of ["placeholder", "title", "aria-label"]) {
      if (!element.hasAttribute(attribute)) continue;
      const previous = localizedAttributes.get(element)?.[attribute];
      const current = element.getAttribute(attribute);
      const source = previous && current === previous.translated ? previous.source : current;
      const translated = translateText(source);
      const attributes = localizedAttributes.get(element) || {};
      attributes[attribute] = { source, translated };
      localizedAttributes.set(element, attributes);
      if (current !== translated) element.setAttribute(attribute, translated);
    }
  });
}
