import { DifficultyLevel, Verb, VerbCategory } from '../types';

export const CATEGORY_LABELS: Record<VerbCategory, string> = {
  grammar_modal: 'Грамматический каркас и модальные глаголы',
  universal: 'Универсальные глаголы',
  action_communication: 'Действие, движение и общение',
  mind_daily: 'Мышление, восприятие и повседневная жизнь',
};

export const LEVEL_ORDER: DifficultyLevel[] = [
  'Beginner',
  'Elementary',
  'Pre-Intermediate',
  'Intermediate',
];

export const VERBS: Verb[] = [
  {
    "id": "be",
    "infinitive": "be",
    "translation": "быть",
    "acceptedTranslations": [
      "быть",
      "являться",
      "находиться"
    ],
    "ipa": "/biː/",
    "v1": "be",
    "v2": "was/were",
    "v3": "been",
    "v3s": "is",
    "type": "irregular",
    "category": "grammar_modal",
    "level": "Beginner",
    "speechText": "be. I am ready for the lesson.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I am ready for the class.",
        "ru": "Я готов к занятию."
      },
      "pastSimple": {
        "en": "They were at the library yesterday.",
        "ru": "Они были в библиотеке вчера."
      },
      "futureSimple": {
        "en": "She will be at home tomorrow.",
        "ru": "Она будет дома завтра."
      }
    },
    "questionExample": {
      "en": "Are you ready for the class?",
      "ru": "Ты готов к занятию?"
    },
    "negativeExample": {
      "en": "I am not ready for the class.",
      "ru": "Я не готов к занятию."
    },
    "examples": [
      {
        "en": "I am ready for the class.",
        "ru": "Я готов к занятию.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Are you ready for the class?",
        "questionRu": "Ты готов к занятию?",
        "negative": "I am not ready for the class.",
        "negativeRu": "Я не готов к занятию.",
        "grammarNote": "Глагол be спрягается как am/is/are и не требует do/does в вопросах и отрицаниях."
      },
      {
        "en": "They were at the library yesterday.",
        "ru": "Они были в библиотеке вчера.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Were they at the library yesterday?",
        "questionRu": "Они были в библиотеке вчера?",
        "negative": "They were not at the library yesterday.",
        "negativeRu": "Они не были в библиотеке вчера.",
        "grammarNote": "В Past Simple используется was (I/he/she/it) и were (you/we/they)."
      },
      {
        "en": "She will be at home tomorrow.",
        "ru": "Она будет дома завтра.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will she be at home tomorrow?",
        "questionRu": "Она будет дома завтра?",
        "negative": "She will not be at home tomorrow.",
        "negativeRu": "Она не будет дома завтра.",
        "grammarNote": "В Future Simple после will всегда ставится начальная форма be."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, где ты был вчера вечером.",
      "promptEn": "Where were you yesterday evening?",
      "promptRu": "Где ты был вчера вечером?",
      "expectedKeywords": [
        "was",
        "at"
      ],
      "sampleAnswerEn": "I was at home yesterday evening.",
      "sampleAnswerRu": "Я был дома вчера вечером."
    }
  },
  {
    "id": "have",
    "infinitive": "have",
    "translation": "иметь",
    "acceptedTranslations": [
      "иметь",
      "обладать",
      "у меня есть"
    ],
    "ipa": "/hæv/",
    "v1": "have",
    "v2": "had",
    "v3": "had",
    "v3s": "has",
    "type": "irregular",
    "category": "grammar_modal",
    "level": "Beginner",
    "speechText": "have. I have a clear plan for today.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I have a new notebook.",
        "ru": "У меня есть новая тетрадь."
      },
      "pastSimple": {
        "en": "He had a busy day yesterday.",
        "ru": "У него вчера был насыщенный день."
      },
      "futureSimple": {
        "en": "We will have more time next week.",
        "ru": "На следующей неделе у нас будет больше времени."
      }
    },
    "questionExample": {
      "en": "Do you have a new notebook?",
      "ru": "У тебя есть новая тетрадь?"
    },
    "negativeExample": {
      "en": "I do not have a new notebook.",
      "ru": "У меня нет новой тетради."
    },
    "examples": [
      {
        "en": "I have a new notebook.",
        "ru": "У меня есть новая тетрадь.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you have a new notebook?",
        "questionRu": "У тебя есть новая тетрадь?",
        "negative": "I do not have a new notebook.",
        "negativeRu": "У меня нет новой тетради.",
        "grammarNote": "В Present Simple с he/she/it используется has; вопросы и отрицания строятся через do/does."
      },
      {
        "en": "He had a busy day yesterday.",
        "ru": "У него вчера был насыщенный день.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he have a busy day yesterday?",
        "questionRu": "У него вчера был насыщенный день?",
        "negative": "He did not have a busy day yesterday.",
        "negativeRu": "У него вчера не было насыщенного дня.",
        "grammarNote": "Неправильный глагол: have — had — had. После did возвращается V1 (have)."
      },
      {
        "en": "We will have more time next week.",
        "ru": "На следующей неделе у нас будет больше времени.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will we have more time next week?",
        "questionRu": "Будет ли у нас больше времени на следующей неделе?",
        "negative": "We will not have more time next week.",
        "negativeRu": "На следующей неделе у нас не будет больше времени.",
        "grammarNote": "В Future Simple: will + have для всех лиц."
      }
    ],
    "dialogue": {
      "contextRu": "Коллега спрашивает, есть ли у тебя свободное время сегодня.",
      "promptEn": "Do you have any free time today?",
      "promptRu": "У тебя есть свободное время сегодня?",
      "expectedKeywords": [
        "have",
        "time"
      ],
      "sampleAnswerEn": "Yes, I have some free time in the evening.",
      "sampleAnswerRu": "Да, у меня есть немного свободного времени вечером."
    }
  },
  {
    "id": "do",
    "infinitive": "do",
    "translation": "делать",
    "acceptedTranslations": [
      "делать",
      "выполнять",
      "заниматься"
    ],
    "ipa": "/duː/",
    "v1": "do",
    "v2": "did",
    "v3": "done",
    "v3s": "does",
    "type": "irregular",
    "category": "grammar_modal",
    "level": "Beginner",
    "speechText": "do. I do my exercises every morning.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I do my homework every evening.",
        "ru": "Я делаю домашнюю работу каждый вечер."
      },
      "pastSimple": {
        "en": "She did all the tasks on time.",
        "ru": "Она выполнила все задания вовремя."
      },
      "futureSimple": {
        "en": "We will do this exercise tomorrow.",
        "ru": "Мы выполним это упражнение завтра."
      }
    },
    "questionExample": {
      "en": "Do you do your homework every evening?",
      "ru": "Ты делаешь домашнюю работу каждый вечер?"
    },
    "negativeExample": {
      "en": "I do not do my homework every evening.",
      "ru": "Я не делаю домашнюю работу каждый вечер."
    },
    "examples": [
      {
        "en": "I do my homework every evening.",
        "ru": "Я делаю домашнюю работу каждый вечер.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you do your homework every evening?",
        "questionRu": "Ты делаешь домашнюю работу каждый вечер?",
        "negative": "I do not do my homework every evening.",
        "negativeRu": "Я не делаю домашнюю работу каждый вечер.",
        "grammarNote": "Первый do — вспомогательный глагол, второй do — смысловой («делать»)."
      },
      {
        "en": "She did all the tasks on time.",
        "ru": "Она выполнила все задания вовремя.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she do all the tasks on time?",
        "questionRu": "Она выполнила все задания вовремя?",
        "negative": "She did not do all the tasks on time.",
        "negativeRu": "Она не выполнила все задания вовремя.",
        "grammarNote": "Формы: do — did — done. После did смысловой глагол стоит в V1 (do)."
      },
      {
        "en": "We will do this exercise tomorrow.",
        "ru": "Мы выполним это упражнение завтра.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will we do this exercise tomorrow?",
        "questionRu": "Мы выполним это упражнение завтра?",
        "negative": "We will not do this exercise tomorrow.",
        "negativeRu": "Мы не будем выполнять это упражнение завтра.",
        "grammarNote": "В Future Simple используется will + do."
      }
    ],
    "dialogue": {
      "contextRu": "Знакомый интересуется, чем ты обычно занимаешься на выходных.",
      "promptEn": "What do you usually do on weekends?",
      "promptRu": "Что ты обычно делаешь на выходных?",
      "expectedKeywords": [
        "do"
      ],
      "sampleAnswerEn": "I usually do sports and study on weekends.",
      "sampleAnswerRu": "Обычно на выходных я занимаюсь спортом и учусь."
    }
  },
  {
    "id": "can",
    "infinitive": "can",
    "translation": "мочь, уметь",
    "acceptedTranslations": [
      "мочь",
      "уметь",
      "способный"
    ],
    "ipa": "/kæn/",
    "v1": "can",
    "v2": "could",
    "v3": null,
    "v3s": "can",
    "type": "modal",
    "category": "grammar_modal",
    "level": "Beginner",
    "speechText": "can. I can speak English clearly.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I can read English texts.",
        "ru": "Я умею читать английские тексты."
      },
      "pastSimple": {
        "en": "She could swim when she was six.",
        "ru": "Она умела плавать, когда ей было шесть лет."
      },
      "futureSimple": null
    },
    "questionExample": {
      "en": "Can you read English texts?",
      "ru": "Ты умеешь читать английские тексты?"
    },
    "negativeExample": {
      "en": "I cannot read English texts.",
      "ru": "Я не умею читать английские тексты."
    },
    "examples": [
      {
        "en": "I can read English texts.",
        "ru": "Я умею читать английские тексты.",
        "tense": "Modal",
        "level": "Beginner",
        "question": "Can you read English texts?",
        "questionRu": "Ты умеешь читать английские тексты?",
        "negative": "I cannot read English texts.",
        "negativeRu": "Я не умею читать английские тексты.",
        "grammarNote": "Модальный глагол can не меняет форму в 3-м лице (she can), не требует do/does и ставится перед V1 без to."
      },
      {
        "en": "She could swim when she was six.",
        "ru": "Она умела плавать, когда ей было шесть лет.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Could she swim when she was six?",
        "questionRu": "Умела ли она плавать, когда ей было шесть лет?",
        "negative": "She could not swim when she was six.",
        "negativeRu": "Она не умела плавать, когда ей было шесть лет.",
        "grammarNote": "Для способности в прошлом используется could; обычной формы V3 у can нет."
      },
      {
        "en": "You can practice speaking every day.",
        "ru": "Ты можешь практиковать речь каждый день.",
        "tense": "Modal",
        "level": "Elementary",
        "question": "Can we practice speaking every day?",
        "questionRu": "Можем ли мы практиковать речь каждый день?",
        "negative": "You cannot skip daily practice.",
        "negativeRu": "Нельзя пропускать ежедневную практику.",
        "grammarNote": "Будущее значение «смогу» выражается через will be able to (не will can)."
      }
    ],
    "dialogue": {
      "contextRu": "Тебя спрашивают, умеешь ли ты говорить по-английски.",
      "promptEn": "Can you explain this rule in English?",
      "promptRu": "Ты можешь объяснить это правило по-английски?",
      "expectedKeywords": [
        "can"
      ],
      "sampleAnswerEn": "Yes, I can explain the basic rule.",
      "sampleAnswerRu": "Да, я могу объяснить основное правило."
    },
    "formsNote": "Модальный глагол: в прошедшем времени используется could; обычной формы V3 нет (для будущего и перфекта применяется конструкция be able to)."
  },
  {
    "id": "will",
    "infinitive": "will",
    "translation": "вспомогательный модальный глагол будущего времени",
    "acceptedTranslations": [
      "буду",
      "будет",
      "вспомогательный глагол будущего времени",
      "воля"
    ],
    "ipa": "/wɪl/",
    "v1": "will",
    "v2": null,
    "v3": null,
    "v3s": "will",
    "type": "modal",
    "category": "grammar_modal",
    "level": "Beginner",
    "speechText": "will. I will practice English tomorrow.",
    "tenseExamples": {
      "presentSimple": {
        "en": "This plan will work well for beginners.",
        "ru": "Этот план хорошо сработает для начинающих."
      },
      "pastSimple": {
        "en": "He said he would help us later.",
        "ru": "Он сказал, что поможет нам позже."
      },
      "futureSimple": {
        "en": "I will call you tomorrow evening.",
        "ru": "Я позвоню тебе завтра вечером."
      }
    },
    "questionExample": {
      "en": "Will this plan work well for beginners?",
      "ru": "Сработает ли этот план хорошо для начинающих?"
    },
    "negativeExample": {
      "en": "This plan will not work without practice.",
      "ru": "Этот план не сработает без практики."
    },
    "examples": [
      {
        "en": "This plan will work well for beginners.",
        "ru": "Этот план хорошо сработает для начинающих.",
        "tense": "Future Simple",
        "level": "Beginner",
        "question": "Will this plan work well for beginners?",
        "questionRu": "Сработает ли этот план хорошо для начинающих?",
        "negative": "This plan will not work without practice.",
        "negativeRu": "Этот план не сработает без практики.",
        "grammarNote": "Will — вспомогательный модальный глагол для Future Simple, решений в момент речи и прогнозов."
      },
      {
        "en": "He said he would help us later.",
        "ru": "Он сказал, что поможет нам позже.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Would he help us if we asked?",
        "questionRu": "Помог бы он нам, если бы мы попросили?",
        "negative": "He said he would not be late.",
        "negativeRu": "Он сказал, что не опоздает.",
        "grammarNote": "Обычных форм V2/V3 у will нет; would служит формой прошедшего значения в согласовании времён и вежливых конструкциях."
      },
      {
        "en": "I will call you tomorrow evening.",
        "ru": "Я позвоню тебе завтра вечером.",
        "tense": "Future Simple",
        "level": "Beginner",
        "question": "Will you call me tomorrow evening?",
        "questionRu": "Ты позвонишь мне завтра вечером?",
        "negative": "I will not call you late at night.",
        "negativeRu": "Я не буду звонить тебе поздно ночью.",
        "grammarNote": "В Future Simple после will всегда идёт начальная форма смыслового глагола без to."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает о твоих планах на завтра.",
      "promptEn": "What will you do tomorrow morning?",
      "promptRu": "Что ты будешь делать завтра утром?",
      "expectedKeywords": [
        "will"
      ],
      "sampleAnswerEn": "I will study English and go to college.",
      "sampleAnswerRu": "Я буду учить английский и пойду в колледж."
    },
    "formsNote": "Вспомогательный модальный глагол будущего времени: обычных форм V2/V3 не имеет; would используется как форма прошедшего значения в соответствующих конструкциях."
  },
  {
    "id": "must",
    "infinitive": "must",
    "translation": "должен, обязан",
    "acceptedTranslations": [
      "должен",
      "обязан",
      "необходимо"
    ],
    "ipa": "/mʌst/",
    "v1": "must",
    "v2": null,
    "v3": null,
    "v3s": "must",
    "type": "modal",
    "category": "grammar_modal",
    "level": "Elementary",
    "speechText": "must. You must check your work carefully.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I must finish this report today.",
        "ru": "Я должен закончить этот отчёт сегодня."
      },
      "pastSimple": {
        "en": "I had to wake up early yesterday.",
        "ru": "Мне пришлось встать рано вчера."
      },
      "futureSimple": null
    },
    "questionExample": {
      "en": "Must I finish this report today?",
      "ru": "Должен ли я закончить этот отчёт сегодня?"
    },
    "negativeExample": {
      "en": "You must not ignore safety rules.",
      "ru": "Ты не должен нарушать правила безопасности."
    },
    "examples": [
      {
        "en": "I must finish this report today.",
        "ru": "Я должен закончить этот отчёт сегодня.",
        "tense": "Modal",
        "level": "Elementary",
        "question": "Must I finish this report today?",
        "questionRu": "Должен ли я закончить этот отчёт сегодня?",
        "negative": "You must not ignore safety rules.",
        "negativeRu": "Ты не должен нарушать правила безопасности.",
        "grammarNote": "Модальный глагол must выражает строгую обязанность; must not означает запрет."
      },
      {
        "en": "I had to wake up early yesterday.",
        "ru": "Мне пришлось встать рано вчера.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did you have to wake up early yesterday?",
        "questionRu": "Тебе пришлось встать рано вчера?",
        "negative": "I did not have to wake up early yesterday.",
        "negativeRu": "Мне не пришлось вставать рано вчера.",
        "grammarNote": "У must нет обычных форм V2/V3: прошедшая необходимость выражается конструкцией had to."
      },
      {
        "en": "We must check every detail before submission.",
        "ru": "Мы должны проверить каждую деталь перед сдачей.",
        "tense": "Modal",
        "level": "Elementary",
        "question": "Must we check every detail right now?",
        "questionRu": "Должны ли мы проверить каждую деталь прямо сейчас?",
        "negative": "We must not rush during the test.",
        "negativeRu": "Мы не должны торопиться во время теста.",
        "grammarNote": "После must всегда ставится инфинитив без частицы to (must check)."
      }
    ],
    "dialogue": {
      "contextRu": "Наставник спрашивает о главном правиле в лаборатории.",
      "promptEn": "What must every student remember in the lab?",
      "promptRu": "Что должен помнить каждый студент в лаборатории?",
      "expectedKeywords": [
        "must"
      ],
      "sampleAnswerEn": "Every student must keep the workspace clean.",
      "sampleAnswerRu": "Каждый студент должен держать рабочее место в чистоте."
    },
    "formsNote": "Модальный глагол: не имеет обычных форм V2/V3; прошедшая необходимость обычно выражается через had to, а будущая — через will have to."
  },
  {
    "id": "should",
    "infinitive": "should",
    "translation": "следует, стоило бы",
    "acceptedTranslations": [
      "следует",
      "стоило бы",
      "должен (совет)"
    ],
    "ipa": "/ʃʊd/",
    "v1": "should",
    "v2": null,
    "v3": null,
    "v3s": "should",
    "type": "modal",
    "category": "grammar_modal",
    "level": "Elementary",
    "speechText": "should. You should review difficult verbs daily.",
    "tenseExamples": {
      "presentSimple": {
        "en": "You should review new words every day.",
        "ru": "Тебе следует повторять новые слова каждый день."
      },
      "pastSimple": {
        "en": "He should have started earlier yesterday.",
        "ru": "Ему стоило начать раньше вчера."
      },
      "futureSimple": null
    },
    "questionExample": {
      "en": "Should I review new words every day?",
      "ru": "Следует ли мне повторять новые слова каждый день?"
    },
    "negativeExample": {
      "en": "You should not skip your warm-up.",
      "ru": "Тебе не следует пропускать разминку."
    },
    "examples": [
      {
        "en": "You should review new words every day.",
        "ru": "Тебе следует повторять новые слова каждый день.",
        "tense": "Modal",
        "level": "Elementary",
        "question": "Should I review new words every day?",
        "questionRu": "Следует ли мне повторять новые слова каждый день?",
        "negative": "You should not skip your warm-up.",
        "negativeRu": "Тебе не следует пропускать разминку.",
        "grammarNote": "Модальная форма should используется для советов и рекомендаций; не изменяется по лицам."
      },
      {
        "en": "He should have started earlier yesterday.",
        "ru": "Ему стоило начать раньше вчера.",
        "tense": "Past Simple",
        "level": "Intermediate",
        "question": "Should he have started earlier yesterday?",
        "questionRu": "Стоило ли ему начать раньше вчера?",
        "negative": "He should not have waited until midnight.",
        "negativeRu": "Ему не стоило ждать до полуночи.",
        "grammarNote": "Обычных V2/V3 у should нет; для сожаления о прошлом используется конструкция should have + V3."
      },
      {
        "en": "We should sleep eight hours every night.",
        "ru": "Нам следует спать восемь часов каждую ночь.",
        "tense": "Modal",
        "level": "Elementary",
        "question": "Should we take a short break now?",
        "questionRu": "Стоит ли нам сделать короткий перерыв сейчас?",
        "negative": "We should not forget our main goal.",
        "negativeRu": "Нам не стоит забывать нашу главную цель.",
        "grammarNote": "В вопросах и отрицаниях should работает самостоятельно, без do/does."
      }
    ],
    "dialogue": {
      "contextRu": "Новичок просит у тебя совет по изучению английского.",
      "promptEn": "What should I do to speak better?",
      "promptRu": "Что мне следует делать, чтобы говорить лучше?",
      "expectedKeywords": [
        "should"
      ],
      "sampleAnswerEn": "You should listen and repeat sentences aloud every day.",
      "sampleAnswerRu": "Тебе следует каждый день слушать и повторять предложения вслух."
    },
    "formsNote": "Модальная форма: не имеет обычных форм V2/V3, используется для советов (should + V1) и сожалений о прошлом (should have + V3)."
  },
  {
    "id": "get",
    "infinitive": "get",
    "translation": "получать, становиться",
    "acceptedTranslations": [
      "получать",
      "становиться",
      "получить",
      "доставать"
    ],
    "ipa": "/ɡet/",
    "v1": "get",
    "v2": "got",
    "v3": "got",
    "v3s": "gets",
    "type": "irregular",
    "category": "universal",
    "level": "Beginner",
    "speechText": "get. I get up at six every morning.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I get up at six every morning.",
        "ru": "Я встаю в шесть каждое утро."
      },
      "pastSimple": {
        "en": "She got a message from her teacher.",
        "ru": "Она получила сообщение от преподавателя."
      },
      "futureSimple": {
        "en": "You will get better with regular practice.",
        "ru": "Ты станешь лучше благодаря регулярной практике."
      }
    },
    "questionExample": {
      "en": "Do you get up at six every morning?",
      "ru": "Ты встаёшь в шесть каждое утро?"
    },
    "negativeExample": {
      "en": "I do not get up at six every morning.",
      "ru": "Я не встаю в шесть каждое утро."
    },
    "examples": [
      {
        "en": "I get up at six every morning.",
        "ru": "Я встаю в шесть каждое утро.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you get up at six every morning?",
        "questionRu": "Ты встаёшь в шесть каждое утро?",
        "negative": "I do not get up at six every morning.",
        "negativeRu": "Я не встаю в шесть каждое утро.",
        "grammarNote": "Глагол get универсален: «получать», «становиться» и в составе фразовых глаголов (get up)."
      },
      {
        "en": "She got a message from her teacher.",
        "ru": "Она получила сообщение от преподавателя.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she get a message from her teacher?",
        "questionRu": "Она получила сообщение от преподавателя?",
        "negative": "She did not get a message from her teacher.",
        "negativeRu": "Она не получила сообщение от преподавателя.",
        "grammarNote": "Формы: get — got — got (в американском английском V3 также gotten)."
      },
      {
        "en": "You will get better with regular practice.",
        "ru": "Ты станешь лучше благодаря регулярной практике.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you get the results tomorrow?",
        "questionRu": "Ты получишь результаты завтра?",
        "negative": "It will not get easier without effort.",
        "negativeRu": "Без усилий легче не станет.",
        "grammarNote": "В Future Simple: will + get."
      }
    ],
    "dialogue": {
      "contextRu": "Собеседник спрашивает, во сколько ты встаёшь в будни.",
      "promptEn": "What time do you get up on weekdays?",
      "promptRu": "Во сколько ты встаёшь по будням?",
      "expectedKeywords": [
        "get",
        "up"
      ],
      "sampleAnswerEn": "I get up at six in the morning.",
      "sampleAnswerRu": "Я встаю в шесть утра."
    },
    "formsNote": "Неправильный глагол: get — got — got (в американском английском в качестве V3 также часто используется gotten)."
  },
  {
    "id": "make",
    "infinitive": "make",
    "translation": "делать, создавать",
    "acceptedTranslations": [
      "делать",
      "создавать",
      "готовить",
      "сделать"
    ],
    "ipa": "/meɪk/",
    "v1": "make",
    "v2": "made",
    "v3": "made",
    "v3s": "makes",
    "type": "irregular",
    "category": "universal",
    "level": "Beginner",
    "speechText": "make. I make breakfast before college.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I make breakfast every morning.",
        "ru": "Я готовлю завтрак каждое утро."
      },
      "pastSimple": {
        "en": "He made a good decision yesterday.",
        "ru": "Он принял хорошее решение вчера."
      },
      "futureSimple": {
        "en": "We will make a new schedule tonight.",
        "ru": "Мы составим новое расписание сегодня вечером."
      }
    },
    "questionExample": {
      "en": "Do you make breakfast every morning?",
      "ru": "Ты готовишь завтрак каждое утро?"
    },
    "negativeExample": {
      "en": "I do not make breakfast every morning.",
      "ru": "Я не готовлю завтрак каждое утро."
    },
    "examples": [
      {
        "en": "I make breakfast every morning.",
        "ru": "Я готовлю завтрак каждое утро.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you make breakfast every morning?",
        "questionRu": "Ты готовишь завтрак каждое утро?",
        "negative": "I do not make breakfast every morning.",
        "negativeRu": "Я не готовлю завтрак каждое утро.",
        "grammarNote": "Make используется, когда создаётся новый результат (еда, план, ошибка, выбор)."
      },
      {
        "en": "He made a good decision yesterday.",
        "ru": "Он принял хорошее решение вчера.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he make a good decision yesterday?",
        "questionRu": "Он принял хорошее решение вчера?",
        "negative": "He did not make a good decision yesterday.",
        "negativeRu": "Он не принял хорошее решение вчера.",
        "grammarNote": "Неправильный глагол: make — made — made."
      },
      {
        "en": "We will make a new schedule tonight.",
        "ru": "Мы составим новое расписание сегодня вечером.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will we make a new schedule tonight?",
        "questionRu": "Мы составим новое расписание сегодня вечером?",
        "negative": "We will not make the same mistake again.",
        "negativeRu": "Мы не совершим ту же ошибку снова.",
        "grammarNote": "Устойчивое сочетание: make a mistake (совершить ошибку), make a plan."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, что ты обычно готовишь на завтрак.",
      "promptEn": "What do you make for breakfast?",
      "promptRu": "Что ты готовишь на завтрак?",
      "expectedKeywords": [
        "make"
      ],
      "sampleAnswerEn": "I make eggs and tea for breakfast.",
      "sampleAnswerRu": "Я готовлю яйца и чай на завтрак."
    }
  },
  {
    "id": "take",
    "infinitive": "take",
    "translation": "брать",
    "acceptedTranslations": [
      "брать",
      "взять",
      "принимать",
      "занимать"
    ],
    "ipa": "/teɪk/",
    "v1": "take",
    "v2": "took",
    "v3": "taken",
    "v3s": "takes",
    "type": "irregular",
    "category": "universal",
    "level": "Beginner",
    "speechText": "take. I take notes in every class.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I take notes in every class.",
        "ru": "Я делаю заметки на каждом занятии."
      },
      "pastSimple": {
        "en": "She took the bus to the center.",
        "ru": "Она поехала на автобусе в центр."
      },
      "futureSimple": {
        "en": "It will take twenty minutes to walk there.",
        "ru": "Дорога пешком туда займёт двадцать минут."
      }
    },
    "questionExample": {
      "en": "Do you take notes in every class?",
      "ru": "Ты делаешь заметки на каждом занятии?"
    },
    "negativeExample": {
      "en": "I do not take notes in every class.",
      "ru": "Я не делаю заметки на каждом занятии."
    },
    "examples": [
      {
        "en": "I take notes in every class.",
        "ru": "Я делаю заметки на каждом занятии.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you take notes in every class?",
        "questionRu": "Ты делаешь заметки на каждом занятии?",
        "negative": "I do not take notes in every class.",
        "negativeRu": "Я не делаю заметки на каждом занятии.",
        "grammarNote": "Устойчивые выражения: take notes, take a bus, take time."
      },
      {
        "en": "She took the bus to the center.",
        "ru": "Она поехала на автобусе в центр.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she take the bus to the center?",
        "questionRu": "Она поехала на автобусе в центр?",
        "negative": "She did not take the bus to the center.",
        "negativeRu": "Она не поехала на автобусе в центр.",
        "grammarNote": "Неправильный глагол: take — took — taken."
      },
      {
        "en": "It will take twenty minutes to walk there.",
        "ru": "Дорога пешком туда займёт двадцать минут.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will it take long to finish?",
        "questionRu": "Это займёт много времени?",
        "negative": "It will not take more than ten minutes.",
        "negativeRu": "Это не займёт больше десяти минут.",
        "grammarNote": "Конструкция It takes / It will take выражает затраченное время."
      }
    ],
    "dialogue": {
      "contextRu": "Тебя спрашивают, сколько времени занимает дорога до учёбы.",
      "promptEn": "How long does it take to get to college?",
      "promptRu": "Сколько времени занимает дорога до колледжа?",
      "expectedKeywords": [
        "takes",
        "minutes"
      ],
      "sampleAnswerEn": "It takes about thirty minutes.",
      "sampleAnswerRu": "Это занимает около тридцати минут."
    }
  },
  {
    "id": "give",
    "infinitive": "give",
    "translation": "давать",
    "acceptedTranslations": [
      "давать",
      "дать",
      "дарить",
      "передавать"
    ],
    "ipa": "/ɡɪv/",
    "v1": "give",
    "v2": "gave",
    "v3": "given",
    "v3s": "gives",
    "type": "irregular",
    "category": "universal",
    "level": "Beginner",
    "speechText": "give. The teacher gives clear examples.",
    "tenseExamples": {
      "presentSimple": {
        "en": "The teacher gives clear feedback.",
        "ru": "Преподаватель даёт понятную обратную связь."
      },
      "pastSimple": {
        "en": "He gave me his notes before the exam.",
        "ru": "Он дал мне свои конспекты перед экзаменом."
      },
      "futureSimple": {
        "en": "I will give you the answer tomorrow.",
        "ru": "Я дам тебе ответ завтра."
      }
    },
    "questionExample": {
      "en": "Does the teacher give clear feedback?",
      "ru": "Преподаватель даёт понятную обратную связь?"
    },
    "negativeExample": {
      "en": "The teacher does not give clear feedback.",
      "ru": "Преподаватель не даёт понятную обратную связь."
    },
    "examples": [
      {
        "en": "The teacher gives clear feedback.",
        "ru": "Преподаватель даёт понятную обратную связь.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Does the teacher give clear feedback?",
        "questionRu": "Преподаватель даёт понятную обратную связь?",
        "negative": "The teacher does not give clear feedback.",
        "negativeRu": "Преподаватель не даёт понятную обратную связь.",
        "grammarNote": "С 3-м лицом ед. ч. добавляется -s (gives); после does окончание уходит."
      },
      {
        "en": "He gave me his notes before the exam.",
        "ru": "Он дал мне свои конспекты перед экзаменом.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he give you his notes before the exam?",
        "questionRu": "Он дал тебе свои конспекты перед экзаменом?",
        "negative": "He did not give me his notes before the exam.",
        "negativeRu": "Он не дал мне свои конспекты перед экзаменом.",
        "grammarNote": "Неправильный глагол: give — gave — given."
      },
      {
        "en": "I will give you the answer tomorrow.",
        "ru": "Я дам тебе ответ завтра.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you give me a hint?",
        "questionRu": "Ты дашь мне подсказку?",
        "negative": "I will not give up on my goal.",
        "negativeRu": "Я не откажусь от своей цели.",
        "grammarNote": "После give адресат ставится без предлога to: give me + что."
      }
    ],
    "dialogue": {
      "contextRu": "Коллега просит дать совет новичку.",
      "promptEn": "What advice can you give to a beginner?",
      "promptRu": "Какой совет ты можешь дать новичку?",
      "expectedKeywords": [
        "give"
      ],
      "sampleAnswerEn": "I can give simple advice: practice every day.",
      "sampleAnswerRu": "Могу дать простой совет: практикуйся каждый день."
    }
  },
  {
    "id": "put",
    "infinitive": "put",
    "translation": "класть, помещать",
    "acceptedTranslations": [
      "класть",
      "помещать",
      "положить",
      "ставить"
    ],
    "ipa": "/pʊt/",
    "v1": "put",
    "v2": "put",
    "v3": "put",
    "v3s": "puts",
    "type": "irregular",
    "category": "universal",
    "level": "Elementary",
    "speechText": "put. I put my tools in the backpack.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I always put my keys on the shelf.",
        "ru": "Я всегда кладу ключи на полку."
      },
      "pastSimple": {
        "en": "She put the book on the table yesterday.",
        "ru": "Она положила книгу на стол вчера."
      },
      "futureSimple": {
        "en": "I will put the documents in this folder.",
        "ru": "Я положу документы в эту папку."
      }
    },
    "questionExample": {
      "en": "Do you always put your keys on the shelf?",
      "ru": "Ты всегда кладёшь ключи на полку?"
    },
    "negativeExample": {
      "en": "I do not put my keys on the shelf.",
      "ru": "Я не кладу ключи на полку."
    },
    "examples": [
      {
        "en": "I always put my keys on the shelf.",
        "ru": "Я всегда кладу ключи на полку.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you always put your keys on the shelf?",
        "questionRu": "Ты всегда кладёшь ключи на полку?",
        "negative": "I do not put my keys on the shelf.",
        "negativeRu": "Я не кладу ключи на полку.",
        "grammarNote": "Все три формы глагола совпадают: put — put — put."
      },
      {
        "en": "She put the book on the table yesterday.",
        "ru": "Она положила книгу на стол вчера.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she put the book on the table yesterday?",
        "questionRu": "Она положила книгу на стол вчера?",
        "negative": "She did not put the book on the table yesterday.",
        "negativeRu": "Она не клала книгу на стол вчера.",
        "grammarNote": "В Past Simple у he/she/it нет окончания -s (she put), что отличает время от Present Simple (she puts)."
      },
      {
        "en": "I will put the documents in this folder.",
        "ru": "Я положу документы в эту папку.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you put the instruments back in the box?",
        "questionRu": "Ты положишь инструменты обратно в коробку?",
        "negative": "I will not put off this task until Friday.",
        "negativeRu": "Я не буду откладывать эту задачу до пятницы.",
        "grammarNote": "В Future Simple: will + put."
      }
    ],
    "dialogue": {
      "contextRu": "Одногруппник ищет конспекты и спрашивает тебя.",
      "promptEn": "Where did you put the notes?",
      "promptRu": "Куда ты положил конспекты?",
      "expectedKeywords": [
        "put"
      ],
      "sampleAnswerEn": "I put the notes on your desk.",
      "sampleAnswerRu": "Я положил конспекты на твой стол."
    }
  },
  {
    "id": "keep",
    "infinitive": "keep",
    "translation": "хранить, продолжать",
    "acceptedTranslations": [
      "хранить",
      "продолжать",
      "держать",
      "сохранять"
    ],
    "ipa": "/kiːp/",
    "v1": "keep",
    "v2": "kept",
    "v3": "kept",
    "v3s": "keeps",
    "type": "irregular",
    "category": "universal",
    "level": "Pre-Intermediate",
    "speechText": "keep. Keep practicing every day.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I keep my desk clean and tidy.",
        "ru": "Я держу свой стол в чистоте и порядке."
      },
      "pastSimple": {
        "en": "She kept her promise to the team.",
        "ru": "Она сдержала своё обещание команде."
      },
      "futureSimple": {
        "en": "We will keep learning new expressions.",
        "ru": "Мы продолжим учить новые выражения."
      }
    },
    "questionExample": {
      "en": "Do you keep your desk clean and tidy?",
      "ru": "Ты держишь свой стол в чистоте и порядке?"
    },
    "negativeExample": {
      "en": "I do not keep unnecessary files here.",
      "ru": "Я не храню здесь лишние файлы."
    },
    "examples": [
      {
        "en": "I keep my desk clean and tidy.",
        "ru": "Я держу свой стол в чистоте и порядке.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you keep your desk clean and tidy?",
        "questionRu": "Ты держишь свой стол в чистоте и порядке?",
        "negative": "I do not keep unnecessary files here.",
        "negativeRu": "Я не храню здесь лишние файлы.",
        "grammarNote": "Keep + существительное + прилагательное означает «поддерживать в состоянии»."
      },
      {
        "en": "She kept her promise to the team.",
        "ru": "Она сдержала своё обещание команде.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did she keep her promise to the team?",
        "questionRu": "Она сдержала своё обещание команде?",
        "negative": "She did not keep the old receipt.",
        "negativeRu": "Она не сохранила старый чек.",
        "grammarNote": "Неправильный глагол: keep — kept — kept."
      },
      {
        "en": "We will keep learning new expressions.",
        "ru": "Мы продолжим учить новые выражения.",
        "tense": "Future Simple",
        "level": "Intermediate",
        "question": "Will you keep working on this project?",
        "questionRu": "Ты продолжишь работать над этим проектом?",
        "negative": "I will not keep you waiting long.",
        "negativeRu": "Я не заставлю тебя долго ждать.",
        "grammarNote": "В значении «продолжать делать» после keep используется глагол с -ing (keep learning)."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, как ты поддерживаешь дисциплину.",
      "promptEn": "How do you keep your daily routine?",
      "promptRu": "Как ты поддерживаешь ежедневный режим?",
      "expectedKeywords": [
        "keep"
      ],
      "sampleAnswerEn": "I keep a simple checklist and follow it every day.",
      "sampleAnswerRu": "Я веду простой чек-лист и следую ему каждый день."
    }
  },
  {
    "id": "let",
    "infinitive": "let",
    "translation": "позволять",
    "acceptedTranslations": [
      "позволять",
      "разрешать",
      "давать",
      "позволить"
    ],
    "ipa": "/let/",
    "v1": "let",
    "v2": "let",
    "v3": "let",
    "v3s": "lets",
    "type": "irregular",
    "category": "universal",
    "level": "Pre-Intermediate",
    "speechText": "let. Let me check the schedule.",
    "tenseExamples": {
      "presentSimple": {
        "en": "This app lets you track your progress.",
        "ru": "Это приложение позволяет отслеживать прогресс."
      },
      "pastSimple": {
        "en": "The teacher let us leave ten minutes early.",
        "ru": "Преподаватель разрешил нам уйти на десять минут раньше."
      },
      "futureSimple": {
        "en": "I will let you know as soon as I arrive.",
        "ru": "Я дам тебе знать, как только приеду."
      }
    },
    "questionExample": {
      "en": "Does this app let you track your progress?",
      "ru": "Позволяет ли это приложение отслеживать прогресс?"
    },
    "negativeExample": {
      "en": "My schedule does not let me sleep late.",
      "ru": "Моё расписание не позволяет мне спать допоздна."
    },
    "examples": [
      {
        "en": "This app lets you track your progress.",
        "ru": "Это приложение позволяет отслеживать прогресс.",
        "tense": "Present Simple",
        "level": "Pre-Intermediate",
        "question": "Does this app let you track your progress?",
        "questionRu": "Позволяет ли это приложение отслеживать прогресс?",
        "negative": "My schedule does not let me sleep late.",
        "negativeRu": "Моё расписание не позволяет мне спать допоздна.",
        "grammarNote": "После let следующий глагол ставится БЕЗ частицы to: let someone do something."
      },
      {
        "en": "The teacher let us leave ten minutes early.",
        "ru": "Преподаватель разрешил нам уйти на десять минут раньше.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did the teacher let you leave early?",
        "questionRu": "Преподаватель разрешил вам уйти раньше?",
        "negative": "They did not let anyone enter the room.",
        "negativeRu": "Они никому не разрешили войти в комнату.",
        "grammarNote": "Все три формы совпадают: let — let — let."
      },
      {
        "en": "I will let you know as soon as I arrive.",
        "ru": "Я дам тебе знать, как только приеду.",
        "tense": "Future Simple",
        "level": "Intermediate",
        "question": "Will you let me know the final time?",
        "questionRu": "Ты сообщишь мне итоговое время?",
        "negative": "I will not let small mistakes stop me.",
        "negativeRu": "Я не позволю мелким ошибкам остановить меня.",
        "grammarNote": "Устойчивое выражение: let someone know (дать знать, сообщить)."
      }
    ],
    "dialogue": {
      "contextRu": "Одногруппник просит сообщить, когда появится расписание.",
      "promptEn": "Will you let me know when the schedule is ready?",
      "promptRu": "Ты дашь мне знать, когда расписание будет готово?",
      "expectedKeywords": [
        "let",
        "know"
      ],
      "sampleAnswerEn": "Sure, I will let you know right away.",
      "sampleAnswerRu": "Конечно, я сразу дам тебе знать."
    }
  },
  {
    "id": "use",
    "infinitive": "use",
    "translation": "использовать",
    "acceptedTranslations": [
      "использовать",
      "применять",
      "пользоваться"
    ],
    "ipa": "/juːz/",
    "v1": "use",
    "v2": "used",
    "v3": "used",
    "v3s": "uses",
    "type": "regular",
    "category": "universal",
    "level": "Elementary",
    "speechText": "use. We use these verbs every day.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I use flashcards to learn new words.",
        "ru": "Я использую карточки для изучения новых слов."
      },
      "pastSimple": {
        "en": "He used a laptop to write the report.",
        "ru": "Он использовал ноутбук, чтобы написать отчёт."
      },
      "futureSimple": {
        "en": "We will use this method in our next lesson.",
        "ru": "Мы используем этот метод на следующем уроке."
      }
    },
    "questionExample": {
      "en": "Do you use flashcards to learn new words?",
      "ru": "Ты используешь карточки для изучения новых слов?"
    },
    "negativeExample": {
      "en": "I do not use a paper dictionary often.",
      "ru": "Я не часто пользуюсь бумажным словарём."
    },
    "examples": [
      {
        "en": "I use flashcards to learn new words.",
        "ru": "Я использую карточки для изучения новых слов.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you use flashcards to learn new words?",
        "questionRu": "Ты используешь карточки для изучения новых слов?",
        "negative": "I do not use a paper dictionary often.",
        "negativeRu": "Я не часто пользуюсь бумажным словарём.",
        "grammarNote": "Глагол use произносится со звонким /z/ на конце (/juːz/)."
      },
      {
        "en": "He used a laptop to write the report.",
        "ru": "Он использовал ноутбук, чтобы написать отчёт.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he use a laptop to write the report?",
        "questionRu": "Он использовал ноутбук, чтобы написать отчёт?",
        "negative": "He did not use any notes during the talk.",
        "negativeRu": "Он не использовал заметки во время выступления.",
        "grammarNote": "Правильный глагол: use — used — used."
      },
      {
        "en": "We will use this method in our next lesson.",
        "ru": "Мы используем этот метод на следующем уроке.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will we use new tools in the lab?",
        "questionRu": "Будем ли мы использовать новые инструменты в лаборатории?",
        "negative": "They will not use outdated materials.",
        "negativeRu": "Они не будут использовать устаревшие материалы.",
        "grammarNote": "В Future Simple: will + use."
      }
    ],
    "dialogue": {
      "contextRu": "Знакомый спрашивает, какие инструменты ты используешь для учёбы.",
      "promptEn": "What tools do you use for studying?",
      "promptRu": "Какие инструменты ты используешь для учёбы?",
      "expectedKeywords": [
        "use"
      ],
      "sampleAnswerEn": "I use this English platform and audio recordings.",
      "sampleAnswerRu": "Я использую эту платформу английского и аудиозаписи."
    }
  },
  {
    "id": "go",
    "infinitive": "go",
    "translation": "идти, ехать",
    "acceptedTranslations": [
      "идти",
      "ехать",
      "ходить",
      "пойти"
    ],
    "ipa": "/ɡəʊ/",
    "v1": "go",
    "v2": "went",
    "v3": "gone",
    "v3s": "goes",
    "type": "irregular",
    "category": "action_communication",
    "level": "Beginner",
    "speechText": "go. I go to the gym three times a week.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I go to the gym every Monday.",
        "ru": "Я хожу в спортзал каждый понедельник."
      },
      "pastSimple": {
        "en": "He went to the office early yesterday.",
        "ru": "Он пошёл в офис рано вчера."
      },
      "futureSimple": {
        "en": "We will go to the park this weekend.",
        "ru": "Мы пойдём в парк в эти выходные."
      }
    },
    "questionExample": {
      "en": "Do you go to the gym every Monday?",
      "ru": "Ты ходишь в спортзал каждый понедельник?"
    },
    "negativeExample": {
      "en": "I do not go to the gym on Sundays.",
      "ru": "Я не хожу в спортзал по воскресеньям."
    },
    "examples": [
      {
        "en": "I go to the gym every Monday.",
        "ru": "Я хожу в спортзал каждый понедельник.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you go to the gym every Monday?",
        "questionRu": "Ты ходишь в спортзал каждый понедельник?",
        "negative": "I do not go to the gym on Sundays.",
        "negativeRu": "Я не хожу в спортзал по воскресеньям.",
        "grammarNote": "С he/she/it добавляется -es (goes); направление обычно вводится предлогом to (go to work, но go home без to)."
      },
      {
        "en": "He went to the office early yesterday.",
        "ru": "Он пошёл в офис рано вчера.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he go to the office early yesterday?",
        "questionRu": "Он пошёл в офис рано вчера?",
        "negative": "He did not go to the office yesterday.",
        "negativeRu": "Он не ходил в офис вчера.",
        "grammarNote": "Неправильный глагол: go — went — gone. После did возвращается go."
      },
      {
        "en": "We will go to the park this weekend.",
        "ru": "Мы пойдём в парк в эти выходные.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you go with us tomorrow?",
        "questionRu": "Ты пойдёшь с нами завтра?",
        "negative": "We will not go outside if it rains.",
        "negativeRu": "Мы не пойдём на улицу, если пойдёт дождь.",
        "grammarNote": "В Future Simple: will + go."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, куда ты ходил вчера.",
      "promptEn": "Where did you go yesterday?",
      "promptRu": "Куда ты ходил вчера?",
      "expectedKeywords": [
        "went"
      ],
      "sampleAnswerEn": "I went to the gym yesterday evening.",
      "sampleAnswerRu": "Вчера вечером я ходил в спортзал."
    }
  },
  {
    "id": "come",
    "infinitive": "come",
    "translation": "приходить, приезжать",
    "acceptedTranslations": [
      "приходить",
      "приезжать",
      "прийти"
    ],
    "ipa": "/kʌm/",
    "v1": "come",
    "v2": "came",
    "v3": "come",
    "v3s": "comes",
    "type": "irregular",
    "category": "action_communication",
    "level": "Beginner",
    "speechText": "come. He comes home at six o'clock.",
    "tenseExamples": {
      "presentSimple": {
        "en": "He comes home at seven every evening.",
        "ru": "Он приходит домой в семь каждый вечер."
      },
      "pastSimple": {
        "en": "They came to the meeting on time.",
        "ru": "Они пришли на встречу вовремя."
      },
      "futureSimple": {
        "en": "She will come back next Monday.",
        "ru": "Она вернётся в следующий понедельник."
      }
    },
    "questionExample": {
      "en": "Does he come home at seven every evening?",
      "ru": "Он приходит домой в семь каждый вечер?"
    },
    "negativeExample": {
      "en": "He does not come home before six.",
      "ru": "Он не приходит домой раньше шести."
    },
    "examples": [
      {
        "en": "He comes home at seven every evening.",
        "ru": "Он приходит домой в семь каждый вечер.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Does he come home at seven every evening?",
        "questionRu": "Он приходит домой в семь каждый вечер?",
        "negative": "He does not come home before six.",
        "negativeRu": "Он не приходит домой раньше шести.",
        "grammarNote": "После come слово home употребляется без предлога to (come home)."
      },
      {
        "en": "They came to the meeting on time.",
        "ru": "Они пришли на встречу вовремя.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did they come to the meeting on time?",
        "questionRu": "Они пришли на встречу вовремя?",
        "negative": "They did not come to the party yesterday.",
        "negativeRu": "Они не пришли на вечеринку вчера.",
        "grammarNote": "Неправильный глагол: come — came — come."
      },
      {
        "en": "She will come back next Monday.",
        "ru": "Она вернётся в следующий понедельник.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you come to class tomorrow?",
        "questionRu": "Ты придёшь на занятия завтра?",
        "negative": "He will not come late to the exam.",
        "negativeRu": "Он не опоздает на экзамен.",
        "grammarNote": "В Future Simple: will + come."
      }
    ],
    "dialogue": {
      "contextRu": "Тебя спрашивают, во сколько ты обычно приходишь домой.",
      "promptEn": "What time do you usually come home?",
      "promptRu": "Во сколько ты обычно приходишь домой?",
      "expectedKeywords": [
        "come",
        "home"
      ],
      "sampleAnswerEn": "I usually come home at six o'clock.",
      "sampleAnswerRu": "Я обычно прихожу домой в шесть часов."
    }
  },
  {
    "id": "leave",
    "infinitive": "leave",
    "translation": "уходить, покидать",
    "acceptedTranslations": [
      "уходить",
      "покидать",
      "уезжать",
      "оставлять"
    ],
    "ipa": "/liːv/",
    "v1": "leave",
    "v2": "left",
    "v3": "left",
    "v3s": "leaves",
    "type": "irregular",
    "category": "action_communication",
    "level": "Elementary",
    "speechText": "leave. I leave home at half past six.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I leave home at half past six.",
        "ru": "Я выхожу из дома в половине седьмого."
      },
      "pastSimple": {
        "en": "He left his umbrella at the cafe.",
        "ru": "Он оставил зонт в кафе."
      },
      "futureSimple": {
        "en": "The train will leave at nine sharp.",
        "ru": "Поезд отправится ровно в девять."
      }
    },
    "questionExample": {
      "en": "Do you leave home at half past six?",
      "ru": "Ты выходишь из дома в половине седьмого?"
    },
    "negativeExample": {
      "en": "I do not leave my phone on the table.",
      "ru": "Я не оставляю телефон на столе."
    },
    "examples": [
      {
        "en": "I leave home at half past six.",
        "ru": "Я выхожу из дома в половине седьмого.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you leave home at half past six?",
        "questionRu": "Ты выходишь из дома в половине седьмого?",
        "negative": "I do not leave my phone on the table.",
        "negativeRu": "Я не оставляю телефон на столе.",
        "grammarNote": "Leave home / leave work используются без предлога from."
      },
      {
        "en": "He left his umbrella at the cafe.",
        "ru": "Он оставил зонт в кафе.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he leave his umbrella at the cafe?",
        "questionRu": "Он оставил зонт в кафе?",
        "negative": "He did not leave the office until seven.",
        "negativeRu": "Он не уходил из офиса до семи.",
        "grammarNote": "Неправильный глагол: leave — left — left."
      },
      {
        "en": "The train will leave at nine sharp.",
        "ru": "Поезд отправится ровно в девять.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you leave early tomorrow?",
        "questionRu": "Ты уйдёшь рано завтра?",
        "negative": "We will not leave without you.",
        "negativeRu": "Мы не уйдём без тебя.",
        "grammarNote": "В Future Simple: will + leave."
      }
    ],
    "dialogue": {
      "contextRu": "Знакомый спрашивает, во сколько ты выходишь из дома утром.",
      "promptEn": "What time do you leave home in the morning?",
      "promptRu": "Во сколько ты выходишь из дома утром?",
      "expectedKeywords": [
        "leave",
        "home"
      ],
      "sampleAnswerEn": "I leave home at six thirty.",
      "sampleAnswerRu": "Я выхожу из дома в шесть тридцать."
    }
  },
  {
    "id": "stay",
    "infinitive": "stay",
    "translation": "оставаться",
    "acceptedTranslations": [
      "оставаться",
      "остаться",
      "останавливаться (в отеле)"
    ],
    "ipa": "/steɪ/",
    "v1": "stay",
    "v2": "stayed",
    "v3": "stayed",
    "v3s": "stays",
    "type": "regular",
    "category": "action_communication",
    "level": "Elementary",
    "speechText": "stay. I stay calm during exams.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I stay at home on Sunday mornings.",
        "ru": "Я остаюсь дома по утрам в воскресенье."
      },
      "pastSimple": {
        "en": "We stayed in a small hotel last summer.",
        "ru": "Мы останавливались в небольшом отеле прошлым летом."
      },
      "futureSimple": {
        "en": "She will stay in the library until five.",
        "ru": "Она останется в библиотеке до пяти."
      }
    },
    "questionExample": {
      "en": "Do you stay at home on Sunday mornings?",
      "ru": "Ты остаёшься дома по утрам в воскресенье?"
    },
    "negativeExample": {
      "en": "I do not stay up late on weekdays.",
      "ru": "Я не ложусь спать поздно в будни."
    },
    "examples": [
      {
        "en": "I stay at home on Sunday mornings.",
        "ru": "Я остаюсь дома по утрам в воскресенье.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you stay at home on Sunday mornings?",
        "questionRu": "Ты остаёшься дома по утрам в воскресенье?",
        "negative": "I do not stay up late on weekdays.",
        "negativeRu": "Я не ложусь спать поздно в будни.",
        "grammarNote": "Перед -y стоит гласная a, поэтому буква y сохраняется: stays, stayed."
      },
      {
        "en": "We stayed in a small hotel last summer.",
        "ru": "Мы останавливались в небольшом отеле прошлым летом.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you stay in a hotel last summer?",
        "questionRu": "Вы останавливались в отеле прошлым летом?",
        "negative": "We did not stay long at the cafe.",
        "negativeRu": "Мы не оставались надолго в кафе.",
        "grammarNote": "Правильный глагол: stay — stayed — stayed."
      },
      {
        "en": "She will stay in the library until five.",
        "ru": "Она останется в библиотеке до пяти.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you stay here for another hour?",
        "questionRu": "Ты останешься здесь ещё на час?",
        "negative": "They will not stay silent about the issue.",
        "negativeRu": "Они не будут молчать об этой проблеме.",
        "grammarNote": "В Future Simple: will + stay."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, останешься ли ты дома на выходных.",
      "promptEn": "Will you stay at home this weekend?",
      "promptRu": "Ты останешься дома в эти выходные?",
      "expectedKeywords": [
        "stay"
      ],
      "sampleAnswerEn": "I will stay at home on Sunday and rest.",
      "sampleAnswerRu": "В воскресенье я останусь дома и отдохну."
    }
  },
  {
    "id": "open",
    "infinitive": "open",
    "translation": "открывать",
    "acceptedTranslations": [
      "открывать",
      "открыть"
    ],
    "ipa": "/ˈəʊ.pən/",
    "v1": "open",
    "v2": "opened",
    "v3": "opened",
    "v3s": "opens",
    "type": "regular",
    "category": "action_communication",
    "level": "Beginner",
    "speechText": "open. The gym opens at six in the morning.",
    "tenseExamples": {
      "presentSimple": {
        "en": "The shop opens at nine o'clock.",
        "ru": "Магазин открывается в девять часов."
      },
      "pastSimple": {
        "en": "She opened the window for fresh air.",
        "ru": "Она открыла окно, чтобы впустить свежий воздух."
      },
      "futureSimple": {
        "en": "They will open a new clinic next year.",
        "ru": "Они откроют новую клинику в следующем году."
      }
    },
    "questionExample": {
      "en": "Does the shop open at nine o'clock?",
      "ru": "Магазин открывается в девять часов?"
    },
    "negativeExample": {
      "en": "The shop does not open on Sundays.",
      "ru": "Магазин не открывается по воскресеньям."
    },
    "examples": [
      {
        "en": "The shop opens at nine o'clock.",
        "ru": "Магазин открывается в девять часов.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Does the shop open at nine o'clock?",
        "questionRu": "Магазин открывается в девять часов?",
        "negative": "The shop does not open on Sundays.",
        "negativeRu": "Магазин не открывается по воскресеньям.",
        "grammarNote": "Правильный глагол: open — opened — opened (буква n не удваивается)."
      },
      {
        "en": "She opened the window for fresh air.",
        "ru": "Она открыла окно, чтобы впустить свежий воздух.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she open the window?",
        "questionRu": "Она открыла окно?",
        "negative": "She did not open the message yet.",
        "negativeRu": "Она ещё не открыла сообщение.",
        "grammarNote": "В вопросе и отрицании Past Simple после did используется open."
      },
      {
        "en": "They will open a new clinic next year.",
        "ru": "Они откроют новую клинику в следующем году.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will they open the doors at eight?",
        "questionRu": "Они откроют двери в восемь?",
        "negative": "The bank will not open until ten.",
        "negativeRu": "Банк не откроется до десяти.",
        "grammarNote": "В Future Simple: will + open."
      }
    ],
    "dialogue": {
      "contextRu": "Клиент уточняет время открытия центра.",
      "promptEn": "What time does the fitness club open?",
      "promptRu": "Во сколько открывается фитнес-клуб?",
      "expectedKeywords": [
        "opens"
      ],
      "sampleAnswerEn": "It opens at six in the morning.",
      "sampleAnswerRu": "Он открывается в шесть утра."
    }
  },
  {
    "id": "close",
    "infinitive": "close",
    "translation": "закрывать",
    "acceptedTranslations": [
      "закрывать",
      "закрыть"
    ],
    "ipa": "/kləʊz/",
    "v1": "close",
    "v2": "closed",
    "v3": "closed",
    "v3s": "closes",
    "type": "regular",
    "category": "action_communication",
    "level": "Beginner",
    "speechText": "close. Please close the door quietly.",
    "tenseExamples": {
      "presentSimple": {
        "en": "The library closes at eight in the evening.",
        "ru": "Библиотека закрывается в восемь вечера."
      },
      "pastSimple": {
        "en": "He closed his laptop after work.",
        "ru": "Он закрыл ноутбук после работы."
      },
      "futureSimple": {
        "en": "I will close the file after saving it.",
        "ru": "Я закрою файл после сохранения."
      }
    },
    "questionExample": {
      "en": "Does the library close at eight in the evening?",
      "ru": "Библиотека закрывается в восемь вечера?"
    },
    "negativeExample": {
      "en": "The pharmacy does not close at night.",
      "ru": "Аптека не закрывается на ночь."
    },
    "examples": [
      {
        "en": "The library closes at eight in the evening.",
        "ru": "Библиотека закрывается в восемь вечера.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Does the library close at eight in the evening?",
        "questionRu": "Библиотека закрывается в восемь вечера?",
        "negative": "The pharmacy does not close at night.",
        "negativeRu": "Аптека не закрывается на ночь.",
        "grammarNote": "Глагол close читается со звонким /z/ (/kləʊz/), а прилагательное «близкий» — с глухим /s/."
      },
      {
        "en": "He closed his laptop after work.",
        "ru": "Он закрыл ноутбук после работы.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he close his laptop after work?",
        "questionRu": "Он закрыл ноутбук после работы?",
        "negative": "He did not close the window before leaving.",
        "negativeRu": "Он не закрыл окно перед уходом.",
        "grammarNote": "Правильный глагол: close — closed — closed."
      },
      {
        "en": "I will close the file after saving it.",
        "ru": "Я закрою файл после сохранения.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will the store close early today?",
        "questionRu": "Магазин закроется сегодня раньше?",
        "negative": "The cafe will not close before eleven.",
        "negativeRu": "Кафе не закроется раньше одиннадцати.",
        "grammarNote": "В Future Simple: will + close."
      }
    ],
    "dialogue": {
      "contextRu": "Покупатель спрашивает, когда закрывается магазин.",
      "promptEn": "When does the store close today?",
      "promptRu": "Когда сегодня закрывается магазин?",
      "expectedKeywords": [
        "closes"
      ],
      "sampleAnswerEn": "The store closes at ten in the evening.",
      "sampleAnswerRu": "Магазин закрывается в десять вечера."
    }
  },
  {
    "id": "start",
    "infinitive": "start",
    "translation": "начинать",
    "acceptedTranslations": [
      "начинать",
      "начать",
      "запускать"
    ],
    "ipa": "/stɑːt/",
    "v1": "start",
    "v2": "started",
    "v3": "started",
    "v3s": "starts",
    "type": "regular",
    "category": "action_communication",
    "level": "Beginner",
    "speechText": "start. Classes start at seven in the morning.",
    "tenseExamples": {
      "presentSimple": {
        "en": "Our classes start at seven o'clock.",
        "ru": "Наши занятия начинаются в семь часов."
      },
      "pastSimple": {
        "en": "I started a new course last month.",
        "ru": "Я начал новый курс в прошлом месяце."
      },
      "futureSimple": {
        "en": "We will start the test in five minutes.",
        "ru": "Мы начнём тест через пять минут."
      }
    },
    "questionExample": {
      "en": "Do your classes start at seven o'clock?",
      "ru": "Ваши занятия начинаются в семь часов?"
    },
    "negativeExample": {
      "en": "Our classes do not start on Saturday.",
      "ru": "Наши занятия не начинаются в субботу."
    },
    "examples": [
      {
        "en": "Our classes start at seven o'clock.",
        "ru": "Наши занятия начинаются в семь часов.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do your classes start at seven o'clock?",
        "questionRu": "Ваши занятия начинаются в семь часов?",
        "negative": "Our classes do not start on Saturday.",
        "negativeRu": "Наши занятия не начинаются в субботу.",
        "grammarNote": "Для расписания используется Present Simple."
      },
      {
        "en": "I started a new course last month.",
        "ru": "Я начал новый курс в прошлом месяце.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you start a new course last month?",
        "questionRu": "Ты начал новый курс в прошлом месяце?",
        "negative": "I did not start the task on time.",
        "negativeRu": "Я не начал задачу вовремя.",
        "grammarNote": "После /t/ окончание -ed в started произносится как /ɪd/."
      },
      {
        "en": "We will start the test in five minutes.",
        "ru": "Мы начнём тест через пять минут.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will we start with vocabulary today?",
        "questionRu": "Мы начнём сегодня со словаря?",
        "negative": "The lesson will not start without the teacher.",
        "negativeRu": "Урок не начнётся без преподавателя.",
        "grammarNote": "В Future Simple: will + start."
      }
    ],
    "dialogue": {
      "contextRu": "Знакомый спрашивает, когда ты начал изучать английский.",
      "promptEn": "When did you start learning English?",
      "promptRu": "Когда ты начал учить английский?",
      "expectedKeywords": [
        "started"
      ],
      "sampleAnswerEn": "I started learning English seriously this year.",
      "sampleAnswerRu": "Я серьёзно начал учить английский в этом году."
    }
  },
  {
    "id": "stop",
    "infinitive": "stop",
    "translation": "останавливаться, прекращать",
    "acceptedTranslations": [
      "останавливаться",
      "прекращать",
      "остановить",
      "перестать"
    ],
    "ipa": "/stɒp/",
    "v1": "stop",
    "v2": "stopped",
    "v3": "stopped",
    "v3s": "stops",
    "type": "regular",
    "category": "action_communication",
    "level": "Elementary",
    "speechText": "stop. The bus stops near the station.",
    "tenseExamples": {
      "presentSimple": {
        "en": "The bus stops near our college.",
        "ru": "Автобус останавливается рядом с нашим колледжем."
      },
      "pastSimple": {
        "en": "The rain stopped an hour ago.",
        "ru": "Дождь прекратился час назад."
      },
      "futureSimple": {
        "en": "We will stop for a short break at noon.",
        "ru": "Мы остановимся на короткий перерыв в полдень."
      }
    },
    "questionExample": {
      "en": "Does the bus stop near your college?",
      "ru": "Автобус останавливается рядом с вашим колледжем?"
    },
    "negativeExample": {
      "en": "This train does not stop at small stations.",
      "ru": "Этот поезд не останавливается на маленьких станциях."
    },
    "examples": [
      {
        "en": "The bus stops near our college.",
        "ru": "Автобус останавливается рядом с нашим колледжем.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Does the bus stop near your college?",
        "questionRu": "Автобус останавливается рядом с вашим колледжем?",
        "negative": "This train does not stop at small stations.",
        "negativeRu": "Этот поезд не останавливается на маленьких станциях.",
        "grammarNote": "В кратком ударном закрытом слоге согласная p удваивается: stopped, stopping."
      },
      {
        "en": "The rain stopped an hour ago.",
        "ru": "Дождь прекратился час назад.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did the rain stop an hour ago?",
        "questionRu": "Дождь прекратился час назад?",
        "negative": "He did not stop practicing after one mistake.",
        "negativeRu": "Он не прекратил тренироваться после одной ошибки.",
        "grammarNote": "Правильный глагол: stop — stopped — stopped; stop + V-ing означает «перестать делать что-то»."
      },
      {
        "en": "We will stop for a short break at noon.",
        "ru": "Мы остановимся на короткий перерыв в полдень.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will the noise stop soon?",
        "questionRu": "Шум скоро прекратится?",
        "negative": "Nothing will stop us from reaching the goal.",
        "negativeRu": "Ничто не помешает нам достичь цели.",
        "grammarNote": "В Future Simple: will + stop."
      }
    ],
    "dialogue": {
      "contextRu": "Прохожий спрашивает, останавливается ли здесь автобус.",
      "promptEn": "Does the bus stop near the park?",
      "promptRu": "Автобус останавливается рядом с парком?",
      "expectedKeywords": [
        "stops"
      ],
      "sampleAnswerEn": "Yes, it stops right across the street.",
      "sampleAnswerRu": "Да, он останавливается прямо через дорогу."
    }
  },
  {
    "id": "wait",
    "infinitive": "wait",
    "translation": "ждать",
    "acceptedTranslations": [
      "ждать",
      "подождать",
      "ожидать"
    ],
    "ipa": "/weɪt/",
    "v1": "wait",
    "v2": "waited",
    "v3": "waited",
    "v3s": "waits",
    "type": "regular",
    "category": "action_communication",
    "level": "Elementary",
    "speechText": "wait. Please wait for me near the entrance.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I wait for the bus every morning.",
        "ru": "Я жду автобус каждое утро."
      },
      "pastSimple": {
        "en": "We waited for twenty minutes outside.",
        "ru": "Мы ждали снаружи двадцать минут."
      },
      "futureSimple": {
        "en": "I will wait for you at the main entrance.",
        "ru": "Я подожду тебя у главного входа."
      }
    },
    "questionExample": {
      "en": "Do you wait for the bus every morning?",
      "ru": "Ты ждёшь автобус каждое утро?"
    },
    "negativeExample": {
      "en": "I do not wait long at this stop.",
      "ru": "Я не жду долго на этой остановке."
    },
    "examples": [
      {
        "en": "I wait for the bus every morning.",
        "ru": "Я жду автобус каждое утро.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you wait for the bus every morning?",
        "questionRu": "Ты ждёшь автобус каждое утро?",
        "negative": "I do not wait long at this stop.",
        "negativeRu": "Я не жду долго на этой остановке.",
        "grammarNote": "Если указано, кого или чего мы ждём, обязателен предлог for: wait for someone."
      },
      {
        "en": "We waited for twenty minutes outside.",
        "ru": "Мы ждали снаружи двадцать минут.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you wait for twenty minutes outside?",
        "questionRu": "Вы ждали снаружи двадцать минут?",
        "negative": "She did not wait for the final reply.",
        "negativeRu": "Она не дождалась финального ответа.",
        "grammarNote": "Правильный глагол: wait — waited — waited (после /t/ читается /ɪd/)."
      },
      {
        "en": "I will wait for you at the main entrance.",
        "ru": "Я подожду тебя у главного входа.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you wait for me after class?",
        "questionRu": "Ты подождёшь меня после пары?",
        "negative": "They will not wait until tomorrow.",
        "negativeRu": "Они не будут ждать до завтра.",
        "grammarNote": "В Future Simple: will + wait."
      }
    ],
    "dialogue": {
      "contextRu": "Друг опаздывает и спрашивает, где ты его подождёшь.",
      "promptEn": "Where will you wait for me?",
      "promptRu": "Где ты меня подождёшь?",
      "expectedKeywords": [
        "wait",
        "for"
      ],
      "sampleAnswerEn": "I will wait for you near the entrance.",
      "sampleAnswerRu": "Я подожду тебя у входа."
    }
  },
  {
    "id": "say",
    "infinitive": "say",
    "translation": "говорить, сказать",
    "acceptedTranslations": [
      "говорить",
      "сказать",
      "произносить"
    ],
    "ipa": "/seɪ/",
    "v1": "say",
    "v2": "said",
    "v3": "said",
    "v3s": "says",
    "type": "irregular",
    "category": "action_communication",
    "level": "Elementary",
    "speechText": "say. She said hello to everyone.",
    "tenseExamples": {
      "presentSimple": {
        "en": "He says hello to everyone at work.",
        "ru": "Он здоровается со всеми на работе."
      },
      "pastSimple": {
        "en": "She said that the test was clear.",
        "ru": "Она сказала, что тест был понятным."
      },
      "futureSimple": {
        "en": "I will say thank you to my mentor.",
        "ru": "Я скажу спасибо своему наставнику."
      }
    },
    "questionExample": {
      "en": "Does he say hello to everyone?",
      "ru": "Он здоровается со всеми?"
    },
    "negativeExample": {
      "en": "She does not say much during meetings.",
      "ru": "Она мало говорит на встречах."
    },
    "examples": [
      {
        "en": "He says hello to everyone at work.",
        "ru": "Он здоровается со всеми на работе.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Does he say hello to everyone?",
        "questionRu": "Он здоровается со всеми?",
        "negative": "She does not say much during meetings.",
        "negativeRu": "Она мало говорит на встречах.",
        "grammarNote": "После say обычно идёт сама фраза (say something), а адресат вводится через to (say to me)."
      },
      {
        "en": "She said that the test was clear.",
        "ru": "Она сказала, что тест был понятным.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did she say that the test was clear?",
        "questionRu": "Она сказала, что тест был понятным?",
        "negative": "He did not say anything about the delay.",
        "negativeRu": "Он ничего не сказал о задержке.",
        "grammarNote": "Неправильный глагол: say — said (/sed/) — said (/sed/)."
      },
      {
        "en": "I will say thank you to my mentor.",
        "ru": "Я скажу спасибо своему наставнику.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "What will you say at the interview?",
        "questionRu": "Что ты скажешь на собеседовании?",
        "negative": "I will not say a word about the surprise.",
        "negativeRu": "Я не скажу ни слова о сюрпризе.",
        "grammarNote": "В Future Simple: will + say."
      }
    ],
    "dialogue": {
      "contextRu": "Одногруппник спрашивает, что преподаватель сказал про экзамен.",
      "promptEn": "What did the teacher say about the exam?",
      "promptRu": "Что преподаватель сказал об экзамене?",
      "expectedKeywords": [
        "said"
      ],
      "sampleAnswerEn": "He said the exam will be next Friday.",
      "sampleAnswerRu": "Он сказал, что экзамен будет в следующую пятницу."
    }
  },
  {
    "id": "tell",
    "infinitive": "tell",
    "translation": "рассказывать, говорить кому-либо",
    "acceptedTranslations": [
      "рассказывать",
      "говорить кому-либо",
      "сказать",
      "сообщать"
    ],
    "ipa": "/tel/",
    "v1": "tell",
    "v2": "told",
    "v3": "told",
    "v3s": "tells",
    "type": "irregular",
    "category": "action_communication",
    "level": "Elementary",
    "speechText": "tell. Please tell me the truth.",
    "tenseExamples": {
      "presentSimple": {
        "en": "He tells interesting stories after work.",
        "ru": "Он рассказывает интересные истории после работы."
      },
      "pastSimple": {
        "en": "She told me about the new project.",
        "ru": "Она рассказала мне о новом проекте."
      },
      "futureSimple": {
        "en": "I will tell you the details tonight.",
        "ru": "Я расскажу тебе подробности сегодня вечером."
      }
    },
    "questionExample": {
      "en": "Does he tell interesting stories?",
      "ru": "Он рассказывает интересные истории?"
    },
    "negativeExample": {
      "en": "She never tells lies to her friends.",
      "ru": "Она никогда не говорит неправду друзьям."
    },
    "examples": [
      {
        "en": "He tells interesting stories after work.",
        "ru": "Он рассказывает интересные истории после работы.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Does he tell interesting stories?",
        "questionRu": "Он рассказывает интересные истории?",
        "negative": "She never tells lies to her friends.",
        "negativeRu": "Она никогда не говорит неправду друзьям.",
        "grammarNote": "После tell адресат ставится сразу без предлога to: tell me, tell him."
      },
      {
        "en": "She told me about the new project.",
        "ru": "Она рассказала мне о новом проекте.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she tell you about the new project?",
        "questionRu": "Она рассказала тебе о новом проекте?",
        "negative": "He did not tell anyone his plan.",
        "negativeRu": "Он никому не рассказал свой план.",
        "grammarNote": "Неправильный глагол: tell — told — told."
      },
      {
        "en": "I will tell you the details tonight.",
        "ru": "Я расскажу тебе подробности сегодня вечером.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you tell us how it works?",
        "questionRu": "Ты расскажешь нам, как это работает?",
        "negative": "I will not tell anyone your secret.",
        "negativeRu": "Я никому не расскажу твой секрет.",
        "grammarNote": "В Future Simple: will + tell."
      }
    ],
    "dialogue": {
      "contextRu": "Друг просит рассказать о твоём дне.",
      "promptEn": "Can you tell me about your day?",
      "promptRu": "Можешь рассказать мне о своём дне?",
      "expectedKeywords": [
        "tell"
      ],
      "sampleAnswerEn": "I can tell you that my day was very productive.",
      "sampleAnswerRu": "Могу сказать, что мой день был очень продуктивным."
    }
  },
  {
    "id": "speak",
    "infinitive": "speak",
    "translation": "разговаривать, говорить",
    "acceptedTranslations": [
      "разговаривать",
      "говорить",
      "выступать"
    ],
    "ipa": "/spiːk/",
    "v1": "speak",
    "v2": "spoke",
    "v3": "spoken",
    "v3s": "speaks",
    "type": "irregular",
    "category": "action_communication",
    "level": "Beginner",
    "speechText": "speak. I speak English every day.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I speak Russian and English.",
        "ru": "Я говорю по-русски и по-английски."
      },
      "pastSimple": {
        "en": "We spoke with the manager yesterday.",
        "ru": "Мы поговорили с менеджером вчера."
      },
      "futureSimple": {
        "en": "She will speak to the group tomorrow.",
        "ru": "Она выступит перед группой завтра."
      }
    },
    "questionExample": {
      "en": "Do you speak English fluently?",
      "ru": "Ты свободно говоришь по-английски?"
    },
    "negativeExample": {
      "en": "He does not speak loudly in the library.",
      "ru": "Он не говорит громко в библиотеке."
    },
    "examples": [
      {
        "en": "I speak Russian and English.",
        "ru": "Я говорю по-русски и по-английски.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you speak English fluently?",
        "questionRu": "Ты свободно говоришь по-английски?",
        "negative": "He does not speak loudly in the library.",
        "negativeRu": "Он не говорит громко в библиотеке.",
        "grammarNote": "Для владения языками используется именно speak (speak English)."
      },
      {
        "en": "We spoke with the manager yesterday.",
        "ru": "Мы поговорили с менеджером вчера.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you speak with the manager yesterday?",
        "questionRu": "Вы поговорили с менеджером вчера?",
        "negative": "I did not speak at the conference.",
        "negativeRu": "Я не выступал на конференции.",
        "grammarNote": "Неправильный глагол: speak — spoke — spoken."
      },
      {
        "en": "She will speak to the group tomorrow.",
        "ru": "Она выступит перед группой завтра.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you speak with him after lunch?",
        "questionRu": "Ты поговоришь с ним после обеда?",
        "negative": "I will not speak too fast.",
        "negativeRu": "Я не буду говорить слишком быстро.",
        "grammarNote": "В Future Simple: will + speak."
      }
    ],
    "dialogue": {
      "contextRu": "На собеседовании спрашивают, на каких языках ты говоришь.",
      "promptEn": "What languages do you speak?",
      "promptRu": "На каких языках ты говоришь?",
      "expectedKeywords": [
        "speak",
        "english"
      ],
      "sampleAnswerEn": "I speak Russian and I am learning to speak English.",
      "sampleAnswerRu": "Я говорю по-русски и учусь говорить по-английски."
    }
  },
  {
    "id": "talk",
    "infinitive": "talk",
    "translation": "беседовать",
    "acceptedTranslations": [
      "беседовать",
      "разговаривать",
      "общаться",
      "болтать"
    ],
    "ipa": "/tɔːk/",
    "v1": "talk",
    "v2": "talked",
    "v3": "talked",
    "v3s": "talks",
    "type": "regular",
    "category": "action_communication",
    "level": "Elementary",
    "speechText": "talk. We talk about our plans every evening.",
    "tenseExamples": {
      "presentSimple": {
        "en": "We often talk about sports and studies.",
        "ru": "Мы часто беседуем о спорте и учёбе."
      },
      "pastSimple": {
        "en": "I talked to my parents last night.",
        "ru": "Я беседовал с родителями вчера вечером."
      },
      "futureSimple": {
        "en": "We will talk about the details tomorrow.",
        "ru": "Мы обсудим подробности завтра."
      }
    },
    "questionExample": {
      "en": "Do you often talk with your classmates?",
      "ru": "Ты часто общаешься с одногруппниками?"
    },
    "negativeExample": {
      "en": "They do not talk during lectures.",
      "ru": "Они не разговаривают во время лекций."
    },
    "examples": [
      {
        "en": "We often talk about sports and studies.",
        "ru": "Мы часто беседуем о спорте и учёбе.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you often talk with your classmates?",
        "questionRu": "Ты часто общаешься с одногруппниками?",
        "negative": "They do not talk during lectures.",
        "negativeRu": "Они не разговаривают во время лекций.",
        "grammarNote": "Буква l в слове talk не произносится (/tɔːk/). Используется с предлогами to/with и about."
      },
      {
        "en": "I talked to my parents last night.",
        "ru": "Я беседовал с родителями вчера вечером.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you talk to your parents last night?",
        "questionRu": "Ты разговаривал с родителями вчера вечером?",
        "negative": "We did not talk about that problem yesterday.",
        "negativeRu": "Мы не обсуждали ту проблему вчера.",
        "grammarNote": "Правильный глагол: talk — talked — talked (окончание -ed читается как /t/)."
      },
      {
        "en": "We will talk about the details tomorrow.",
        "ru": "Мы обсудим подробности завтра.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you talk to the teacher after class?",
        "questionRu": "Ты поговоришь с преподавателем после пары?",
        "negative": "I will not talk while you are recording.",
        "negativeRu": "Я не буду разговаривать, пока ты записываешь.",
        "grammarNote": "В Future Simple: will + talk."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, о чём вы обычно разговариваете с одногруппниками.",
      "promptEn": "What do you usually talk about with friends?",
      "promptRu": "О чём вы обычно беседуете с друзьями?",
      "expectedKeywords": [
        "talk",
        "about"
      ],
      "sampleAnswerEn": "We usually talk about college, training, and future plans.",
      "sampleAnswerRu": "Обычно мы говорим о колледже, тренировках и планах на будущее."
    }
  },
  {
    "id": "ask",
    "infinitive": "ask",
    "translation": "спрашивать, просить",
    "acceptedTranslations": [
      "спрашивать",
      "просить",
      "спросить",
      "задавать вопрос"
    ],
    "ipa": "/ɑːsk/",
    "v1": "ask",
    "v2": "asked",
    "v3": "asked",
    "v3s": "asks",
    "type": "regular",
    "category": "action_communication",
    "level": "Elementary",
    "speechText": "ask. Always ask questions when something is unclear.",
    "tenseExamples": {
      "presentSimple": {
        "en": "Students ask questions after the lecture.",
        "ru": "Студенты задают вопросы после лекции."
      },
      "pastSimple": {
        "en": "She asked the doctor for advice.",
        "ru": "Она попросила совета у врача."
      },
      "futureSimple": {
        "en": "I will ask my mentor tomorrow morning.",
        "ru": "Я спрошу своего наставника завтра утром."
      }
    },
    "questionExample": {
      "en": "Do you ask questions when something is unclear?",
      "ru": "Ты задаёшь вопросы, когда что-то непонятно?"
    },
    "negativeExample": {
      "en": "He does not ask for help often.",
      "ru": "Он не часто просит о помощи."
    },
    "examples": [
      {
        "en": "Students ask questions after the lecture.",
        "ru": "Студенты задают вопросы после лекции.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you ask questions when something is unclear?",
        "questionRu": "Ты задаёшь вопросы, когда что-то непонятно?",
        "negative": "He does not ask for help often.",
        "negativeRu": "Он не часто просит о помощи.",
        "grammarNote": "Ask a question — задать вопрос; ask for help — попросить о помощи."
      },
      {
        "en": "She asked the doctor for advice.",
        "ru": "Она попросила совета у врача.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did she ask the doctor for advice?",
        "questionRu": "Она попросила совета у врача?",
        "negative": "They did not ask about the price.",
        "negativeRu": "Они не спросили о цене.",
        "grammarNote": "Правильный глагол: ask — asked — asked (после /k/ окончание -ed читается /t/)."
      },
      {
        "en": "I will ask my mentor tomorrow morning.",
        "ru": "Я спрошу своего наставника завтра утром.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you ask him about the schedule?",
        "questionRu": "Ты спросишь его о расписании?",
        "negative": "I will not ask unnecessary questions.",
        "negativeRu": "Я не буду задавать лишних вопросов.",
        "grammarNote": "В Future Simple: will + ask."
      }
    ],
    "dialogue": {
      "contextRu": "Коллега уточняет, спросил ли ты о сроках сдачи.",
      "promptEn": "Did you ask about the deadline?",
      "promptRu": "Ты спросил про крайний срок?",
      "expectedKeywords": [
        "asked"
      ],
      "sampleAnswerEn": "Yes, I asked the teacher after class.",
      "sampleAnswerRu": "Да, я спросил преподавателя после пары."
    }
  },
  {
    "id": "call",
    "infinitive": "call",
    "translation": "звонить, называть",
    "acceptedTranslations": [
      "звонить",
      "называть",
      "позвонить",
      "звать"
    ],
    "ipa": "/kɔːl/",
    "v1": "call",
    "v2": "called",
    "v3": "called",
    "v3s": "calls",
    "type": "regular",
    "category": "action_communication",
    "level": "Beginner",
    "speechText": "call. I call my family every weekend.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I call my mother every weekend.",
        "ru": "Я звоню маме каждые выходные."
      },
      "pastSimple": {
        "en": "They called the clinic yesterday morning.",
        "ru": "Они позвонили в клинику вчера утром."
      },
      "futureSimple": {
        "en": "I will call you back in ten minutes.",
        "ru": "Я перезвоню тебе через десять минут."
      }
    },
    "questionExample": {
      "en": "Do you call your family every weekend?",
      "ru": "Ты звонишь семье каждые выходные?"
    },
    "negativeExample": {
      "en": "He does not call during work hours.",
      "ru": "Он не звонит в рабочее время."
    },
    "examples": [
      {
        "en": "I call my mother every weekend.",
        "ru": "Я звоню маме каждые выходные.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you call your family every weekend?",
        "questionRu": "Ты звонишь семье каждые выходные?",
        "negative": "He does not call during work hours.",
        "negativeRu": "Он не звонит в рабочее время.",
        "grammarNote": "После call человек указывается без предлога: call someone."
      },
      {
        "en": "They called the clinic yesterday morning.",
        "ru": "Они позвонили в клинику вчера утром.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did they call the clinic yesterday morning?",
        "questionRu": "Они позвонили в клинику вчера утром?",
        "negative": "She did not call me back last night.",
        "negativeRu": "Она не перезвонила мне вчера вечером.",
        "grammarNote": "Правильный глагол: call — called — called."
      },
      {
        "en": "I will call you back in ten minutes.",
        "ru": "Я перезвоню тебе через десять минут.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you call me when you get home?",
        "questionRu": "Ты позвонишь мне, когда вернёшься домой?",
        "negative": "I will not call too early in the morning.",
        "negativeRu": "Я не буду звонить слишком рано утром.",
        "grammarNote": "В Future Simple: will + call."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, когда ему лучше тебе позвонить.",
      "promptEn": "When can I call you tomorrow?",
      "promptRu": "Когда я могу позвонить тебе завтра?",
      "expectedKeywords": [
        "call"
      ],
      "sampleAnswerEn": "You can call me after three in the afternoon.",
      "sampleAnswerRu": "Можешь позвонить мне после трёх дня."
    }
  },
  {
    "id": "help",
    "infinitive": "help",
    "translation": "помогать",
    "acceptedTranslations": [
      "помогать",
      "помочь"
    ],
    "ipa": "/help/",
    "v1": "help",
    "v2": "helped",
    "v3": "helped",
    "v3s": "helps",
    "type": "regular",
    "category": "action_communication",
    "level": "Beginner",
    "speechText": "help. Daily practice helps you remember words.",
    "tenseExamples": {
      "presentSimple": {
        "en": "Daily practice helps me remember verbs.",
        "ru": "Ежедневная практика помогает мне запоминать глаголы."
      },
      "pastSimple": {
        "en": "He helped his classmate with the task.",
        "ru": "Он помог одногруппнику с заданием."
      },
      "futureSimple": {
        "en": "I will help you prepare for the test.",
        "ru": "Я помогу тебе подготовиться к тесту."
      }
    },
    "questionExample": {
      "en": "Does daily practice help you remember verbs?",
      "ru": "Ежедневная практика помогает тебе запоминать глаголы?"
    },
    "negativeExample": {
      "en": "Stress does not help during an exam.",
      "ru": "Стресс не помогает на экзамене."
    },
    "examples": [
      {
        "en": "Daily practice helps me remember verbs.",
        "ru": "Ежедневная практика помогает мне запоминать глаголы.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Does daily practice help you remember verbs?",
        "questionRu": "Ежедневная практика помогает тебе запоминать глаголы?",
        "negative": "Stress does not help during an exam.",
        "negativeRu": "Стресс не помогает на экзамене.",
        "grammarNote": "После help следующий глагол можно ставить без to или с to: help me remember."
      },
      {
        "en": "He helped his classmate with the task.",
        "ru": "Он помог одногруппнику с заданием.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he help his classmate with the task?",
        "questionRu": "Он помог одногруппнику с заданием?",
        "negative": "They did not help us move the boxes.",
        "negativeRu": "Они не помогли нам перенести коробки.",
        "grammarNote": "Правильный глагол: help — helped — helped."
      },
      {
        "en": "I will help you prepare for the test.",
        "ru": "Я помогу тебе подготовиться к тесту.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you help me check this sentence?",
        "questionRu": "Ты поможешь мне проверить это предложение?",
        "negative": "Skipping practice will not help your speaking.",
        "negativeRu": "Пропуск практики не поможет твоей речи.",
        "grammarNote": "В Future Simple: will + help."
      }
    ],
    "dialogue": {
      "contextRu": "Одногруппник просит помочь с упражнением.",
      "promptEn": "Could you help me with this exercise?",
      "promptRu": "Не мог бы ты помочь мне с этим упражнением?",
      "expectedKeywords": [
        "help"
      ],
      "sampleAnswerEn": "Sure, I will help you right now.",
      "sampleAnswerRu": "Конечно, я помогу тебе прямо сейчас."
    }
  },
  {
    "id": "know",
    "infinitive": "know",
    "translation": "знать",
    "acceptedTranslations": [
      "знать",
      "быть знакомым",
      "узнать"
    ],
    "ipa": "/nəʊ/",
    "v1": "know",
    "v2": "knew",
    "v3": "known",
    "v3s": "knows",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "know. I know the right answer.",
    "tenseExamples": {
      "presentSimple": {
        "en": "She knows three foreign languages.",
        "ru": "Она знает три иностранных языка."
      },
      "pastSimple": {
        "en": "I knew the answer immediately.",
        "ru": "Я сразу знал ответ."
      },
      "futureSimple": {
        "en": "We will know the test results tomorrow.",
        "ru": "Мы узнаем результаты теста завтра."
      }
    },
    "questionExample": {
      "en": "Does she know three foreign languages?",
      "ru": "Она знает три иностранных языка?"
    },
    "negativeExample": {
      "en": "I do not know his phone number.",
      "ru": "Я не знаю его номер телефона."
    },
    "examples": [
      {
        "en": "She knows three foreign languages.",
        "ru": "Она знает три иностранных языка.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Does she know three foreign languages?",
        "questionRu": "Она знает три иностранных языка?",
        "negative": "I do not know his phone number.",
        "negativeRu": "Я не знаю его номер телефона.",
        "grammarNote": "Начальная буква k в know не произносится (/nəʊ/)."
      },
      {
        "en": "I knew the answer immediately.",
        "ru": "Я сразу знал ответ.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you know about this rule before?",
        "questionRu": "Ты знал об этом правиле раньше?",
        "negative": "They did not know where the station was.",
        "negativeRu": "Они не знали, где находится станция.",
        "grammarNote": "Неправильный глагол: know — knew (/njuː/) — known (/nəʊn/)."
      },
      {
        "en": "We will know the test results tomorrow.",
        "ru": "Мы узнаем результаты теста завтра.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you know the schedule by Friday?",
        "questionRu": "Ты будешь знать расписание к пятнице?",
        "negative": "You will not know until you try.",
        "negativeRu": "Ты не узнаешь, пока не попробуешь.",
        "grammarNote": "В Future Simple: will + know."
      }
    ],
    "dialogue": {
      "contextRu": "Преподаватель спрашивает, знаешь ли ты решение задачи.",
      "promptEn": "Do you know how to solve this task?",
      "promptRu": "Ты знаешь, как решить эту задачу?",
      "expectedKeywords": [
        "know"
      ],
      "sampleAnswerEn": "Yes, I know how to solve it step by step.",
      "sampleAnswerRu": "Да, я знаю, как решить её пошагово."
    }
  },
  {
    "id": "think",
    "infinitive": "think",
    "translation": "думать",
    "acceptedTranslations": [
      "думать",
      "считать",
      "полагать",
      "подумать"
    ],
    "ipa": "/θɪŋk/",
    "v1": "think",
    "v2": "thought",
    "v3": "thought",
    "v3s": "thinks",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "think. I think this method works well.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I think practice is very important.",
        "ru": "Я думаю, что практика очень важна."
      },
      "pastSimple": {
        "en": "He thought about the offer all evening.",
        "ru": "Он думал о предложении весь вечер."
      },
      "futureSimple": {
        "en": "I will think about your idea carefully.",
        "ru": "Я внимательно подумаю над твоей идеей."
      }
    },
    "questionExample": {
      "en": "Do you think this exercise is useful?",
      "ru": "Ты думаешь, что это упражнение полезно?"
    },
    "negativeExample": {
      "en": "I do not think this task is too hard.",
      "ru": "Я не думаю, что эта задача слишком сложная."
    },
    "examples": [
      {
        "en": "I think practice is very important.",
        "ru": "Я думаю, что практика очень важна.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you think this exercise is useful?",
        "questionRu": "Ты думаешь, что это упражнение полезно?",
        "negative": "I do not think this task is too hard.",
        "negativeRu": "Я не думаю, что эта задача слишком сложная.",
        "grammarNote": "Для выражения мнения (think = считать) используется Present Simple."
      },
      {
        "en": "He thought about the offer all evening.",
        "ru": "Он думал о предложении весь вечер.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did he think about the offer all evening?",
        "questionRu": "Он думал о предложении весь вечер?",
        "negative": "She did not think it would rain today.",
        "negativeRu": "Она не думала, что сегодня пойдёт дождь.",
        "grammarNote": "Неправильный глагол: think — thought (/θɔːt/) — thought."
      },
      {
        "en": "I will think about your idea carefully.",
        "ru": "Я внимательно подумаю над твоей идеей.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you think about joining our group?",
        "questionRu": "Ты подумаешь о том, чтобы присоединиться к нашей группе?",
        "negative": "We will not think twice about helping.",
        "negativeRu": "Мы не будем долго раздумывать, чтобы помочь.",
        "grammarNote": "В значении «думать о чём-то» используется предлог about."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает твоё мнение об онлайн-обучении.",
      "promptEn": "What do you think about online learning?",
      "promptRu": "Что ты думаешь об онлайн-обучении?",
      "expectedKeywords": [
        "think"
      ],
      "sampleAnswerEn": "I think online learning is effective when you practice daily.",
      "sampleAnswerRu": "Я думаю, что онлайн-обучение эффективно при ежедневной практике."
    }
  },
  {
    "id": "understand",
    "infinitive": "understand",
    "translation": "понимать",
    "acceptedTranslations": [
      "понимать",
      "понять",
      "разбираться"
    ],
    "ipa": "/ˌʌn.dəˈstænd/",
    "v1": "understand",
    "v2": "understood",
    "v3": "understood",
    "v3s": "understands",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Pre-Intermediate",
    "speechText": "understand. Now I understand how this rule works.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I understand the main grammar rules.",
        "ru": "Я понимаю основные правила грамматики."
      },
      "pastSimple": {
        "en": "They understood the task immediately.",
        "ru": "Они сразу поняли задание."
      },
      "futureSimple": {
        "en": "You will understand native speakers better soon.",
        "ru": "Скоро ты будешь лучше понимать носителей языка."
      }
    },
    "questionExample": {
      "en": "Do you understand this explanation?",
      "ru": "Ты понимаешь это объяснение?"
    },
    "negativeExample": {
      "en": "He does not understand fast speech yet.",
      "ru": "Он пока не понимает быструю речь."
    },
    "examples": [
      {
        "en": "I understand the main grammar rules.",
        "ru": "Я понимаю основные правила грамматики.",
        "tense": "Present Simple",
        "level": "Pre-Intermediate",
        "question": "Do you understand this explanation?",
        "questionRu": "Ты понимаешь это объяснение?",
        "negative": "He does not understand fast speech yet.",
        "negativeRu": "Он пока не понимает быструю речь.",
        "grammarNote": "Understand — глагол состояния, обычно используется в Simple, а не Continuous."
      },
      {
        "en": "They understood the task immediately.",
        "ru": "Они сразу поняли задание.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did they understand the task immediately?",
        "questionRu": "Они сразу поняли задание?",
        "negative": "I did not understand the last sentence.",
        "negativeRu": "Я не понял последнее предложение.",
        "grammarNote": "Неправильный глагол: understand — understood — understood."
      },
      {
        "en": "You will understand native speakers better soon.",
        "ru": "Скоро ты будешь лучше понимать носителей языка.",
        "tense": "Future Simple",
        "level": "Intermediate",
        "question": "Will she understand the instructions without help?",
        "questionRu": "Поймёт ли она инструкции без помощи?",
        "negative": "People will not understand if you mumble.",
        "negativeRu": "Люди не поймут, если ты будешь говорить невнятно.",
        "grammarNote": "В Future Simple: will + understand."
      }
    ],
    "dialogue": {
      "contextRu": "Преподаватель проверяет, понятно ли правило.",
      "promptEn": "Do you understand how to use this tense?",
      "promptRu": "Ты понимаешь, как использовать это время?",
      "expectedKeywords": [
        "understand"
      ],
      "sampleAnswerEn": "Yes, I understand the rule clearly now.",
      "sampleAnswerRu": "Да, теперь я ясно понимаю это правило."
    }
  },
  {
    "id": "remember",
    "infinitive": "remember",
    "translation": "помнить",
    "acceptedTranslations": [
      "помнить",
      "запоминать",
      "вспомнить"
    ],
    "ipa": "/rɪˈmem.bər/",
    "v1": "remember",
    "v2": "remembered",
    "v3": "remembered",
    "v3s": "remembers",
    "type": "regular",
    "category": "mind_daily",
    "level": "Pre-Intermediate",
    "speechText": "remember. Repetition helps you remember verbs.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I remember all forms of this verb.",
        "ru": "Я помню все формы этого глагола."
      },
      "pastSimple": {
        "en": "She remembered to bring her workbook.",
        "ru": "Она не забыла принести рабочую тетрадь."
      },
      "futureSimple": {
        "en": "You will remember these verbs after practice.",
        "ru": "Ты запомнишь эти глаголы после практики."
      }
    },
    "questionExample": {
      "en": "Do you remember her name?",
      "ru": "Ты помнишь её имя?"
    },
    "negativeExample": {
      "en": "I do not remember that word yet.",
      "ru": "Я пока не помню это слово."
    },
    "examples": [
      {
        "en": "I remember all forms of this verb.",
        "ru": "Я помню все формы этого глагола.",
        "tense": "Present Simple",
        "level": "Pre-Intermediate",
        "question": "Do you remember her name?",
        "questionRu": "Ты помнишь её имя?",
        "negative": "I do not remember that word yet.",
        "negativeRu": "Я пока не помню это слово.",
        "grammarNote": "Правильный глагол: remember — remembered — remembered."
      },
      {
        "en": "She remembered to bring her workbook.",
        "ru": "Она не забыла принести рабочую тетрадь.",
        "tense": "Past Simple",
        "level": "Intermediate",
        "question": "Did she remember to send the email?",
        "questionRu": "Она не забыла отправить письмо?",
        "negative": "He did not remember the exact date.",
        "negativeRu": "Он не вспомнил точную дату.",
        "grammarNote": "Remember + to V1 означает «не забыть сделать что-то важное»."
      },
      {
        "en": "You will remember these verbs after practice.",
        "ru": "Ты запомнишь эти глаголы после практики.",
        "tense": "Future Simple",
        "level": "Intermediate",
        "question": "Will you remember to review weak words?",
        "questionRu": "Ты не забудешь повторить слабые слова?",
        "negative": "I will not remember every detail without notes.",
        "negativeRu": "Я не запомню каждую деталь без заметок.",
        "grammarNote": "В Future Simple: will + remember."
      }
    ],
    "dialogue": {
      "contextRu": "Собеседник спрашивает, как ты запоминаешь новые слова.",
      "promptEn": "How do you remember new English words?",
      "promptRu": "Как ты запоминаешь новые английские слова?",
      "expectedKeywords": [
        "remember"
      ],
      "sampleAnswerEn": "I remember them by building real sentences.",
      "sampleAnswerRu": "Я запоминаю их, составляя реальные предложения."
    }
  },
  {
    "id": "forget",
    "infinitive": "forget",
    "translation": "забывать",
    "acceptedTranslations": [
      "забывать",
      "забыть"
    ],
    "ipa": "/fəˈɡet/",
    "v1": "forget",
    "v2": "forgot",
    "v3": "forgotten",
    "v3s": "forgets",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Pre-Intermediate",
    "speechText": "forget. Do not forget to review weak words.",
    "tenseExamples": {
      "presentSimple": {
        "en": "People often forget words without practice.",
        "ru": "Люди часто забывают слова без практики."
      },
      "pastSimple": {
        "en": "He forgot his keys at home yesterday.",
        "ru": "Он забыл ключи дома вчера."
      },
      "futureSimple": {
        "en": "You will forget the rule if you never use it.",
        "ru": "Ты забудешь правило, если никогда не будешь его применять."
      }
    },
    "questionExample": {
      "en": "Do you often forget irregular forms?",
      "ru": "Ты часто забываешь неправильные формы?"
    },
    "negativeExample": {
      "en": "I never forget my daily English goal.",
      "ru": "Я никогда не забываю свою ежедневную цель по английскому."
    },
    "examples": [
      {
        "en": "People often forget words without practice.",
        "ru": "Люди часто забывают слова без практики.",
        "tense": "Present Simple",
        "level": "Pre-Intermediate",
        "question": "Do you often forget irregular forms?",
        "questionRu": "Ты часто забываешь неправильные формы?",
        "negative": "I never forget my daily English goal.",
        "negativeRu": "Я никогда не забываю свою ежедневную цель по английскому.",
        "grammarNote": "Формы: forget — forgot — forgotten."
      },
      {
        "en": "He forgot his keys at home yesterday.",
        "ru": "Он забыл ключи дома вчера.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did he forget his keys at home yesterday?",
        "questionRu": "Он забыл ключи дома вчера?",
        "negative": "She did not forget about our meeting.",
        "negativeRu": "Она не забыла о нашей встрече.",
        "grammarNote": "В Past Simple используется forgot; после did возвращается forget."
      },
      {
        "en": "You will forget the rule if you never use it.",
        "ru": "Ты забудешь правило, если никогда не будешь его применять.",
        "tense": "Future Simple",
        "level": "Intermediate",
        "question": "Will you forget this phrase tomorrow?",
        "questionRu": "Ты забудешь эту фразу завтра?",
        "negative": "I will not forget to save my progress.",
        "negativeRu": "Я не забуду сохранить свой прогресс.",
        "grammarNote": "В Future Simple: will + forget."
      }
    ],
    "dialogue": {
      "contextRu": "Друг уточняет, не забыл ли ты о завтрашней встрече.",
      "promptEn": "Did you forget about our meeting tomorrow?",
      "promptRu": "Ты не забыл о нашей завтрашней встрече?",
      "expectedKeywords": [
        "forget"
      ],
      "sampleAnswerEn": "No, I did not forget about our meeting.",
      "sampleAnswerRu": "Нет, я не забыл о нашей встрече."
    }
  },
  {
    "id": "want",
    "infinitive": "want",
    "translation": "хотеть",
    "acceptedTranslations": [
      "хотеть",
      "желать"
    ],
    "ipa": "/wɒnt/",
    "v1": "want",
    "v2": "wanted",
    "v3": "wanted",
    "v3s": "wants",
    "type": "regular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "want. I want to speak English confidently.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I want to improve my English.",
        "ru": "Я хочу улучшить свой английский."
      },
      "pastSimple": {
        "en": "He wanted to buy a new smartphone.",
        "ru": "Он хотел купить новый смартфон."
      },
      "futureSimple": {
        "en": "You will want to review these cards again.",
        "ru": "Ты захочешь повторить эти карточки снова."
      }
    },
    "questionExample": {
      "en": "Do you want to improve your English?",
      "ru": "Ты хочешь улучшить свой английский?"
    },
    "negativeExample": {
      "en": "I do not want to miss the training.",
      "ru": "Я не хочу пропускать тренировку."
    },
    "examples": [
      {
        "en": "I want to improve my English.",
        "ru": "Я хочу улучшить свой английский.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you want to improve your English?",
        "questionRu": "Ты хочешь улучшить свой английский?",
        "negative": "I do not want to miss the training.",
        "negativeRu": "Я не хочу пропускать тренировку.",
        "grammarNote": "После want второй глагол ставится с частицей to (want to + V1)."
      },
      {
        "en": "He wanted to buy a new smartphone.",
        "ru": "Он хотел купить новый смартфон.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he want to buy a new smartphone?",
        "questionRu": "Он хотел купить новый смартфон?",
        "negative": "She did not want to waste time.",
        "negativeRu": "Она не хотела тратить время впустую.",
        "grammarNote": "Правильный глагол: want — wanted — wanted (после /t/ читается /ɪd/)."
      },
      {
        "en": "You will want to review these cards again.",
        "ru": "Ты захочешь повторить эти карточки снова.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will they want to join our study session?",
        "questionRu": "Захотят ли они присоединиться к нашему занятию?",
        "negative": "You will not want to stop once you see progress.",
        "negativeRu": "Ты не захочешь останавливаться, когда увидишь прогресс.",
        "grammarNote": "В Future Simple: will + want."
      }
    ],
    "dialogue": {
      "contextRu": "Преподаватель спрашивает о твоей цели в английском.",
      "promptEn": "Why do you want to learn English?",
      "promptRu": "Почему ты хочешь выучить английский?",
      "expectedKeywords": [
        "want",
        "to"
      ],
      "sampleAnswerEn": "I want to speak fluently and read professional articles.",
      "sampleAnswerRu": "Я хочу свободно говорить и читать профессиональные статьи."
    }
  },
  {
    "id": "need",
    "infinitive": "need",
    "translation": "нуждаться, быть необходимым",
    "acceptedTranslations": [
      "нуждаться",
      "быть необходимым",
      "нужно",
      "требоваться"
    ],
    "ipa": "/niːd/",
    "v1": "need",
    "v2": "needed",
    "v3": "needed",
    "v3s": "needs",
    "type": "regular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "need. We need regular practice to grow.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I need more speaking practice.",
        "ru": "Мне нужно больше разговорной практики."
      },
      "pastSimple": {
        "en": "She needed extra time for the project.",
        "ru": "Ей понадобилось дополнительное время на проект."
      },
      "futureSimple": {
        "en": "You will need a microphone for voice recording.",
        "ru": "Тебе понадобится микрофон для записи голоса."
      }
    },
    "questionExample": {
      "en": "Do you need help with this task?",
      "ru": "Тебе нужна помощь с этой задачей?"
    },
    "negativeExample": {
      "en": "We do not need expensive apps to learn.",
      "ru": "Нам не нужны дорогие приложения для обучения."
    },
    "examples": [
      {
        "en": "I need more speaking practice.",
        "ru": "Мне нужно больше разговорной практики.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you need help with this task?",
        "questionRu": "Тебе нужна помощь с этой задачей?",
        "negative": "We do not need expensive apps to learn.",
        "negativeRu": "Нам не нужны дорогие приложения для обучения.",
        "grammarNote": "Смысловой глагол need строится через do/does и требует to перед следующим глаголом (need to study)."
      },
      {
        "en": "She needed extra time for the project.",
        "ru": "Ей понадобилось дополнительное время на проект.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she need extra time for the project?",
        "questionRu": "Ей понадобилось дополнительное время на проект?",
        "negative": "I did not need a dictionary for this text.",
        "negativeRu": "Мне не понадобился словарь для этого текста.",
        "grammarNote": "Правильный глагол: need — needed — needed."
      },
      {
        "en": "You will need a microphone for voice recording.",
        "ru": "Тебе понадобится микрофон для записи голоса.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will we need our workbooks tomorrow?",
        "questionRu": "Понадобятся ли нам рабочие тетради завтра?",
        "negative": "They will not need any extra equipment.",
        "negativeRu": "Им не понадобится дополнительное оборудование.",
        "grammarNote": "В Future Simple: will + need."
      }
    ],
    "dialogue": {
      "contextRu": "Наставник спрашивает, что тебе нужно для подготовки к экзамену.",
      "promptEn": "What do you need to prepare for the exam?",
      "promptRu": "Что тебе нужно для подготовки к экзамену?",
      "expectedKeywords": [
        "need"
      ],
      "sampleAnswerEn": "I need two quiet hours and my notes.",
      "sampleAnswerRu": "Мне нужны два тихих часа и мои конспекты."
    }
  },
  {
    "id": "like",
    "infinitive": "like",
    "translation": "нравиться, любить",
    "acceptedTranslations": [
      "нравиться",
      "любить"
    ],
    "ipa": "/laɪk/",
    "v1": "like",
    "v2": "liked",
    "v3": "liked",
    "v3s": "likes",
    "type": "regular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "like. I like black tea with lemon.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I like black tea with lemon.",
        "ru": "Мне нравится чёрный чай с лимоном."
      },
      "pastSimple": {
        "en": "We liked the new format of the course.",
        "ru": "Нам понравился новый формат курса."
      },
      "futureSimple": {
        "en": "You will like how clear this interface is.",
        "ru": "Тебе понравится, насколько понятен этот интерфейс."
      }
    },
    "questionExample": {
      "en": "Do you like black tea with lemon?",
      "ru": "Тебе нравится чёрный чай с лимоном?"
    },
    "negativeExample": {
      "en": "He does not like cold weather.",
      "ru": "Ему не нравится холодная погода."
    },
    "examples": [
      {
        "en": "I like black tea with lemon.",
        "ru": "Мне нравится чёрный чай с лимоном.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you like black tea with lemon?",
        "questionRu": "Тебе нравится чёрный чай с лимоном?",
        "negative": "He does not like cold weather.",
        "negativeRu": "Ему не нравится холодная погода.",
        "grammarNote": "В английском подлежащее — тот, кому нравится (I like), а не предмет."
      },
      {
        "en": "We liked the new format of the course.",
        "ru": "Нам понравился новый формат курса.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you like the new format of the course?",
        "questionRu": "Вам понравился новый формат курса?",
        "negative": "She did not like the noisy cafe.",
        "negativeRu": "Ей не понравилось шумное кафе.",
        "grammarNote": "Правильный глагол: like — liked — liked."
      },
      {
        "en": "You will like how clear this interface is.",
        "ru": "Тебе понравится, насколько понятен этот интерфейс.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will they like this idea?",
        "questionRu": "Понравится ли им эта идея?",
        "negative": "He will not like being late.",
        "negativeRu": "Ему не понравится опаздывать.",
        "grammarNote": "В Future Simple: will + like."
      }
    ],
    "dialogue": {
      "contextRu": "Знакомый спрашивает, какая музыка тебе нравится.",
      "promptEn": "What kind of music do you like?",
      "promptRu": "Какую музыку ты любишь?",
      "expectedKeywords": [
        "like"
      ],
      "sampleAnswerEn": "I like energetic music when I train.",
      "sampleAnswerRu": "Мне нравится энергичная музыка во время тренировок."
    }
  },
  {
    "id": "see",
    "infinitive": "see",
    "translation": "видеть",
    "acceptedTranslations": [
      "видеть",
      "увидеть",
      "понимать"
    ],
    "ipa": "/siː/",
    "v1": "see",
    "v2": "saw",
    "v3": "seen",
    "v3s": "sees",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "see. I see my progress clearly now.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I see the difference clearly now.",
        "ru": "Теперь я ясно вижу разницу."
      },
      "pastSimple": {
        "en": "We saw our classmate near the station.",
        "ru": "Мы видели нашего одногруппника возле станции."
      },
      "futureSimple": {
        "en": "I will see you tomorrow at seven.",
        "ru": "Увидимся завтра в семь."
      }
    },
    "questionExample": {
      "en": "Do you see the mistake in this line?",
      "ru": "Ты видишь ошибку в этой строке?"
    },
    "negativeExample": {
      "en": "I do not see my keys on the desk.",
      "ru": "Я не вижу своих ключей на столе."
    },
    "examples": [
      {
        "en": "I see the difference clearly now.",
        "ru": "Теперь я ясно вижу разницу.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you see the mistake in this line?",
        "questionRu": "Ты видишь ошибку в этой строке?",
        "negative": "I do not see my keys on the desk.",
        "negativeRu": "Я не вижу своих ключей на столе.",
        "grammarNote": "See означает сам факт зрительного восприятия (непроизвольно), в отличие от look."
      },
      {
        "en": "We saw our classmate near the station.",
        "ru": "Мы видели нашего одногруппника возле станции.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you see Alex at the gym yesterday?",
        "questionRu": "Ты видел Алекса в спортзале вчера?",
        "negative": "She did not see the sign on the door.",
        "negativeRu": "Она не увидела табличку на двери.",
        "grammarNote": "Неправильный глагол: see — saw (/sɔː/) — seen."
      },
      {
        "en": "I will see you tomorrow at seven.",
        "ru": "Увидимся завтра в семь.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you see the doctor next week?",
        "questionRu": "Ты пойдёшь на приём к врачу на следующей неделе?",
        "negative": "We will not see results without consistency.",
        "negativeRu": "Мы не увидим результатов без системности.",
        "grammarNote": "В Future Simple: will + see."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, видел ли ты его вчера.",
      "promptEn": "Did you see Alex at the gym yesterday?",
      "promptRu": "Ты видел Алекса в спортзале вчера?",
      "expectedKeywords": [
        "saw"
      ],
      "sampleAnswerEn": "Yes, I saw him there in the evening.",
      "sampleAnswerRu": "Да, я видел его там вечером."
    }
  },
  {
    "id": "look",
    "infinitive": "look",
    "translation": "смотреть",
    "acceptedTranslations": [
      "смотреть",
      "взглянуть",
      "выглядеть"
    ],
    "ipa": "/lʊk/",
    "v1": "look",
    "v2": "looked",
    "v3": "looked",
    "v3s": "looks",
    "type": "regular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "look. Look at the screen carefully.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I look at my goals every morning.",
        "ru": "Я смотрю на свои цели каждое утро."
      },
      "pastSimple": {
        "en": "She looked closely at the model.",
        "ru": "Она внимательно посмотрела на модель."
      },
      "futureSimple": {
        "en": "I will look for a better solution tonight.",
        "ru": "Я поищу более хорошее решение сегодня вечером."
      }
    },
    "questionExample": {
      "en": "Do you look at the examples before testing?",
      "ru": "Ты смотришь на примеры перед тестом?"
    },
    "negativeExample": {
      "en": "He does not look tired after work.",
      "ru": "Он не выглядит уставшим после работы."
    },
    "examples": [
      {
        "en": "I look at my goals every morning.",
        "ru": "Я смотрю на свои цели каждое утро.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you look at the examples before testing?",
        "questionRu": "Ты смотришь на примеры перед тестом?",
        "negative": "He does not look tired after work.",
        "negativeRu": "Он не выглядит уставшим после работы.",
        "grammarNote": "Чтобы сказать «смотреть на что-то», нужен предлог at: look at the board."
      },
      {
        "en": "She looked closely at the model.",
        "ru": "Она внимательно посмотрела на модель.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she look at the new schedule?",
        "questionRu": "Она посмотрела на новое расписание?",
        "negative": "They did not look back after deciding.",
        "negativeRu": "Они не оглядывались назад после решения.",
        "grammarNote": "Правильный глагол: look — looked — looked (окончание -ed читается как /t/)."
      },
      {
        "en": "I will look for a better solution tonight.",
        "ru": "Я поищу более хорошее решение сегодня вечером.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you look at my draft later?",
        "questionRu": "Ты посмотришь мой черновик позже?",
        "negative": "It will not look crowded with clean spacing.",
        "negativeRu": "С чистыми отступами это не будет выглядеть перегруженным.",
        "grammarNote": "Фразовый глагол look for означает «искать»."
      }
    ],
    "dialogue": {
      "contextRu": "Коллега просит взглянуть на его презентацию.",
      "promptEn": "Can you look at my slides after class?",
      "promptRu": "Можешь посмотреть на мои слайды после пары?",
      "expectedKeywords": [
        "look",
        "at"
      ],
      "sampleAnswerEn": "Yes, I will look at them right after class.",
      "sampleAnswerRu": "Да, я посмотрю их сразу после пары."
    }
  },
  {
    "id": "hear",
    "infinitive": "hear",
    "translation": "слышать",
    "acceptedTranslations": [
      "слышать",
      "услышать"
    ],
    "ipa": "/hɪər/",
    "v1": "hear",
    "v2": "heard",
    "v3": "heard",
    "v3s": "hears",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Elementary",
    "speechText": "hear. I hear the speaker clearly.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I hear the audio clearly now.",
        "ru": "Сейчас я чётко слышу аудио."
      },
      "pastSimple": {
        "en": "I heard great news this morning.",
        "ru": "Я услышал отличные новости сегодня утром."
      },
      "futureSimple": {
        "en": "You will hear the difference after practice.",
        "ru": "Ты услышишь разницу после практики."
      }
    },
    "questionExample": {
      "en": "Do you hear that sound outside?",
      "ru": "Ты слышишь этот звук снаружи?"
    },
    "negativeExample": {
      "en": "She does not hear well in noisy rooms.",
      "ru": "Она плохо слышит в шумных помещениях."
    },
    "examples": [
      {
        "en": "I hear the audio clearly now.",
        "ru": "Сейчас я чётко слышу аудио.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you hear that sound outside?",
        "questionRu": "Ты слышишь этот звук снаружи?",
        "negative": "She does not hear well in noisy rooms.",
        "negativeRu": "Она плохо слышит в шумных помещениях.",
        "grammarNote": "Hear — непроизвольное восприятие звука (в отличие от осознанного listen)."
      },
      {
        "en": "I heard great news this morning.",
        "ru": "Я услышал отличные новости сегодня утром.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did you hear what the teacher said?",
        "questionRu": "Ты слышал, что сказал преподаватель?",
        "negative": "We did not hear the alarm clock.",
        "negativeRu": "Мы не услышали будильник.",
        "grammarNote": "Неправильный глагол: hear — heard (/hɜːd/) — heard (/hɜːd/)."
      },
      {
        "en": "You will hear the difference after practice.",
        "ru": "Ты услышишь разницу после практики.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will we hear from them before Friday?",
        "questionRu": "Мы получим от них вести до пятницы?",
        "negative": "They will not hear us from that distance.",
        "negativeRu": "Они не услышат нас с такого расстояния.",
        "grammarNote": "В Future Simple: will + hear."
      }
    ],
    "dialogue": {
      "contextRu": "Собеседник проверяет качество звука.",
      "promptEn": "Can you hear me clearly right now?",
      "promptRu": "Ты меня сейчас хорошо слышишь?",
      "expectedKeywords": [
        "hear"
      ],
      "sampleAnswerEn": "Yes, I can hear you very clearly.",
      "sampleAnswerRu": "Да, я слышу тебя очень хорошо."
    }
  },
  {
    "id": "listen",
    "infinitive": "listen",
    "translation": "слушать",
    "acceptedTranslations": [
      "слушать",
      "прислушиваться"
    ],
    "ipa": "/ˈlɪs.ən/",
    "v1": "listen",
    "v2": "listened",
    "v3": "listened",
    "v3s": "listens",
    "type": "regular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "listen. I listen to English podcasts every day.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I listen to podcasts on the bus.",
        "ru": "Я слушаю подкасты в автобусе."
      },
      "pastSimple": {
        "en": "She listened carefully to the speaker.",
        "ru": "Она внимательно выслушала диктора."
      },
      "futureSimple": {
        "en": "I will listen to this dialogue again tonight.",
        "ru": "Я прослушаю этот диалог ещё раз сегодня вечером."
      }
    },
    "questionExample": {
      "en": "Do you listen to English audio every day?",
      "ru": "Ты слушаешь английское аудио каждый день?"
    },
    "negativeExample": {
      "en": "He does not listen to loud music at night.",
      "ru": "Он не слушает громкую музыку ночью."
    },
    "examples": [
      {
        "en": "I listen to podcasts on the bus.",
        "ru": "Я слушаю подкасты в автобусе.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you listen to English audio every day?",
        "questionRu": "Ты слушаешь английское аудио каждый день?",
        "negative": "He does not listen to loud music at night.",
        "negativeRu": "Он не слушает громкую музыку ночью.",
        "grammarNote": "Перед объектом прослушивания обязателен предлог to (listen to music); буква t не произносится."
      },
      {
        "en": "She listened carefully to the speaker.",
        "ru": "Она внимательно выслушала диктора.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you listen to the whole recording?",
        "questionRu": "Ты прослушал всю запись?",
        "negative": "They did not listen to the instructions.",
        "negativeRu": "Они не прислушались к инструкциям.",
        "grammarNote": "Правильный глагол: listen — listened — listened."
      },
      {
        "en": "I will listen to this dialogue again tonight.",
        "ru": "Я прослушаю этот диалог ещё раз сегодня вечером.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you listen to my recording?",
        "questionRu": "Ты послушаешь мою запись?",
        "negative": "We will not listen to distractions while studying.",
        "negativeRu": "Мы не будем отвлекаться во время учёбы.",
        "grammarNote": "В Future Simple: will + listen."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, что ты слушаешь по дороге на учёбу.",
      "promptEn": "What do you listen to on your way to college?",
      "promptRu": "Что ты слушаешь по дороге в колледж?",
      "expectedKeywords": [
        "listen",
        "to"
      ],
      "sampleAnswerEn": "I listen to music and short English dialogues.",
      "sampleAnswerRu": "Я слушаю музыку и короткие английские диалоги."
    }
  },
  {
    "id": "feel",
    "infinitive": "feel",
    "translation": "чувствовать",
    "acceptedTranslations": [
      "чувствовать",
      "ощущать",
      "чувствовать себя"
    ],
    "ipa": "/fiːl/",
    "v1": "feel",
    "v2": "felt",
    "v3": "felt",
    "v3s": "feels",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Elementary",
    "speechText": "feel. I feel confident before the test.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I feel energetic after training.",
        "ru": "Я чувствую себя энергичным после тренировки."
      },
      "pastSimple": {
        "en": "She felt proud of her progress.",
        "ru": "Она почувствовала гордость за свой прогресс."
      },
      "futureSimple": {
        "en": "You will feel much more confident in a month.",
        "ru": "Через месяц ты будешь чувствовать себя намного увереннее."
      }
    },
    "questionExample": {
      "en": "Do you feel ready for the exam?",
      "ru": "Ты чувствуешь себя готовым к экзамену?"
    },
    "negativeExample": {
      "en": "He does not feel tired today.",
      "ru": "Он не чувствует усталости сегодня."
    },
    "examples": [
      {
        "en": "I feel energetic after training.",
        "ru": "Я чувствую себя энергичным после тренировки.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you feel ready for the exam?",
        "questionRu": "Ты чувствуешь себя готовым к экзамену?",
        "negative": "He does not feel tired today.",
        "negativeRu": "Он не чувствует усталости сегодня.",
        "grammarNote": "После feel ставится прилагательное (feel good, feel confident), без возвратного «себя»."
      },
      {
        "en": "She felt proud of her progress.",
        "ru": "Она почувствовала гордость за свой прогресс.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did you feel nervous before speaking?",
        "questionRu": "Ты нервничал перед выступлением?",
        "negative": "I did not feel well yesterday evening.",
        "negativeRu": "Я неважно чувствовал себя вчера вечером.",
        "grammarNote": "Неправильный глагол: feel — felt — felt."
      },
      {
        "en": "You will feel much more confident in a month.",
        "ru": "Через месяц ты будешь чувствовать себя намного увереннее.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you feel better after some rest?",
        "questionRu": "Ты почувствуешь себя лучше после отдыха?",
        "negative": "It will not feel difficult after regular practice.",
        "negativeRu": "После регулярной практики это не будет казаться сложным.",
        "grammarNote": "В Future Simple: will + feel."
      }
    ],
    "dialogue": {
      "contextRu": "Тренер спрашивает, как ты чувствуешь себя после занятия.",
      "promptEn": "How do you feel after today's workout?",
      "promptRu": "Как ты чувствуешь себя после сегодняшней тренировки?",
      "expectedKeywords": [
        "feel"
      ],
      "sampleAnswerEn": "I feel tired, but very strong.",
      "sampleAnswerRu": "Я чувствую усталость, но и прилив сил."
    }
  },
  {
    "id": "work",
    "infinitive": "work",
    "translation": "работать",
    "acceptedTranslations": [
      "работать",
      "трудиться",
      "функционировать"
    ],
    "ipa": "/wɜːk/",
    "v1": "work",
    "v2": "worked",
    "v3": "worked",
    "v3s": "works",
    "type": "regular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "work. He works in a modern laboratory.",
    "tenseExamples": {
      "presentSimple": {
        "en": "He works in a modern laboratory.",
        "ru": "Он работает в современной лаборатории."
      },
      "pastSimple": {
        "en": "We worked hard on this project last week.",
        "ru": "Мы усердно работали над этим проектом на прошлой неделе."
      },
      "futureSimple": {
        "en": "This system will work on phones and laptops.",
        "ru": "Эта система будет работать на телефонах и ноутбуках."
      }
    },
    "questionExample": {
      "en": "Does he work on Saturdays?",
      "ru": "Он работает по субботам?"
    },
    "negativeExample": {
      "en": "This button does not work without internet.",
      "ru": "Эта кнопка не работает без интернета."
    },
    "examples": [
      {
        "en": "He works in a modern laboratory.",
        "ru": "Он работает в современной лаборатории.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Does he work on Saturdays?",
        "questionRu": "Он работает по субботам?",
        "negative": "This button does not work without internet.",
        "negativeRu": "Эта кнопка не работает без интернета.",
        "grammarNote": "Правильный глагол: work — worked — worked."
      },
      {
        "en": "We worked hard on this project last week.",
        "ru": "Мы усердно работали над этим проектом на прошлой неделе.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you work late yesterday?",
        "questionRu": "Ты работал допоздна вчера?",
        "negative": "I did not work on Sunday.",
        "negativeRu": "Я не работал в воскресенье.",
        "grammarNote": "После /k/ окончание -ed в worked произносится как /t/."
      },
      {
        "en": "This system will work on phones and laptops.",
        "ru": "Эта система будет работать на телефонах и ноутбуках.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you work part-time next semester?",
        "questionRu": "Ты будешь подрабатывать в следующем семестре?",
        "negative": "The plan will not work without discipline.",
        "negativeRu": "План не сработает без дисциплины.",
        "grammarNote": "В Future Simple: will + work."
      }
    ],
    "dialogue": {
      "contextRu": "Знакомый спрашивает, где ты сейчас работаешь.",
      "promptEn": "Where do you work right now?",
      "promptRu": "Где ты сейчас работаешь?",
      "expectedKeywords": [
        "work"
      ],
      "sampleAnswerEn": "I work part-time in a dental laboratory.",
      "sampleAnswerRu": "Я подрабатываю в зуботехнической лаборатории."
    }
  },
  {
    "id": "live",
    "infinitive": "live",
    "translation": "жить",
    "acceptedTranslations": [
      "жить",
      "проживать"
    ],
    "ipa": "/lɪv/",
    "v1": "live",
    "v2": "lived",
    "v3": "lived",
    "v3s": "lives",
    "type": "regular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "live. I live in a quiet studio apartment.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I live in a cozy studio apartment.",
        "ru": "Я живу в уютной квартире-студии."
      },
      "pastSimple": {
        "en": "We lived near the park two years ago.",
        "ru": "Мы жили рядом с парком два года назад."
      },
      "futureSimple": {
        "en": "She will live closer to the university next year.",
        "ru": "В следующем году она будет жить ближе к университету."
      }
    },
    "questionExample": {
      "en": "Do you live near the city center?",
      "ru": "Ты живёшь рядом с центром города?"
    },
    "negativeExample": {
      "en": "They do not live far from the college.",
      "ru": "Они живут недалеко от колледжа."
    },
    "examples": [
      {
        "en": "I live in a cozy studio apartment.",
        "ru": "Я живу в уютной квартире-студии.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you live near the city center?",
        "questionRu": "Ты живёшь рядом с центром города?",
        "negative": "They do not live far from the college.",
        "negativeRu": "Они живут недалеко от колледжа.",
        "grammarNote": "Глагол live читается с коротким /ɪ/ (/lɪv/)."
      },
      {
        "en": "We lived near the park two years ago.",
        "ru": "Мы жили рядом с парком два года назад.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you live in another city before?",
        "questionRu": "Ты жил в другом городе раньше?",
        "negative": "He did not live alone during school.",
        "negativeRu": "Он не жил один во время учёбы в школе.",
        "grammarNote": "Правильный глагол: live — lived — lived."
      },
      {
        "en": "She will live closer to the university next year.",
        "ru": "В следующем году она будет жить ближе к университету.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you live in Kazan after graduation?",
        "questionRu": "Ты будешь жить в Казани после выпуска?",
        "negative": "We will not live in the past.",
        "negativeRu": "Мы не будем жить прошлым.",
        "grammarNote": "В Future Simple: will + live."
      }
    ],
    "dialogue": {
      "contextRu": "Новый знакомый спрашивает, где ты живёшь.",
      "promptEn": "Where do you live?",
      "promptRu": "Где ты живёшь?",
      "expectedKeywords": [
        "live",
        "in"
      ],
      "sampleAnswerEn": "I live in a studio apartment near the center.",
      "sampleAnswerRu": "Я живу в студии недалеко от центра."
    }
  },
  {
    "id": "eat",
    "infinitive": "eat",
    "translation": "есть",
    "acceptedTranslations": [
      "есть",
      "кушать",
      "съесть",
      "питаться"
    ],
    "ipa": "/iːt/",
    "v1": "eat",
    "v2": "ate",
    "v3": "eaten",
    "v3s": "eats",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "eat. I eat healthy food every day.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I eat healthy food every day.",
        "ru": "Я ем здоровую еду каждый день."
      },
      "pastSimple": {
        "en": "He ate chicken and buckwheat for lunch.",
        "ru": "Он поел курицу с гречкой на обед."
      },
      "futureSimple": {
        "en": "We will eat dinner after the evening class.",
        "ru": "Мы поужинаем после вечернего занятия."
      }
    },
    "questionExample": {
      "en": "Do you eat breakfast before leaving home?",
      "ru": "Ты завтракаешь перед выходом из дома?"
    },
    "negativeExample": {
      "en": "I do not eat fast food during training.",
      "ru": "Я не ем фастфуд во время тренировок."
    },
    "examples": [
      {
        "en": "I eat healthy food every day.",
        "ru": "Я ем здоровую еду каждый день.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you eat breakfast before leaving home?",
        "questionRu": "Ты завтракаешь перед выходом из дома?",
        "negative": "I do not eat fast food during training.",
        "negativeRu": "Я не ем фастфуд во время тренировок.",
        "grammarNote": "Неправильный глагол: eat — ate — eaten."
      },
      {
        "en": "He ate chicken and buckwheat for lunch.",
        "ru": "Он поел курицу с гречкой на обед.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did he eat lunch at the canteen?",
        "questionRu": "Он обедал в столовой?",
        "negative": "She did not eat anything before the run.",
        "negativeRu": "Она ничего не ела перед пробежкой.",
        "grammarNote": "Форма V2 ate произносится /eɪt/ (в британском также /et/)."
      },
      {
        "en": "We will eat dinner after the evening class.",
        "ru": "Мы поужинаем после вечернего занятия.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "What will you eat after your workout?",
        "questionRu": "Что ты будешь есть после тренировки?",
        "negative": "I will not eat late at night.",
        "negativeRu": "Я не буду есть поздно ночью.",
        "grammarNote": "В Future Simple: will + eat."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, что ты ел на обед.",
      "promptEn": "What did you eat for lunch today?",
      "promptRu": "Что ты ел сегодня на обед?",
      "expectedKeywords": [
        "ate"
      ],
      "sampleAnswerEn": "I ate chicken with buckwheat for lunch.",
      "sampleAnswerRu": "На обед я ел курицу с гречкой."
    }
  },
  {
    "id": "drink",
    "infinitive": "drink",
    "translation": "пить",
    "acceptedTranslations": [
      "пить",
      "выпить"
    ],
    "ipa": "/drɪŋk/",
    "v1": "drink",
    "v2": "drank",
    "v3": "drunk",
    "v3s": "drinks",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "drink. I drink water after every workout.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I drink water during every workout.",
        "ru": "Я пью воду во время каждой тренировки."
      },
      "pastSimple": {
        "en": "I drank two cups of tea this morning.",
        "ru": "Я выпил две чашки чая сегодня утром."
      },
      "futureSimple": {
        "en": "I will drink hot tea after the walk.",
        "ru": "Я выпью горячего чая после прогулки."
      }
    },
    "questionExample": {
      "en": "Do you drink tea or coffee in the morning?",
      "ru": "Ты пьёшь чай или кофе утром?"
    },
    "negativeExample": {
      "en": "She does not drink sugary soda.",
      "ru": "Она не пьёт сладкую газировку."
    },
    "examples": [
      {
        "en": "I drink water during every workout.",
        "ru": "Я пью воду во время каждой тренировки.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you drink tea or coffee in the morning?",
        "questionRu": "Ты пьёшь чай или кофе утром?",
        "negative": "She does not drink sugary soda.",
        "negativeRu": "Она не пьёт сладкую газировку.",
        "grammarNote": "Чередование гласной i → a → u: drink — drank — drunk."
      },
      {
        "en": "I drank two cups of tea this morning.",
        "ru": "Я выпил две чашки чая сегодня утром.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you drink enough water today?",
        "questionRu": "Ты выпил достаточно воды сегодня?",
        "negative": "He did not drink coffee before sleep.",
        "negativeRu": "Он не пил кофе перед сном.",
        "grammarNote": "После did используется V1 (drink), а не drank."
      },
      {
        "en": "I will drink hot tea after the walk.",
        "ru": "Я выпью горячего чая после прогулки.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you drink a glass of water now?",
        "questionRu": "Ты выпьешь стакан воды сейчас?",
        "negative": "I will not drink coffee after six.",
        "negativeRu": "Я не буду пить кофе после шести.",
        "grammarNote": "В Future Simple: will + drink."
      }
    ],
    "dialogue": {
      "contextRu": "Собеседник спрашивает, что ты обычно пьёшь утром.",
      "promptEn": "Do you usually drink coffee or tea?",
      "promptRu": "Ты обычно пьёшь кофе или чай?",
      "expectedKeywords": [
        "drink",
        "tea"
      ],
      "sampleAnswerEn": "I usually drink black tea with lemon.",
      "sampleAnswerRu": "Обычно я пью чёрный чай с лимоном."
    }
  },
  {
    "id": "sleep",
    "infinitive": "sleep",
    "translation": "спать",
    "acceptedTranslations": [
      "спать",
      "поспать",
      "высыпаться"
    ],
    "ipa": "/sliːp/",
    "v1": "sleep",
    "v2": "slept",
    "v3": "slept",
    "v3s": "sleeps",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "sleep. I sleep eight hours every night.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I sleep eight hours every night.",
        "ru": "Я сплю восемь часов каждую ночь."
      },
      "pastSimple": {
        "en": "He slept very well after the sauna.",
        "ru": "Он очень хорошо спал после бани."
      },
      "futureSimple": {
        "en": "I will sleep early tonight to recover.",
        "ru": "Сегодня я лягу спать пораньше, чтобы восстановиться."
      }
    },
    "questionExample": {
      "en": "Do you sleep well before exams?",
      "ru": "Ты хорошо спишь перед экзаменами?"
    },
    "negativeExample": {
      "en": "He does not sleep during the day.",
      "ru": "Он не спит днём."
    },
    "examples": [
      {
        "en": "I sleep eight hours every night.",
        "ru": "Я сплю восемь часов каждую ночь.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you sleep well before exams?",
        "questionRu": "Ты хорошо спишь перед экзаменами?",
        "negative": "He does not sleep during the day.",
        "negativeRu": "Он не спит днём.",
        "grammarNote": "Неправильный глагол: sleep — slept — slept."
      },
      {
        "en": "He slept very well after the sauna.",
        "ru": "Он очень хорошо спал после бани.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you sleep well last night?",
        "questionRu": "Ты хорошо спал прошлой ночью?",
        "negative": "I did not sleep enough on Monday.",
        "negativeRu": "Я недостаточно спал в понедельник.",
        "grammarNote": "В отрицании did not + sleep (V1)."
      },
      {
        "en": "I will sleep early tonight to recover.",
        "ru": "Сегодня я лягу спать пораньше, чтобы восстановиться.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you sleep longer on Sunday?",
        "questionRu": "Ты будешь спать дольше в воскресенье?",
        "negative": "She will not sleep until the task is done.",
        "negativeRu": "Она не ляжет спать, пока задача не будет сделана.",
        "grammarNote": "В Future Simple: will + sleep."
      }
    ],
    "dialogue": {
      "contextRu": "Тренер спрашивает, хорошо ли ты выспался.",
      "promptEn": "Did you sleep well last night?",
      "promptRu": "Ты хорошо спал прошлой ночью?",
      "expectedKeywords": [
        "slept"
      ],
      "sampleAnswerEn": "Yes, I slept for eight hours.",
      "sampleAnswerRu": "Да, я спал восемь часов."
    }
  },
  {
    "id": "buy",
    "infinitive": "buy",
    "translation": "покупать",
    "acceptedTranslations": [
      "покупать",
      "купить"
    ],
    "ipa": "/baɪ/",
    "v1": "buy",
    "v2": "bought",
    "v3": "bought",
    "v3s": "buys",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "buy. We buy fresh groceries every week.",
    "tenseExamples": {
      "presentSimple": {
        "en": "We buy fresh groceries twice a week.",
        "ru": "Мы покупаем свежие продукты дважды в неделю."
      },
      "pastSimple": {
        "en": "I bought a new notebook yesterday.",
        "ru": "Я купил новую тетрадь вчера."
      },
      "futureSimple": {
        "en": "He will buy a new phone this summer.",
        "ru": "Он купит новый телефон этим летом."
      }
    },
    "questionExample": {
      "en": "Do you buy books online?",
      "ru": "Ты покупаешь книги онлайн?"
    },
    "negativeExample": {
      "en": "I do not buy things I do not need.",
      "ru": "Я не покупаю вещи, которые мне не нужны."
    },
    "examples": [
      {
        "en": "We buy fresh groceries twice a week.",
        "ru": "Мы покупаем свежие продукты дважды в неделю.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you buy books online?",
        "questionRu": "Ты покупаешь книги онлайн?",
        "negative": "I do not buy things I do not need.",
        "negativeRu": "Я не покупаю вещи, которые мне не нужны.",
        "grammarNote": "Неправильный глагол: buy — bought (/bɔːt/) — bought."
      },
      {
        "en": "I bought a new notebook yesterday.",
        "ru": "Я купил новую тетрадь вчера.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you buy a new notebook yesterday?",
        "questionRu": "Ты купил новую тетрадь вчера?",
        "negative": "She did not buy the expensive ticket.",
        "negativeRu": "Она не купила дорогой билет.",
        "grammarNote": "Не путай buy (bought) и bring (brought)."
      },
      {
        "en": "He will buy a new phone this summer.",
        "ru": "Он купит новый телефон этим летом.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you buy groceries on your way home?",
        "questionRu": "Ты купишь продукты по дороге домой?",
        "negative": "We will not buy anything without comparing prices.",
        "negativeRu": "Мы не будем ничего покупать без сравнения цен.",
        "grammarNote": "В Future Simple: will + buy."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, что ты недавно купил.",
      "promptEn": "What did you buy recently?",
      "promptRu": "Что ты недавно купил?",
      "expectedKeywords": [
        "bought"
      ],
      "sampleAnswerEn": "I bought a notebook and fresh groceries.",
      "sampleAnswerRu": "Я купил тетрадь и свежие продукты."
    }
  },
  {
    "id": "pay",
    "infinitive": "pay",
    "translation": "платить",
    "acceptedTranslations": [
      "платить",
      "оплачивать",
      "заплатить"
    ],
    "ipa": "/peɪ/",
    "v1": "pay",
    "v2": "paid",
    "v3": "paid",
    "v3s": "pays",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Elementary",
    "speechText": "pay. Always pay attention to verb forms.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I pay for groceries by card.",
        "ru": "Я оплачиваю продукты картой."
      },
      "pastSimple": {
        "en": "He paid for the gym membership yesterday.",
        "ru": "Он оплатил абонемент в спортзал вчера."
      },
      "futureSimple": {
        "en": "I will pay the bill at the end of the month.",
        "ru": "Я оплачу счёт в конце месяца."
      }
    },
    "questionExample": {
      "en": "Do you pay by card or in cash?",
      "ru": "Ты платишь картой или наличными?"
    },
    "negativeExample": {
      "en": "Students do not pay for this library.",
      "ru": "Студенты не платят за эту библиотеку."
    },
    "examples": [
      {
        "en": "I pay for groceries by card.",
        "ru": "Я оплачиваю продукты картой.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you pay by card or in cash?",
        "questionRu": "Ты платишь картой или наличными?",
        "negative": "Students do not pay for this library.",
        "negativeRu": "Студенты не платят за эту библиотеку.",
        "grammarNote": "В значении «платить за что-то» используется предлог for: pay for dinner; устойчивое выражение: pay attention (обращать внимание)."
      },
      {
        "en": "He paid for the gym membership yesterday.",
        "ru": "Он оплатил абонемент в спортзал вчера.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did he pay for the ticket online?",
        "questionRu": "Он оплатил билет онлайн?",
        "negative": "We did not pay extra for delivery.",
        "negativeRu": "Мы не платили дополнительно за доставку.",
        "grammarNote": "Неправильный глагол (особое написание): pay — paid (/peɪd/) — paid (не payed)."
      },
      {
        "en": "I will pay the bill at the end of the month.",
        "ru": "Я оплачу счёт в конце месяца.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you pay more attention to pronunciation?",
        "questionRu": "Ты будешь уделять больше внимания произношению?",
        "negative": "They will not pay for poor quality.",
        "negativeRu": "Они не будут платить за плохое качество.",
        "grammarNote": "В Future Simple: will + pay."
      }
    ],
    "dialogue": {
      "contextRu": "Кассир спрашивает, как ты будешь оплачивать покупку.",
      "promptEn": "How will you pay today, by card or cash?",
      "promptRu": "Как вы будете платить сегодня — картой или наличными?",
      "expectedKeywords": [
        "pay",
        "card"
      ],
      "sampleAnswerEn": "I will pay by card, please.",
      "sampleAnswerRu": "Я оплачу картой, пожалуйста."
    }
  },
  {
    "id": "find",
    "infinitive": "find",
    "translation": "находить",
    "acceptedTranslations": [
      "находить",
      "найти",
      "обнаруживать"
    ],
    "ipa": "/faɪnd/",
    "v1": "find",
    "v2": "found",
    "v3": "found",
    "v3s": "finds",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Elementary",
    "speechText": "find. I find this platform very useful.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I find this exercise very useful.",
        "ru": "Я нахожу это упражнение очень полезным."
      },
      "pastSimple": {
        "en": "She found the right answer quickly.",
        "ru": "Она быстро нашла правильный ответ."
      },
      "futureSimple": {
        "en": "You will find all fifty five verbs in one list.",
        "ru": "Ты найдёшь все пятьдесят пять глаголов в одном списке."
      }
    },
    "questionExample": {
      "en": "Do you find irregular verbs difficult?",
      "ru": "Ты считаешь неправильные глаголы сложными?"
    },
    "negativeExample": {
      "en": "He does not easily find free time on weekdays.",
      "ru": "Ему непросто находить свободное время в будни."
    },
    "examples": [
      {
        "en": "I find this exercise very useful.",
        "ru": "Я нахожу это упражнение очень полезным.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you find irregular verbs difficult?",
        "questionRu": "Ты считаешь неправильные глаголы сложными?",
        "negative": "He does not easily find free time on weekdays.",
        "negativeRu": "Ему непросто находить свободное время в будни.",
        "grammarNote": "Find означает не только «найти предмет», но и «считать / оценивать»."
      },
      {
        "en": "She found the right answer quickly.",
        "ru": "Она быстро нашла правильный ответ.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did you find your textbook yesterday?",
        "questionRu": "Ты нашёл свой учебник вчера?",
        "negative": "We did not find any errors in the file.",
        "negativeRu": "Мы не нашли ошибок в файле.",
        "grammarNote": "Неправильный глагол: find — found — found."
      },
      {
        "en": "You will find all fifty five verbs in one list.",
        "ru": "Ты найдёшь все пятьдесят пять глаголов в одном списке.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will he find a quiet place to study?",
        "questionRu": "Найдёт ли он тихое место для учёбы?",
        "negative": "They will not find a shortcut to fluency.",
        "negativeRu": "Они не найдут короткого пути к беглости без практики.",
        "grammarNote": "В Future Simple: will + find."
      }
    ],
    "dialogue": {
      "contextRu": "Одногруппник спрашивает, нашёл ли ты учебник.",
      "promptEn": "Did you find the textbook?",
      "promptRu": "Ты нашёл учебник?",
      "expectedKeywords": [
        "found"
      ],
      "sampleAnswerEn": "Yes, I found it in the library.",
      "sampleAnswerRu": "Да, я нашёл его в библиотеке."
    }
  },
  {
    "id": "try",
    "infinitive": "try",
    "translation": "пытаться, пробовать",
    "acceptedTranslations": [
      "пытаться",
      "пробовать",
      "стараться",
      "попробовать"
    ],
    "ipa": "/traɪ/",
    "v1": "try",
    "v2": "tried",
    "v3": "tried",
    "v3s": "tries",
    "type": "regular",
    "category": "mind_daily",
    "level": "Elementary",
    "speechText": "try. I try to practice speaking every day.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I try to practice English every morning.",
        "ru": "Я стараюсь практиковать английский каждое утро."
      },
      "pastSimple": {
        "en": "She tried a new study method last week.",
        "ru": "Она попробовала новый метод обучения на прошлой неделе."
      },
      "futureSimple": {
        "en": "I will try again until I get it right.",
        "ru": "Я попробую снова, пока не сделаю правильно."
      }
    },
    "questionExample": {
      "en": "Do you try to speak aloud during lessons?",
      "ru": "Ты стараешься говорить вслух во время занятий?"
    },
    "negativeExample": {
      "en": "He does not try to memorize lists without context.",
      "ru": "Он не пытается зубрить списки без контекста."
    },
    "examples": [
      {
        "en": "I try to practice English every morning.",
        "ru": "Я стараюсь практиковать английский каждое утро.",
        "tense": "Present Simple",
        "level": "Elementary",
        "question": "Do you try to speak aloud during lessons?",
        "questionRu": "Ты стараешься говорить вслух во время занятий?",
        "negative": "He does not try to memorize lists without context.",
        "negativeRu": "Он не пытается зубрить списки без контекста.",
        "grammarNote": "Перед -y стоит согласная r, поэтому -y меняется на -ie: tries, tried."
      },
      {
        "en": "She tried a new study method last week.",
        "ru": "Она попробовала новый метод обучения на прошлой неделе.",
        "tense": "Past Simple",
        "level": "Pre-Intermediate",
        "question": "Did you try recording your voice?",
        "questionRu": "Ты пробовал записывать свой голос?",
        "negative": "They did not try the advanced level yet.",
        "negativeRu": "Они ещё не пробовали продвинутый уровень.",
        "grammarNote": "Правильный глагол: try — tried — tried."
      },
      {
        "en": "I will try again until I get it right.",
        "ru": "Я попробую снова, пока не сделаю правильно.",
        "tense": "Future Simple",
        "level": "Pre-Intermediate",
        "question": "Will you try the dialogue mode next?",
        "questionRu": "Попробуешь ли ты дальше режим диалога?",
        "negative": "We will not know unless we try.",
        "negativeRu": "Мы не узнаем, если не попробуем.",
        "grammarNote": "В Future Simple: will + try."
      }
    ],
    "dialogue": {
      "contextRu": "Друг спрашивает, пробовал ли ты заниматься по методу повторения за диктором.",
      "promptEn": "Did you try shadowing practice?",
      "promptRu": "Ты пробовал практику повторения за диктором?",
      "expectedKeywords": [
        "tried"
      ],
      "sampleAnswerEn": "Yes, I tried it and it helped my confidence.",
      "sampleAnswerRu": "Да, я пробовал, и это добавило уверенности."
    }
  },
  {
    "id": "read",
    "infinitive": "read",
    "translation": "читать",
    "acceptedTranslations": [
      "читать",
      "прочитать"
    ],
    "ipa": "/riːd/",
    "v1": "read",
    "v2": "read",
    "v3": "read",
    "v3s": "reads",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "read. I read twenty pages every evening.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I read twenty pages every evening.",
        "ru": "Я читаю двадцать страниц каждый вечер."
      },
      "pastSimple": {
        "en": "She read this chapter yesterday.",
        "ru": "Она прочитала эту главу вчера."
      },
      "futureSimple": {
        "en": "I will read the instructions before starting.",
        "ru": "Я прочитаю инструкции перед началом."
      }
    },
    "questionExample": {
      "en": "Do you read articles in English?",
      "ru": "Ты читаешь статьи на английском?"
    },
    "negativeExample": {
      "en": "He does not read in the dark.",
      "ru": "Он не читает в темноте."
    },
    "examples": [
      {
        "en": "I read twenty pages every evening.",
        "ru": "Я читаю двадцать страниц каждый вечер.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you read articles in English?",
        "questionRu": "Ты читаешь статьи на английском?",
        "negative": "He does not read in the dark.",
        "negativeRu": "Он не читает в темноте.",
        "grammarNote": "В Present Simple read произносится /riːd/."
      },
      {
        "en": "She read this chapter yesterday.",
        "ru": "Она прочитала эту главу вчера.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she read this chapter yesterday?",
        "questionRu": "Она прочитала эту главу вчера?",
        "negative": "I did not read the news this morning.",
        "negativeRu": "Я не читал новости сегодня утром.",
        "grammarNote": "Внимание: написание одинаковое (read — read — read), но V2 и V3 произносятся /red/, как слово red."
      },
      {
        "en": "I will read the instructions before starting.",
        "ru": "Я прочитаю инструкции перед началом.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you read this sentence aloud?",
        "questionRu": "Ты прочитаешь это предложение вслух?",
        "negative": "We will not read without checking new words.",
        "negativeRu": "Мы не будем читать, не проверяя новые слова.",
        "grammarNote": "В Future Simple после will используется начальная форма /riːd/."
      }
    ],
    "dialogue": {
      "contextRu": "Знакомый спрашивает, читаешь ли ты перед сном.",
      "promptEn": "Do you read books before sleep?",
      "promptRu": "Ты читаешь книги перед сном?",
      "expectedKeywords": [
        "read"
      ],
      "sampleAnswerEn": "Yes, I read ten pages every night.",
      "sampleAnswerRu": "Да, я читаю десять страниц каждый вечер."
    },
    "formsNote": "Написание всех трёх форм одинаковое (read — read — read), но V1 читается /riːd/, а V2 и V3 произносятся /red/."
  },
  {
    "id": "write",
    "infinitive": "write",
    "translation": "писать",
    "acceptedTranslations": [
      "писать",
      "написать",
      "записывать"
    ],
    "ipa": "/raɪt/",
    "v1": "write",
    "v2": "wrote",
    "v3": "written",
    "v3s": "writes",
    "type": "irregular",
    "category": "mind_daily",
    "level": "Beginner",
    "speechText": "write. I write new words in my notebook.",
    "tenseExamples": {
      "presentSimple": {
        "en": "I write new sentences in my notebook.",
        "ru": "Я записываю новые предложения в тетрадь."
      },
      "pastSimple": {
        "en": "She wrote a clear summary yesterday.",
        "ru": "Она написала понятный конспект вчера."
      },
      "futureSimple": {
        "en": "I will write five examples with this verb.",
        "ru": "Я напишу пять примеров с этим глаголом."
      }
    },
    "questionExample": {
      "en": "Do you write down difficult verbs?",
      "ru": "Ты записываешь сложные глаголы?"
    },
    "negativeExample": {
      "en": "He does not write long messages during class.",
      "ru": "Он не пишет длинные сообщения во время пары."
    },
    "examples": [
      {
        "en": "I write new sentences in my notebook.",
        "ru": "Я записываю новые предложения в тетрадь.",
        "tense": "Present Simple",
        "level": "Beginner",
        "question": "Do you write down difficult verbs?",
        "questionRu": "Ты записываешь сложные глаголы?",
        "negative": "He does not write long messages during class.",
        "negativeRu": "Он не пишет длинные сообщения во время пары.",
        "grammarNote": "Начальная буква w в write не произносится (/raɪt/)."
      },
      {
        "en": "She wrote a clear summary yesterday.",
        "ru": "Она написала понятный конспект вчера.",
        "tense": "Past Simple",
        "level": "Elementary",
        "question": "Did she write a clear summary yesterday?",
        "questionRu": "Она написала понятный конспект вчера?",
        "negative": "I did not write the essay last night.",
        "negativeRu": "Я не писал эссе вчера вечером.",
        "grammarNote": "Неправильный глагол: write — wrote — written."
      },
      {
        "en": "I will write five examples with this verb.",
        "ru": "Я напишу пять примеров с этим глаголом.",
        "tense": "Future Simple",
        "level": "Elementary",
        "question": "Will you write your answer without hints?",
        "questionRu": "Ты напишешь ответ без подсказок?",
        "negative": "We will not write the report at the last minute.",
        "negativeRu": "Мы не будем писать отчёт в последнюю минуту.",
        "grammarNote": "В Future Simple: will + write."
      }
    ],
    "dialogue": {
      "contextRu": "Преподаватель спрашивает, написал ли ты конспект.",
      "promptEn": "Did you write the summary for today?",
      "promptRu": "Ты написал конспект к сегодняшнему дню?",
      "expectedKeywords": [
        "wrote"
      ],
      "sampleAnswerEn": "Yes, I wrote the summary yesterday evening.",
      "sampleAnswerRu": "Да, я написал конспект вчера вечером."
    }
  }
];

export const VERB_MAP: Record<string, Verb> = Object.fromEntries(
  VERBS.map((verb) => [verb.id, verb])
);
