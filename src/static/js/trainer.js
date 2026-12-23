(function() {
	// src/trainer/bank.ts
	const FORMATS = [
		{
			id: "5w",
			name: "5W Report",
			kind: "Сборка",
			about: "Получатель → отправитель → событие → место → время → детали"
		},
		{
			id: "spotrep",
			name: "SPOTREP",
			kind: "Сборка",
			about: "Формат → кому → от кого → событие → место → время → детали"
		},
		{
			id: "salute",
			name: "SALUTE",
			kind: "Сборка",
			about: "Событие, место и время, затем Size → Activity → Unit → Equipment"
		},
		{
			id: "posrep",
			name: "POSREP",
			kind: "Сборка",
			about: "Формат → кому → от кого → местоположение → время → точка отсчёта"
		},
		{
			id: "sitrep",
			name: "SITREP",
			kind: "Сборка",
			about: "Ситуация → место → время → состояние → изменения → проблемы → потребности"
		},
		{
			id: "intent",
			name: "INTENT",
			kind: "Сборка",
			about: "Действие → место → время или условие → цель → ожидаемый результат"
		},
		{
			id: "clock",
			name: "Clock System",
			kind: "Выбор",
			about: "12 часов — вперёд от наблюдателя, не север"
		},
		{
			id: "compass",
			name: "Compass / Azimuth",
			kind: "Выбор и ввод",
			about: "Азимут по часовой от севера: 000°–315°"
		},
		{
			id: "phonetic",
			name: "NATO Phonetic",
			kind: "Ввод и выбор",
			about: "Буква и официальное кодовое слово"
		},
		{
			id: "radio",
			name: "Radio",
			kind: "Выбор",
			about: "Copy, Wilco, Over, Out и приоритет канала"
		},
		{
			id: "rules",
			name: "Общие правила",
			kind: "Выбор",
			about: "Identify, Prioritize, Structure, Specify, Verify, Confirm, Update"
		}
	];
	const GRID = [
		"D7-5-2",
		"D7-2-4",
		"E6-4-1",
		"C4-2-5",
		"F5-3-8",
		"B3-5-5",
		"G4-1-8",
		"F5-3-2",
		"A2-8-6",
		"H8-3-1"
	];
	const TIME = [
		"08:15",
		"09:40",
		"11:05",
		"13:20",
		"14:32",
		"15:10",
		"16:45",
		"18:05",
		"21:18"
	];
	const FT = [
		"Alpha",
		"Bravo",
		"Charlie"
	];
	const SEQ_5W = [
		"Кому и от кого",
		"Событие",
		"Место",
		"Время",
		"Детали"
	];
	const SEQ_SPOT = [
		"Заголовок",
		"Событие",
		"Место",
		"Время",
		"Детали"
	];
	const SEQ_SALUTE = [
		"Заголовок",
		"Событие",
		"Место",
		"Время",
		"Size",
		"Activity",
		"Unit",
		"Equipment"
	];
	const SEQ_POS = [
		"Заголовок",
		"Местоположение",
		"Время",
		"Точка отсчёта"
	];
	const SEQ_SIT = [
		"Заголовок",
		"Ситуация",
		"Место",
		"Время",
		"Состояние",
		"Изменения",
		"Проблемы",
		"Потребности"
	];
	const SEQ_INTENT = [
		"Заголовок",
		"Действие",
		"Место",
		"Время или условие",
		"Цель",
		"Результат"
	];
	const SITUATIONS = [
		{
			id: "fivew-medkit",
			format: "5w",
			mode: "order",
			title: "Аптечка у HAB",
			briefing: "Ты стоишь рядом с напарником, общий контекст есть. Префикс «5W» вслух не нужен — только порядок фактов.",
			sequence: SEQ_5W,
			slots: {
				recipient: [
					"Bravo",
					"Charlie",
					"Medic"
				],
				sender: ["Alpha", "Alpha 2"],
				place: [
					"у северного входа в HAB",
					"у лестницы на второй этаж",
					"возле радиостанции"
				],
				time: TIME
			},
			parts: [
				"{recipient}, от {sender}:",
				"нашёл аптечку;",
				"{place};",
				"{time};",
				"оставил у ящика с боеприпасами."
			]
		},
		{
			id: "fivew-logi",
			format: "5w",
			mode: "order",
			title: "Logi не проезжает",
			briefing: "Говоришь FTL, который стоит рядом. Канал не радио — коротко и по порядку.",
			sequence: SEQ_5W,
			slots: {
				recipient: ["Bravo", "Charlie"],
				sender: ["Alpha"],
				place: [
					"южный выезд из деревни",
					"мост на восточной дороге",
					"улица между двумя compound"
				],
				time: TIME,
				detail: [
					"объезд слева по полю",
					"нужно сдать назад и взять восточную улицу",
					"пешком пройти можно, технике нельзя"
				]
			},
			parts: [
				"{recipient}, от {sender}:",
				"проезд для logi перекрыт;",
				"{place};",
				"{time};",
				"{detail}."
			]
		},
		{
			id: "fivew-lat",
			format: "5w",
			mode: "order",
			title: "У LAT пусто",
			briefing: "LAT рядом с тобой у ящика. Это локальная передача, не SPOTREP.",
			sequence: SEQ_5W,
			slots: {
				recipient: [
					"Bravo",
					"Charlie",
					"SL"
				],
				sender: ["Alpha", "Alpha 2"],
				time: TIME
			},
			parts: [
				"{recipient}, от {sender}:",
				"у LAT закончились ракеты;",
				"у ящика боеприпасов на HAB;",
				"{time};",
				"в ящике пусто, нужна доставка с FOB."
			]
		},
		{
			id: "spot-inf",
			format: "spotrep",
			mode: "order",
			title: "Пехота у compound",
			briefing: "На связи SL. Название формата один раз, в начале. Метки WHO и WHAT не произносятся.",
			sequence: SEQ_SPOT,
			slots: {
				sender: FT,
				grid: GRID,
				place: [
					"северная сторона compound",
					"западная стена compound",
					"зелёный двор"
				],
				time: TIME,
				count: [
					"двое",
					"трое",
					"четверо",
					"пятеро"
				],
				move: [
					"двигаются на запад",
					"занимают окна",
					"выходят из здания",
					"держат угол"
				]
			},
			parts: [
				"SPOTREP — SL, от {sender}:",
				"контакт, пехота;",
				"сетка {grid}, {place};",
				"{time};",
				"примерно {count}, {move}."
			]
		},
		{
			id: "spot-btr",
			format: "spotrep",
			mode: "order",
			title: "Подбитый БТР",
			briefing: "Техника стоит на дороге и мешает logi. Докладываешь SL сразу, пока картина не устарела.",
			sequence: SEQ_SPOT,
			slots: {
				sender: FT,
				grid: GRID,
				place: [
					"южный выезд из деревни",
					"перекрёсток у площади",
					"дорога между двумя compound"
				],
				time: TIME,
				detail: [
					"блокирует проезд, экипаж не наблюдался",
					"дым из моторного отсека, движения нет",
					"экипаж не вижу, объезд справа свободен"
				]
			},
			parts: [
				"SPOTREP — SL, от {sender}:",
				"подбитый БТР на дороге;",
				"сетка {grid}, {place};",
				"{time};",
				"{detail}."
			]
		},
		{
			id: "spot-hab",
			format: "spotrep",
			mode: "order",
			title: "Вражеский HAB",
			briefing: "Нашёл точку возрождения противника. Это наблюдение для SL, не намерение её штурмовать.",
			sequence: SEQ_SPOT,
			slots: {
				sender: FT,
				grid: GRID,
				place: [
					"внутри зелёного здания",
					"подвал двухэтажки",
					"ангар у поля"
				],
				time: TIME,
				detail: [
					"активность у входа, точное число неизвестно",
					"у входа двое, внутри не видно",
					"рядом антенна, охранение слабое"
				]
			},
			parts: [
				"SPOTREP — SL, от {sender}:",
				"вражеский HAB;",
				"сетка {grid}, {place};",
				"{time};",
				"{detail}."
			]
		},
		{
			id: "spot-mortar",
			format: "spotrep",
			mode: "order",
			title: "Миномёт по HAB",
			briefing: "Идут разрывы. Расчёт ты не видишь — так и скажи, не додумывай позицию миномёта.",
			sequence: SEQ_SPOT,
			slots: {
				sender: FT,
				grid: GRID,
				place: [
					"район HAB",
					"двор FOB",
					"западная окраина деревни"
				],
				time: TIME,
				detail: [
					"разрывы продолжаются, расчёт не вижу",
					"серия из нескольких, люди ушли в здание",
					"осколки по открытому месту, нужна смена позиции"
				]
			},
			parts: [
				"SPOTREP — SL, от {sender}:",
				"миномётный обстрел;",
				"сетка {grid}, {place};",
				"{time};",
				"{detail}."
			]
		},
		{
			id: "salute-group",
			format: "salute",
			mode: "order",
			title: "Группа у стены",
			briefing: "Сначала событие, место и время. Size, Activity, Unit и Equipment идут после них. Location и Time второй раз не повторяй.",
			sequence: SEQ_SALUTE,
			slots: {
				sender: FT,
				grid: GRID,
				place: [
					"у северного входа в compound",
					"у пролома в западной стене",
					"в тени навеса"
				],
				time: TIME,
				size: [
					"два человека",
					"три человека",
					"четыре человека"
				],
				activity: [
					"стоят у стены",
					"перебегают двор",
					"смотрят в сторону дороги"
				],
				equipment: [
					"видны рюкзаки и винтовки",
					"видны гранатомёты и рюкзаки",
					"у одного пулемёт, у остальных винтовки"
				]
			},
			parts: [
				"SALUTE — SL, от {sender}:",
				"замечена группа;",
				"сетка {grid}, {place};",
				"{time};",
				"{size};",
				"{activity};",
				"принадлежность — противник по форме;",
				"{equipment}."
			]
		},
		{
			id: "salute-vic",
			format: "salute",
			mode: "order",
			title: "БТР и десант",
			briefing: "Техника и люди считаются раздельно. Принадлежность — только если она реально видна.",
			sequence: SEQ_SALUTE,
			slots: {
				sender: FT,
				grid: GRID,
				place: [
					"на дороге у южного выезда",
					"у восточного compound",
					"на мосту"
				],
				time: TIME,
				dismount: [
					"два человека",
					"три человека",
					"четыре человека"
				],
				activity: [
					"десант спешивается",
					"десант уже на земле",
					"машина стоит, люки открыты"
				]
			},
			parts: [
				"SALUTE — SL, от {sender}:",
				"замечена техника с десантом;",
				"сетка {grid}, {place};",
				"{time};",
				"один БТР и {dismount};",
				"{activity};",
				"принадлежность — противник;",
				"башня смотрит на дорогу, у пехоты винтовки."
			]
		},
		{
			id: "salute-mg",
			format: "salute",
			mode: "order",
			title: "Пулемёт на крыше",
			briefing: "Огневая точка. Не называй подразделение, если видишь только форму и оружие.",
			sequence: SEQ_SALUTE,
			slots: {
				sender: FT,
				grid: GRID,
				place: [
					"крыша двухэтажки",
					"колокольня у площади",
					"насыпь над дорогой"
				],
				time: TIME,
				size: ["два человека", "три человека"],
				activity: ["ведут огонь вдоль дороги", "переносят огонь по двору"],
				equipment: ["пулемёт на упоре и короба", "пулемёт и второй номер с коробом"]
			},
			parts: [
				"SALUTE — SL, от {sender}:",
				"огневая точка;",
				"сетка {grid}, {place};",
				"{time};",
				"{size};",
				"{activity};",
				"принадлежность — противник;",
				"{equipment}."
			]
		},
		{
			id: "pos-hab",
			format: "posrep",
			mode: "order",
			title: "У входа в HAB",
			briefing: "SL спрашивает, где ты. Относительная фраза без точки отсчёта не годится — rally уже назван.",
			sequence: SEQ_POS,
			slots: {
				sender: [
					"Alpha",
					"Alpha 2",
					"Bravo"
				],
				location: [
					"у северного входа HAB",
					"на крыше у северного входа HAB",
					"в 20 м севернее HAB"
				],
				time: TIME,
				grid: GRID,
				distance: [
					"40",
					"50",
					"80",
					"100"
				]
			},
			parts: [
				"POSREP — SL, от {sender}:",
				"{location};",
				"{time};",
				"сетка {grid}, примерно {distance} м к северу от rally point."
			]
		},
		{
			id: "pos-fob",
			format: "posrep",
			mode: "order",
			title: "На FOB",
			briefing: "Короткий доклад о своей позиции. Время — на момент, когда ты ещё там.",
			sequence: SEQ_POS,
			slots: {
				sender: FT,
				location: [
					"на FOB",
					"у радиостанции FOB",
					"на стене FOB, восточный сектор"
				],
				time: TIME,
				grid: GRID
			},
			parts: [
				"POSREP — SL, от {sender}:",
				"{location};",
				"{time};",
				"сетка {grid}, позиция соответствует маршруту отделения."
			]
		},
		{
			id: "pos-bridge",
			format: "posrep",
			mode: "order",
			title: "У моста",
			briefing: "Союзник просит положение относительно тебя. Назови точку отсчёта и что оценка приблизительная.",
			sequence: SEQ_POS,
			slots: {
				recipient: ["Charlie", "Bravo"],
				location: [
					"у моста",
					"на северном берегу у моста",
					"под эстакадой моста"
				],
				time: TIME,
				grid: GRID,
				distance: [
					"50",
					"80",
					"100",
					"150"
				],
				side: [
					"востоку",
					"западу",
					"северу",
					"югу"
				]
			},
			parts: [
				"POSREP — {recipient}, от Alpha:",
				"{location};",
				"{time};",
				"сетка {grid}; ты примерно в {distance} м к {side} от меня; точность приблизительная."
			]
		},
		{
			id: "sit-missing",
			format: "sitrep",
			mode: "order",
			title: "Один не на HAB",
			briefing: "SL просит сводку отделения. Отдели, что уже так, что изменилось, в чём проблема и что нужно.",
			sequence: SEQ_SIT,
			slots: {
				sender: FT,
				grid: GRID,
				time: TIME,
				changes: ["один боец отстал на подходе", "двое ещё не вышли на HAB"],
				problem: ["прибытие не подтверждено", "на радио не отвечают"]
			},
			parts: [
				"SITREP — SL, от {sender}:",
				"сводка по отделению {sender};",
				"HAB, сетка {grid};",
				"{time};",
				"основная группа на месте;",
				"{changes};",
				"{problem};",
				"требуется уточнить их статус."
			]
		},
		{
			id: "sit-ammo",
			format: "sitrep",
			mode: "order",
			title: "FOB без боеприпасов",
			briefing: "Оборона держится, но нехватка конкретная. Не смешивай «что кончилось» и «что привезти».",
			sequence: SEQ_SIT,
			slots: {
				sender: FT,
				grid: GRID,
				time: TIME
			},
			variants: [
				{ parts: [
					"SITREP — SL, от {sender}:",
					"сводка по FOB;",
					"сетка {grid};",
					"{time};",
					"оборона удерживается;",
					"логистика доставлена;",
					"нет патронов 7.62;",
					"нужна доставка патронов."
				] },
				{ parts: [
					"SITREP — SL, от {sender}:",
					"сводка по FOB;",
					"сетка {grid};",
					"{time};",
					"оборона удерживается;",
					"логистика ещё в пути;",
					"нет ракет для LAT;",
					"нужен logi с ракетами."
				] },
				{ parts: [
					"SITREP — SL, от {sender}:",
					"сводка по FOB;",
					"сетка {grid};",
					"{time};",
					"периметр держим;",
					"медик докладывает о расходе;",
					"заканчиваются бинты;",
					"нужен медицинский ящик."
				] }
			]
		},
		{
			id: "sit-attack",
			format: "sitrep",
			mode: "order",
			title: "Атака на compound",
			briefing: "Сводка с атаки. Состояние, изменение, проблема и просьба — разные части, не один ком.",
			sequence: SEQ_SIT,
			slots: {
				sender: FT,
				grid: GRID,
				time: TIME
			},
			variants: [{ parts: [
				"SITREP — SL, от {sender}:",
				"сводка по атаке на compound;",
				"сетка {grid};",
				"{time};",
				"западная сторона зачищена;",
				"движение внутрь двора;",
				"сопротивление у северного входа;",
				"нужна поддержка огнём."
			] }, { parts: [
				"SITREP — SL, от {sender}:",
				"сводка по атаке на compound;",
				"сетка {grid};",
				"{time};",
				"южный вход удержан;",
				"продвижение остановлено у стены;",
				"огонь с крыши;",
				"нужен дым на двор."
			] }]
		},
		{
			id: "sit-route",
			format: "sitrep",
			mode: "order",
			title: "Маршрут к точке",
			briefing: "Промежуточная остановка на маршруте к obj. Скажи, чего не хватает и где это закрыть.",
			sequence: SEQ_SIT,
			slots: {
				sender: FT,
				grid: GRID,
				time: TIME
			},
			variants: [{ parts: [
				"SITREP — Отделению, от {sender}:",
				"сводка по маршруту к obj;",
				"промежуточная точка, сетка {grid};",
				"{time};",
				"все на месте;",
				"у одного бойца закончилась вода;",
				"запаса воды нет;",
				"пополнить на следующей остановке у FOB."
			] }, { parts: [
				"SITREP — Отделению, от {sender}:",
				"сводка по маршруту к obj;",
				"промежуточная точка, сетка {grid};",
				"{time};",
				"все на месте;",
				"у двоих мало бинтов;",
				"медицины на ещё один контакт не хватит;",
				"пополнить на следующей остановке у FOB."
			] }]
		},
		{
			id: "intent-flank",
			format: "intent",
			mode: "order",
			title: "Проверить фланг",
			briefing: "Предупреждаешь SL, что собираешься сделать. Намерение само по себе не является разрешением.",
			sequence: SEQ_INTENT,
			slots: {
				sender: FT,
				flank: [
					"северный",
					"западный",
					"восточный"
				],
				grid: GRID,
				when: [
					"после прибытия отделения",
					"через две минуты",
					"сейчас"
				]
			},
			parts: [
				"INTENT — SL, от {sender}:",
				"проверить {flank} фланг compound;",
				"сетка {grid};",
				"{when};",
				"цель — убедиться, что подход чист;",
				"ожидаемый результат — подтверждение отсутствия контакта."
			]
		},
		{
			id: "intent-fob",
			format: "intent",
			mode: "order",
			title: "Выдвижение на FOB",
			briefing: "Меняешь позицию после перезарядки. SL должен понимать, когда ты уйдёшь и чем это кончится.",
			sequence: SEQ_INTENT,
			slots: {
				sender: FT,
				grid: GRID,
				when: ["после перезарядки на HAB", "сразу после пополнения боеприпасов"]
			},
			parts: [
				"INTENT — SL, от {sender}:",
				"выдвинуться на FOB;",
				"сетка {grid};",
				"{when};",
				"цель — усилить оборону;",
				"ожидаемый результат — отделение на позиции у FOB."
			]
		},
		{
			id: "intent-bridge",
			format: "intent",
			mode: "order",
			title: "Разведка моста",
			briefing: "Уходишь от группы ненадолго. Без времени возвращения это просто «я ухожу».",
			sequence: SEQ_INTENT,
			slots: {
				recipient: ["Charlie", "Bravo"],
				grid: GRID,
				when: ["сейчас, возвращение примерно через десять минут", "сейчас, возвращение примерно через пять минут"]
			},
			parts: [
				"INTENT — {recipient}, от Alpha:",
				"выйти на разведку к мосту;",
				"сетка {grid};",
				"{when};",
				"цель — проверить проезд техники;",
				"ожидаемый результат — доклад о состоянии моста."
			]
		},
		{
			id: "intent-hab",
			format: "intent",
			mode: "order",
			title: "Удар по вражескому HAB",
			briefing: "План атаки. Условие старта здесь — команда SL, не «когда будет удобно».",
			sequence: SEQ_INTENT,
			slots: {
				sender: FT,
				grid: GRID,
				when: ["по команде SL", "после дыма на двор"]
			},
			parts: [
				"INTENT — SL, от {sender}:",
				"атаковать HAB противника;",
				"сетка {grid};",
				"{when};",
				"цель — уничтожить точку возрождения;",
				"ожидаемый результат — HAB нейтрализован, сектор под контролем."
			]
		},
		{
			id: "clock-relative",
			format: "clock",
			mode: "choice",
			title: "По ходу движения",
			briefing: "Все смотрят в одну сторону, вперёд по движению. 12 часов — это вперёд, не север.",
			setSlot: "scene",
			slots: { scene: [
				"front-right",
				"front-left",
				"right",
				"rear"
			] },
			sets: {
				"front-right": {
					prompt: "БТР справа и немного впереди по ходу. Какой час назвать?",
					correct: "2 o'clock",
					wrongs: [
						"10 o'clock",
						"4 o'clock",
						"3 o'clock"
					],
					note: "Справа и чуть вперёд — 2 часа. Строго справа было бы 3."
				},
				"front-left": {
					prompt: "Контакт слева и немного впереди. Какой час назвать?",
					correct: "10 o'clock",
					wrongs: [
						"2 o'clock",
						"8 o'clock",
						"9 o'clock"
					],
					note: "Слева и чуть вперёд — 10 часов. Строго слева было бы 9."
				},
				right: {
					prompt: "Пулемёт строго справа, на одной линии с отделением. Какой час?",
					correct: "3 o'clock",
					wrongs: [
						"9 o'clock",
						"2 o'clock",
						"12 o'clock"
					],
					note: "Строго справа — 3 часа."
				},
				rear: {
					prompt: "Медик прямо позади группы и просит прикрыть тыл. Какой час?",
					correct: "6 o'clock",
					wrongs: [
						"12 o'clock",
						"5 o'clock",
						"9 o'clock"
					],
					note: "Прямо позади — 6 часов."
				}
			}
		},
		{
			id: "clock-north",
			format: "clock",
			mode: "choice",
			title: "12 часов — не север",
			briefing: "Часовая система привязана ко взгляду наблюдателя. Север на компасе её не заменяет.",
			setSlot: "scene",
			slots: { scene: [
				"east-north",
				"north-east",
				"south-west",
				"west-south"
			] },
			sets: {
				"east-north": {
					prompt: "Отделение смотрит на восток. Противник строго на севере. Какой час?",
					correct: "9 o'clock",
					wrongs: [
						"12 o'clock",
						"3 o'clock",
						"6 o'clock"
					],
					note: "Взгляд на восток: север слева. Это 9 часов, не 12."
				},
				"north-east": {
					prompt: "Отделение смотрит на север. БТР строго на востоке. Какой час?",
					correct: "3 o'clock",
					wrongs: [
						"12 o'clock",
						"9 o'clock",
						"6 o'clock"
					],
					note: "Взгляд на север: восток справа. Это 3 часа."
				},
				"south-west": {
					prompt: "Отделение смотрит на юг. Дым строго на западе. Какой час?",
					correct: "3 o'clock",
					wrongs: [
						"9 o'clock",
						"12 o'clock",
						"6 o'clock"
					],
					note: "Взгляд на юг: запад справа. Это 3 часа."
				},
				"west-south": {
					prompt: "Отделение смотрит на запад. Контакт строго на юге. Какой час?",
					correct: "9 o'clock",
					wrongs: [
						"3 o'clock",
						"12 o'clock",
						"6 o'clock"
					],
					note: "Взгляд на запад: юг слева. Это 9 часов."
				}
			}
		},
		{
			id: "compass-choice",
			format: "compass",
			mode: "choice",
			title: "Азимут на точку",
			briefing: "Называешь направление на rally или цель от принятого севера, по часовой стрелке.",
			prompt: "Точка лежит на {dir}. Какой азимут передать?",
			tableSlot: "dir",
			note: "Север 000°, восток 090°, юг 180°, запад 270°. Промежуточные — через 45°.",
			slots: { dir: [
				"север",
				"северо-восток",
				"восток",
				"юго-восток",
				"юг",
				"юго-запад",
				"запад",
				"северо-запад"
			] },
			table: {
				север: "000°",
				"северо-восток": "045°",
				восток: "090°",
				"юго-восток": "135°",
				юг: "180°",
				"юго-запад": "225°",
				запад: "270°",
				"северо-запад": "315°"
			}
		},
		{
			id: "compass-type",
			format: "compass",
			mode: "type",
			title: "Число вместо стороны света",
			briefing: "В докладе нужен азимут числом. Напиши три цифры, как в руководстве. Лишние слова не добавляй.",
			prompt: "Направление: {dir}. Напиши азимут числом.",
			answerSlot: "dir",
			note: "Засчитывается и 090, и 90. В эфире лучше три цифры: 090.",
			slots: { dir: [
				"север",
				"северо-восток",
				"восток",
				"юго-восток",
				"юг",
				"юго-запад",
				"запад",
				"северо-запад"
			] },
			answerTable: {
				север: "000",
				"северо-восток": "045",
				восток: "090",
				"юго-восток": "135",
				юг: "180",
				"юго-запад": "225",
				запад: "270",
				"северо-запад": "315"
			},
			extras: { север: ["360"] }
		},
		{
			id: "phonetic-type",
			format: "phonetic",
			mode: "type",
			title: "Кодовое слово",
			briefing: "Плохой канал. Букву позывного или сетки передают кодовым словом, не «как слышится».",
			prompt: "Буква {letter}. Напиши официальное кодовое слово.",
			answerSlot: "letter",
			note: "Alfa — не Alpha. Juliett — с двумя t. X-ray пишется через дефис.",
			slots: { letter: [
				"J",
				"A",
				"W",
				"Q",
				"Y",
				"X",
				"Z"
			] },
			answerTable: {
				J: "Juliett",
				A: "Alfa",
				W: "Whiskey",
				Q: "Quebec",
				Y: "Yankee",
				X: "X-ray",
				Z: "Zulu"
			}
		},
		{
			id: "phonetic-choice",
			format: "phonetic",
			mode: "choice",
			title: "Официальное написание",
			briefing: "В алфавите есть ловушки написания. Бытовой английский здесь не считается.",
			setSlot: "item",
			slots: { item: [
				"alfa",
				"juliett",
				"xray",
				"quebec"
			] },
			sets: {
				alfa: {
					prompt: "Как официально пишется кодовое слово для буквы A?",
					correct: "Alfa",
					wrongs: [
						"Alpha",
						"Adam",
						"Amsterdam"
					],
					note: "В фонетическом алфавите — Alfa, с f."
				},
				juliett: {
					prompt: "Как официально пишется кодовое слово для буквы J?",
					correct: "Juliett",
					wrongs: [
						"Juliet",
						"Juliette",
						"Julius"
					],
					note: "Juliett пишется с двумя t."
				},
				xray: {
					prompt: "Как официально пишется кодовое слово для буквы X?",
					correct: "X-ray",
					wrongs: [
						"Xray",
						"X ray",
						"X-Ray-Ray"
					],
					note: "Официально: X-ray."
				},
				quebec: {
					prompt: "Как официально пишется кодовое слово для буквы Q?",
					correct: "Quebec",
					wrongs: [
						"Quebek",
						"Kebec",
						"Quabec"
					],
					note: "Quebec — через u и c."
				}
			}
		},
		{
			id: "radio-words",
			format: "radio",
			mode: "choice",
			title: "Слова на канале",
			briefing: "Один говорит — остальные ждут. Слово в конце передачи меняет, ждут ли тебя.",
			setSlot: "case",
			slots: { case: [
				"wilco",
				"copy",
				"over",
				"out",
				"again"
			] },
			sets: {
				wilco: {
					prompt: "Приказ понял и будешь выполнять. Какое одно слово это закрывает?",
					correct: "Wilco",
					wrongs: [
						"Copy",
						"Affirmative",
						"Over"
					],
					note: "Wilco = понял и выполню. Copy — только «принял», без обещания сделать."
				},
				copy: {
					prompt: "Сообщение принял, выполнять пока нечего. Что ответить?",
					correct: "Copy",
					wrongs: [
						"Wilco",
						"Out",
						"Say Again"
					],
					note: "Copy подтверждает приём. Wilco добавляет, что ты это сделаешь."
				},
				over: {
					prompt: "Фразу закончил и ждёшь ответ. Чем закрыть передачу?",
					correct: "Over",
					wrongs: [
						"Out",
						"Wilco",
						"Radio Check"
					],
					note: "Over — передача закончена, ответ ожидается. Out — ответа не ждут."
				},
				out: {
					prompt: "Связку закончил, ответ не нужен, канал можно отпускать. Какое слово?",
					correct: "Out",
					wrongs: [
						"Over",
						"Copy",
						"Stand by"
					],
					note: "Out закрывает обмен. Over оставляет канал за ожиданием ответа."
				},
				again: {
					prompt: "Сообщение развалилось в шуме. Как попросить повтор, не путая с командой огня?",
					correct: "Say Again",
					wrongs: [
						"Repeat",
						"Copy",
						"Stand by"
					],
					note: "Say Again — повтори передачу. Слово Repeat в части процедур значит открыть огонь снова."
				}
			}
		},
		{
			id: "radio-priority",
			format: "radio",
			mode: "choice",
			title: "Кто занимает канал",
			briefing: "Приоритет произносят в начале, если он не обычный. ROUTINE вслух не маркируют.",
			setSlot: "case",
			slots: { case: [
				"routine",
				"priority",
				"emergency",
				"stack"
			] },
			sets: {
				routine: {
					prompt: "Обычный SPOTREP, жизни прямо сейчас ничего не угрожает. Нужно ли говорить ROUTINE?",
					correct: "Нет. ROUTINE не произносится — хватает самого протокола.",
					wrongs: [
						"Да, слово ROUTINE ставят перед позывным",
						"Да, вместо названия SPOTREP",
						"Да, после Over"
					],
					note: "ROUTINE — уровень по умолчанию. Его не называют."
				},
				priority: {
					prompt: "Наблюдение важное, но канал занят обычным докладом. Как передать PRIORITY?",
					correct: "Дождаться конца текущей передачи, затем сказать PRIORITY до протокола.",
					wrongs: [
						"Перебить сразу, как EMERGENCY",
						"Сказать PRIORITY в самом конце",
						"Никак не помечать и надеяться, что поймут"
					],
					note: "PRIORITY не рвёт чужой ROUTINE. Его ставят в начале своей передачи."
				},
				emergency: {
					prompt: "Боец тяжело ранен, а канал занят посторонним разговором. Что делать?",
					correct: "Сказать EMERGENCY — это прерывает передачу любого уровня.",
					wrongs: [
						"Ждать, пока канал сам освободится",
						"Сказать PRIORITY и не перебивать",
						"Повторять Copy, пока не ответят"
					],
					note: "EMERGENCY забирает канал немедленно. Все остальные замолкают."
				},
				stack: {
					prompt: "Нужно передать и контакт, и что кончилась вода. Что уходит в эфир первым?",
					correct: "Контакт. Более важное не стоит в очереди за бытовым.",
					wrongs: [
						"Вода, потому что она короче",
						"Оба сообщения одной длинной передачей без паузы",
						"Сначала Radio Check, потом всё остальное"
					],
					note: "Если сообщений несколько, первым идёт то, что меняет действия команды."
				}
			}
		},
		{
			id: "rules-principles",
			format: "rules",
			mode: "choice",
			title: "Семь принципов",
			briefing: "Правила общие для всех форматов. Объём текста сам по себе качество не добавляет.",
			prompt: "Принцип {rule}. Что он требует?",
			tableSlot: "rule",
			note: "Рабочая передача — релевантная, точная, последовательная и вовремя.",
			slots: { rule: [
				"Identify",
				"Prioritize",
				"Structure",
				"Specify",
				"Verify",
				"Confirm",
				"Update"
			] },
			table: {
				Identify: "Обозначить, кто источник информации",
				Prioritize: "Сначала передать самое важное",
				Structure: "Взять формат, который соответствует цели сообщения",
				Specify: "Дать конкретные данные, без пустых слов",
				Verify: "Опираться на достоверные сведения и помечать догадки",
				Confirm: "Подтвердить получение важного сообщения",
				Update: "Обновить сведения, когда ситуация изменилась"
			}
		}
	];
	// src/trainer/engine.ts
	const PROGRESS_KEY = "tk-trainer-progress-v1";
	const SESSION_KEY = "tk-trainer-session";
	function emptyProgress() {
		return {
			formats: {},
			bestStreak: 0,
			answered: 0,
			correct: 0
		};
	}
	function pick(arr, rng) {
		return arr[Math.floor(rng() * arr.length)];
	}
	function shuffle(arr, rng) {
		const a = arr.slice();
		for (let i = a.length - 1; i > 0; i--) {
			const j = Math.floor(rng() * (i + 1));
			const tmp = a[i];
			a[i] = a[j];
			a[j] = tmp;
		}
		return a;
	}
	function fillSlots(slots, rng) {
		const out = {};
		if (!slots) return out;
		for (const [key, values] of Object.entries(slots)) out[key] = pick(values, rng);
		return out;
	}
	function interp(template, slots) {
		return template.replace(/\{(\w+)\}/g, (_, key) => slots[key] ?? `{${key}}`);
	}
	function realize(situation, rng) {
		if (!situation.variants?.length) return { base: situation };
		return {
			base: situation,
			variant: pick(situation.variants, rng)
		};
	}
	function derange(parts, rng) {
		if (parts.length < 2) return parts.slice();
		let next = shuffle(parts, rng);
		let guard = 0;
		while (next.every((part, index) => part === parts[index]) && guard < 8) {
			next = shuffle(parts, rng);
			guard += 1;
		}
		if (next.every((part, index) => part === parts[index])) {
			const first = next[0];
			next[0] = next[1];
			next[1] = first;
		}
		return next;
	}
	function canon(value) {
		return value.trim().toLowerCase().replace(/ё/g, "е").replace(/[°º]/g, "").replace(/[\s\-_.]+/g, "");
	}
	function sameAnswer(input, expected) {
		const left = canon(input);
		const right = canon(expected);
		if (!left || !right) return false;
		if (left === right) return true;
		if (/^\d+$/.test(left) && /^\d+$/.test(right)) return Number(left) === Number(right);
		return false;
	}
	function buildTask(situation, rng = Math.random) {
		const { variant } = realize(situation, rng);
		const slots = fillSlots(situation.slots, rng);
		const title = situation.title;
		const briefing = variant?.briefing ?? situation.briefing;
		const note = variant?.note ?? situation.note ?? "";
		const shell = {
			uid: `${situation.id}-${Math.floor(rng() * 1e9).toString(36)}`,
			situationId: situation.id,
			format: situation.format,
			mode: situation.mode,
			title,
			briefing,
			sequence: situation.sequence ?? [],
			parts: [],
			shuffled: [],
			choices: [],
			answerIndex: -1,
			accept: [],
			prompt: "",
			exemplar: "",
			note
		};
		if (situation.mode === "order") {
			const raw = variant?.parts ?? situation.parts;
			if (!raw?.length) throw new Error(`Нет частей: ${situation.id}`);
			const parts = raw.map((part) => interp(part, slots));
			if (parts.some((part) => part.includes("{"))) throw new Error(`Пустой слот: ${situation.id}`);
			if (new Set(parts).size !== parts.length) throw new Error(`Повтор части: ${situation.id}`);
			if ((situation.sequence?.length ?? 0) !== parts.length) throw new Error(`Длина порядка: ${situation.id}`);
			return {
				...shell,
				parts,
				shuffled: derange(parts, rng),
				prompt: "Расставь части сверху вниз — в порядке протокола.",
				exemplar: parts.join(" ")
			};
		}
		if (situation.mode === "choice" && situation.sets && situation.setSlot) {
			const key = slots[situation.setSlot];
			const set = key ? situation.sets[key] : void 0;
			if (!set) throw new Error(`Нет набора ${key ?? "?"} в ${situation.id}`);
			const correct = interp(set.correct, slots);
			const wrongs = [...new Set(set.wrongs.map((item) => interp(item, slots)).filter((item) => item !== correct))];
			if (wrongs.length < 3) throw new Error(`Мало ложных вариантов: ${situation.id}`);
			const choices = shuffle([correct, ...wrongs.slice(0, 3)], rng);
			return {
				...shell,
				prompt: interp(set.prompt, slots),
				choices,
				answerIndex: choices.indexOf(correct),
				exemplar: set.exemplar ? interp(set.exemplar, slots) : correct,
				note: set.note ?? note
			};
		}
		if (situation.mode === "choice" && situation.table && situation.tableSlot) {
			const key = slots[situation.tableSlot];
			if (!key || !situation.table[key]) throw new Error(`Нет ключа таблицы: ${situation.id}`);
			const correct = situation.table[key];
			const wrongs = shuffle([...new Set(Object.values(situation.table).filter((item) => item !== correct))], rng).slice(0, 3);
			if (wrongs.length < 3) throw new Error(`Мало ответов таблицы: ${situation.id}`);
			const choices = shuffle([correct, ...wrongs], rng);
			const prompt = interp(situation.prompt ?? "", slots);
			return {
				...shell,
				prompt,
				choices,
				answerIndex: choices.indexOf(correct),
				exemplar: `${key} — ${correct}`
			};
		}
		if (situation.mode === "type" && situation.answerTable && situation.answerSlot) {
			const key = slots[situation.answerSlot];
			const answer = key ? situation.answerTable[key] : void 0;
			if (!answer) throw new Error(`Нет ответа: ${situation.id}`);
			const extras = situation.extras?.[key] ?? [];
			return {
				...shell,
				prompt: interp(situation.prompt ?? "", slots),
				accept: [answer, ...extras],
				exemplar: answer
			};
		}
		throw new Error(`Не собралось задание: ${situation.id}`);
	}
	function evaluate(task, answer) {
		if (answer.mode === "skip") return { ok: false };
		if (answer.mode === "order") {
			if (answer.placed.length !== task.parts.length) return {
				ok: false,
				incomplete: true
			};
			return { ok: answer.placed.every((part, index) => part === task.parts[index]) };
		}
		if (answer.mode === "choice") return { ok: answer.index === task.answerIndex };
		if (!answer.text.trim()) return {
			ok: false,
			incomplete: true
		};
		return { ok: task.accept.some((expected) => sameAnswer(answer.text, expected)) };
	}
	function buildSeries(rng = Math.random) {
		return shuffle(SITUATIONS, rng).map((situation) => buildTask(situation, rng));
	}
	function buildDrill(format, count = 8, rng = Math.random) {
		const pool = SITUATIONS.filter((situation) => situation.format === format);
		if (!pool.length) throw new Error(`Пустой формат: ${format}`);
		const tasks = [];
		let guard = 0;
		while (tasks.length < count && guard < 80) {
			const task = buildTask(pick(pool, rng), rng);
			const prev = tasks[tasks.length - 1];
			guard += 1;
			if (prev && prev.exemplar === task.exemplar && guard < 60) continue;
			tasks.push(task);
		}
		return tasks;
	}
	function masteredIds(progress) {
		return FORMATS.filter((format) => progress.formats[format.id]?.mastered).map((format) => format.id);
	}
	function makeSeries(progress, rng = Math.random) {
		return {
			kind: "series",
			format: null,
			label: "Серия · 30 ситуаций",
			tasks: buildSeries(rng),
			index: 0,
			correct: 0,
			streak: 0,
			runBest: 0,
			status: "live",
			masteredAtStart: masteredIds(progress)
		};
	}
	function makeDrill(format, progress, rng = Math.random) {
		const meta = FORMATS.find((item) => item.id === format);
		return {
			kind: "drill",
			format,
			label: meta ? `${meta.name} · тренировка` : "Тренировка",
			tasks: buildDrill(format, 8, rng),
			index: 0,
			correct: 0,
			streak: 0,
			runBest: 0,
			status: "live",
			masteredAtStart: masteredIds(progress)
		};
	}
	function applyResult(progress, task, ok, streak) {
		const prev = progress.formats[task.format] ?? {
			attempts: 0,
			correct: 0,
			mastered: false
		};
		const attempts = prev.attempts + 1;
		const correct = prev.correct + (ok ? 1 : 0);
		const mastered = prev.mastered || correct >= 5 && correct / attempts >= .8;
		return {
			formats: {
				...progress.formats,
				[task.format]: {
					attempts,
					correct,
					mastered
				}
			},
			bestStreak: Math.max(progress.bestStreak, streak),
			answered: progress.answered + 1,
			correct: progress.correct + (ok ? 1 : 0)
		};
	}
	function loadProgress() {
		try {
			const raw = localStorage.getItem(PROGRESS_KEY);
			if (!raw) return emptyProgress();
			const value = JSON.parse(raw);
			if (!value || typeof value !== "object" || !value.formats || typeof value.formats !== "object") return emptyProgress();
			return {
				formats: value.formats,
				bestStreak: Number(value.bestStreak) || 0,
				answered: Number(value.answered) || 0,
				correct: Number(value.correct) || 0
			};
		} catch {
			return emptyProgress();
		}
	}
	function saveProgress(progress) {
		localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
	}
	function loadSession() {
		try {
			const raw = localStorage.getItem(SESSION_KEY);
			if (!raw) return null;
			const value = JSON.parse(raw);
			if (!value?.session?.tasks?.length) return null;
			return value;
		} catch {
			return null;
		}
	}
	function saveSession(checkpoint) {
		if (!checkpoint) {
			localStorage.removeItem(SESSION_KEY);
			return;
		}
		localStorage.setItem(SESSION_KEY, JSON.stringify(checkpoint));
	}
	// src/trainer/vanilla-ui.ts
	function esc(value) {
		return value.replace(/[&<>"']/g, (char) => {
			const code = char.charCodeAt(0);
			if (code === 38) return String.fromCharCode(38) + "amp;";
			if (code === 60) return String.fromCharCode(38) + "lt;";
			if (code === 62) return String.fromCharCode(38) + "gt;";
			if (code === 34) return String.fromCharCode(38) + "quot;";
			return String.fromCharCode(38) + "#39;";
		});
	}
	function percent(part, total) {
		if (!total) return 0;
		return Math.round(part / total * 100);
	}
	function freshDraft(task) {
		return {
			placed: [],
			pool: task.shuffled.slice(),
			text: ""
		};
	}
	function mount(root) {
		const state = {
			view: "home",
			progress: emptyProgress(),
			checkpoint: null,
			saved: null,
			draft: {
				placed: [],
				pool: [],
				text: ""
			},
			given: "",
			banner: "",
			confirmReset: false,
			locked: false
		};
		state.progress = loadProgress();
		state.saved = loadSession();

		function task() {
			return state.checkpoint?.session.tasks[state.checkpoint.session.index];
		}
		function openSession(session) {
			const checkpoint = {
				session,
				locked: false,
				ok: null
			};
			state.locked = false;
			state.checkpoint = checkpoint;
			state.saved = checkpoint;
			state.draft = freshDraft(session.tasks[0]);
			state.given = "";
			state.banner = "";
			state.view = "play";
			saveSession(checkpoint);
			render();
		}
		function commit(ok, givenText) {
			if (state.locked || !state.checkpoint) return;
			const current = task();
			if (!current) return;
			state.locked = true;
			const streak = ok ? state.checkpoint.session.streak + 1 : 0;
			const session = {
				...state.checkpoint.session,
				streak,
				runBest: Math.max(state.checkpoint.session.runBest, streak),
				correct: state.checkpoint.session.correct + (ok ? 1 : 0)
			};
			state.progress = applyResult(state.progress, current, ok, streak);
			state.checkpoint = {
				session,
				locked: true,
				ok
			};
			state.saved = state.checkpoint;
			state.given = givenText;
			state.banner = "";
			saveProgress(state.progress);
			saveSession(state.checkpoint);
			render();
		}
		function goNext() {
			if (!state.checkpoint?.locked) return;
			const session = state.checkpoint.session;
			const index = session.index + 1;
			if (index >= session.tasks.length) {
				const done = {
					session: {
						...session,
						index,
						status: "done"
					},
					locked: false,
					ok: null
				};
				saveSession(done);
				state.checkpoint = done;
				state.saved = null;
				state.view = "summary";
				state.locked = false;
				render();
				return;
			}
			const next = {
				session: {
					...session,
					index
				},
				locked: false,
				ok: null
			};
			state.locked = false;
			state.checkpoint = next;
			state.saved = next;
			state.draft = freshDraft(session.tasks[index]);
			state.given = "";
			state.banner = "";
			saveSession(next);
			render();
		}
		function render() {
			const mastered = FORMATS.filter(
				(format) => state.progress.formats[format.id]?.mastered
			).length;

			const accuracy = percent(
				state.progress.correct,
				state.progress.answered
			);

			root.innerHTML = `
				<div class="site-layout" id="trainer">
					${body(mastered, accuracy)}
				</div>
			`;

			const input = root.querySelector("#answer");

			if (input) {
				input.focus();
				input.setSelectionRange(
					input.value.length,
					input.value.length
				);
			}
		}
		function body(mastered, accuracy) {
			if (state.view === "home") return home(mastered, accuracy);
			if (state.view === "summary" && state.checkpoint) return summary(state.checkpoint.session);
			if (state.view === "play" && state.checkpoint) return play(state.checkpoint);
			return home(mastered, accuracy);
		}
		function home(mastered, accuracy) {
			const live = state.saved?.session.status === "live" ? state.saved : null;
			const cards = FORMATS.map((format) => {
				const stat = state.progress.formats[format.id];
				const ratio = stat ? percent(stat.correct, stat.attempts) : 0;
				const width = Math.min(100, (stat?.correct ?? 0) / 5 * 100);
				return `<button class="format-card" type="button" data-act="drill" data-format="${format.id}">
        <span class="format-top"><span class="name">${esc(format.name)}</span>${stat?.mastered ? `<span class="badge">Освоено</span>` : `<span class="kind">${esc(format.kind)}</span>`}</span>
        <span class="about">${esc(format.about)}</span>
        <span class="mini-track" aria-hidden="true"><span class="mini-fill" style="width:${width}%"></span></span>
        <span class="card-foot"><span>${stat ? `${stat.correct} верных · ${ratio}%` : "ещё не начато"}</span><span>8 заданий</span></span>
      </button>`;
			}).join("");
			return `<section class="hero">
      <p class="kicker">Universal communication & navigation system</p>
      <h1 class="hero-title">Тренажёр коммуникации</h1>
      <p class="lead">Тридцать заготовленных ситуаций из Squad. Позывные, сетки, время и детали каждый раз подставляются заново — собирать нужно порядок из руководства UCNS, без меток WHO и WHAT.</p>
      <p class="version">VERSION 2.0</p>
      <div class="stat-row">
        <div class="stat"><b>${mastered}/11</b><span>форматов освоено</span></div>
        <div class="stat"><b>${state.progress.answered ? `${accuracy}%` : "—"}</b><span>${state.progress.answered} ответов · серия ${state.progress.bestStreak}</span></div>
      </div>
      <div class="actions">
        ${live ? `<button class="btn btn-primary" type="button" data-act="resume">Продолжить · ${live.session.index + 1}/${live.session.tasks.length}</button>` : ""}
        <button class="${live ? "btn" : "btn btn-primary"}" type="button" data-act="series">${live ? "Новая серия из 30" : "Начать серию из 30"}</button>
      </div>
    </section>
    <ul class="legend">
      <li><strong>Сборка.</strong> Части перемешаны. Расставь их в порядке протокола. Клавиши 1–8.</li>
      <li><strong>Выбор.</strong> Четыре варианта, клавиши 1–4. Ошибка сразу показывает эталон.</li>
      <li><strong>Ввод.</strong> Кодовое слово или азимут нужно написать самому.</li>
    </ul>
    <p class="block-label">Форматы</p>
    <div class="format-grid">${cards}</div>
    <div class="btn-row"><button class="btn" type="button" data-act="reset">${state.confirmReset ? "Точно сбросить прогресс" : "Сбросить прогресс"}</button></div>
    <p class="about">Формат считается освоенным после 5 верных ответов при точности от 80%. Прогресс остаётся в этом браузере.</p>`;
		}
		function play(checkpoint) {
			const session = checkpoint.session;
			const current = session.tasks[session.index];
			if (!current) return "";
			const meta = FORMATS.find((format) => format.id === current.format);
			const width = session.index / session.tasks.length * 100;
			const locked = checkpoint.locked;
			let work = "";
			if (current.mode === "order") {
				const placed = state.draft.placed.length ? state.draft.placed.map((part, index) => `<button class="placed" type="button" data-act="untake" data-i="${index}" ${locked ? "disabled" : ""}><span class="chip-key">${index + 1}</span><span>${esc(part)}</span></button>`).join("") : `<div class="empty">Сюда встанут части сообщения.</div>`;
				const pool = state.draft.pool.map((part, index) => `<button class="chip" type="button" data-act="take" data-i="${index}" ${locked ? "disabled" : ""}><span class="chip-key">${index + 1}</span><span>${esc(part)}</span></button>`).join("");
				work = `<ol class="seq">${current.sequence.map((label) => `<li>${esc(label)}</li>`).join("")}</ol>
        <p class="block-label">Сборка</p><div class="build">${placed}</div>
        ${state.draft.pool.length ? `<p class="block-label">Части</p><div class="pool">${pool}</div>` : ""}`;
			} else if (current.mode === "choice") work = `<div class="choices">${current.choices.map((choice, index) => {
				const picked = state.given === choice && locked;
				const right = locked && index === current.answerIndex;
				return `<button class="${[
					"choice",
					right ? "on" : "",
					picked && !right ? "bad" : ""
				].filter(Boolean).join(" ")}" type="button" data-act="choose" data-i="${index}" ${locked ? "disabled" : ""}><span class="chip-key">${index + 1}</span><span>${esc(choice)}</span></button>`;
			}).join("")}</div>`;
			else work = `<div class="field"><label for="answer">Ответ</label><input id="answer" ${locked ? "disabled" : ""} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="${current.format === "compass" ? "numeric" : "text"}" value="${esc(state.draft.text)}"></div>`;
			const feedback = locked ? `<div class="feedback ${checkpoint.ok ? "ok" : "bad"}" data-testid="feedback">
          <p class="feedback-title">${checkpoint.ok ? "Верно" : "Неверно"}</p>
          ${!checkpoint.ok && state.given ? `<span class="block-label">Ваш вариант</span><pre class="message">${esc(state.given)}</pre>` : ""}
          <span class="block-label">${checkpoint.ok ? "Сообщение" : "Эталон"}</span>
          <pre class="message" data-testid="exemplar">${esc(current.exemplar)}</pre>
          ${current.note ? `<p class="note">${esc(current.note)}</p>` : ""}
        </div>` : "";
			const keys = locked ? "Enter — дальше" : current.mode === "choice" ? "Клавиши 1–4 — ответ" : current.mode === "order" ? "1–8 — взять часть · Backspace — убрать · Enter — проверить" : "Enter — проверить";
			return `<section class="session-head">
      <div class="track" aria-hidden="true"><div class="track-fill" style="width:${width}%"></div></div>
      <div class="session-meta">
        <span class="meta-chip">Задание ${session.index + 1} / ${session.tasks.length}</span>
        <span class="meta-chip">${esc(session.label)}</span>
        <span class="meta-chip">Серия ${session.streak}</span>
        <span class="meta-chip">${session.correct} верно</span>
      </div>
      <p class="kicker">${esc(meta?.name ?? "")} · ${esc(meta?.kind ?? "")}</p>
      <h1 class="session-title">${esc(current.title)}</h1>
      <p class="about">${esc(meta?.about ?? "")}</p>
      <p class="brief">${esc(current.briefing)}</p>
      <p class="prompt">${esc(current.prompt)}</p>
      ${work}
      ${state.banner ? `<p class="banner" role="alert">${esc(state.banner)}</p>` : ""}
      ${feedback}
      <div class="btn-row">
        ${locked ? `<button class="btn btn-primary" type="button" data-act="next">Дальше</button>` : `${current.mode !== "choice" ? `<button class="btn btn-primary" type="button" data-act="submit">Проверить</button>` : ""}
             <button class="btn" type="button" data-act="skip">Не знаю — показать эталон</button>`}
      </div>
      <p class="keys">${keys}</p>
    </section>`;
		}
		function summary(session) {
			const total = session.tasks.length;
			const fresh = FORMATS.filter((format) => state.progress.formats[format.id]?.mastered && !session.masteredAtStart.includes(format.id));
			return `<section class="hero">
      <p class="kicker">${esc(session.label)}</p>
      <h1 class="section-title">Результат</h1>
      <p class="score">${session.correct}/${total}</p>
      <p class="lead">Точность этой серии ${percent(session.correct, total)}%. Лучшая цепочка без ошибки — ${session.runBest}.</p>
      ${fresh.length ? `<p class="block-label">Только что освоено</p><ul class="master-list">${fresh.map((format) => `<li>${esc(format.name)}</li>`).join("")}</ul>` : `<p class="about">Новых освоенных форматов в этот заход нет. Пять верных при 80% — и отметка встанет сама.</p>`}
      <div class="actions">
        <button class="btn btn-primary" type="button" data-act="again">${session.kind === "drill" ? "Ещё раз этот формат" : "Ещё одна серия"}</button>
        <button class="btn" type="button" data-act="home">К списку форматов</button>
      </div>
    </section>`;
		}
		root.addEventListener("click", (event) => {
			const node = event.target?.closest("[data-act]");
			if (!node) return;
			const act = node.dataset.act;

			if (act === "home") {
				event.preventDefault();
				state.view = "home";
				state.confirmReset = false;
				render();
				return;
			}
			if (act === "series") {
				openSession(makeSeries(state.progress));
				return;
			}
			if (act === "resume" && state.saved?.session.status === "live") {
				state.checkpoint = state.saved;
				state.locked = state.saved.locked;
				const current = task();
				state.draft = current ? freshDraft(current) : {
					placed: [],
					pool: [],
					text: ""
				};
				state.given = "";
				state.banner = "";
				state.view = "play";
				render();
				return;
			}
			if (act === "drill") {
				openSession(makeDrill(node.dataset.format, state.progress));
				return;
			}
			if (act === "reset") {
				if (!state.confirmReset) {
					state.confirmReset = true;
					render();
					return;
				}
				state.progress = emptyProgress();
				state.saved = null;
				state.confirmReset = false;
				saveProgress(state.progress);
				saveSession(null);
				render();
				return;
			}
			if (act === "take") {
				if (state.locked) return;
				const index = Number(node.dataset.i);
				const part = state.draft.pool[index];
				if (!part) return;
				state.draft = {
					...state.draft,
					placed: [...state.draft.placed, part],
					pool: state.draft.pool.filter((_, i) => i !== index)
				};
				state.banner = "";
				render();
				return;
			}
			if (act === "untake") {
				if (state.locked) return;
				const index = Number(node.dataset.i);
				const part = state.draft.placed[index];
				if (!part) return;
				state.draft = {
					...state.draft,
					placed: state.draft.placed.filter((_, i) => i !== index),
					pool: [...state.draft.pool, part]
				};
				render();
				return;
			}
			if (act === "choose") {
				const current = task();
				if (!current) return;
				const index = Number(node.dataset.i);
				commit(evaluate(current, {
					mode: "choice",
					index
				}).ok, current.choices[index] ?? "");
				return;
			}
			if (act === "submit") {
				const current = task();
				if (!current) return;
				if (current.mode === "order") {
					const verdict = evaluate(current, {
						mode: "order",
						placed: state.draft.placed
					});
					if (verdict.incomplete) {
						state.banner = "Сначала разложи все части.";
						render();
						return;
					}
					commit(verdict.ok, state.draft.placed.join(" "));
				} else if (current.mode === "type") {
					const verdict = evaluate(current, {
						mode: "type",
						text: state.draft.text
					});
					if (verdict.incomplete) {
						state.banner = "Введи ответ.";
						render();
						return;
					}
					commit(verdict.ok, state.draft.text.trim());
				}
				return;
			}
			if (act === "skip") {
				commit(false, "");
				return;
			}
			if (act === "next") {
				goNext();
				return;
			}
			if (act === "again" && state.checkpoint) {
				const session = state.checkpoint.session;
				if (session.kind === "drill" && session.format) openSession(makeDrill(session.format, state.progress));
				else openSession(makeSeries(state.progress));
			}
		});
		root.addEventListener("input", (event) => {
			const input = event.target;
			if (input instanceof HTMLInputElement && input.id === "answer") state.draft.text = input.value;
		});
		window.addEventListener("keydown", (event) => {
			if (event.metaKey || event.ctrlKey || event.altKey) return;
			if (state.view !== "play" || !state.checkpoint) return;
			const current = task();
			if (!current) return;
			const target = event.target;
			const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
			const onControl = Boolean(target?.closest("button, a"));
			if (state.checkpoint.locked || state.locked) {
				if (event.key === "Enter") {
					event.preventDefault();
					goNext();
				}
				return;
			}
			if (typing) {
				if (event.key === "Enter" && current.mode === "type") {
					event.preventDefault();
					const verdict = evaluate(current, {
						mode: "type",
						text: state.draft.text
					});
					if (verdict.incomplete) {
						state.banner = "Введи ответ.";
						render();
						return;
					}
					commit(verdict.ok, state.draft.text.trim());
				}
				return;
			}
			if (onControl && (event.key === "Enter" || event.key === " ")) return;
			if (current.mode === "choice" && /^[1-4]$/.test(event.key)) {
				event.preventDefault();
				const index = Number(event.key) - 1;
				commit(evaluate(current, {
					mode: "choice",
					index
				}).ok, current.choices[index] ?? "");
			} else if (current.mode === "order" && /^[1-8]$/.test(event.key)) {
				const index = Number(event.key) - 1;
				const part = state.draft.pool[index];
				if (!part) return;
				event.preventDefault();
				state.draft = {
					...state.draft,
					placed: [...state.draft.placed, part],
					pool: state.draft.pool.filter((_, i) => i !== index)
				};
				state.banner = "";
				render();
			} else if (current.mode === "order" && event.key === "Backspace") {
				event.preventDefault();
				const last = state.draft.placed[state.draft.placed.length - 1];
				if (!last) return;
				state.draft = {
					...state.draft,
					placed: state.draft.placed.slice(0, -1),
					pool: [...state.draft.pool, last]
				};
				render();
			} else if (event.key === "Enter" && current.mode === "order") {
				event.preventDefault();
				const verdict = evaluate(current, {
					mode: "order",
					placed: state.draft.placed
				});
				if (verdict.incomplete) {
					state.banner = "Сначала разложи все части.";
					render();
					return;
				}
				commit(verdict.ok, state.draft.placed.join(" "));
			}
		});
		render();
	}
	// src/trainer/standalone-entry.ts
	const root = document.getElementById("app");
	if (root) mount(root);
})();