import { CURATED_BLUEPRINTS } from '../sentences/grammarData';
import { DifficultyLevel, SpeakingTopicId, Verb } from '../../types';

export interface SpeakingSentenceItem {
  id: string;
  verbId: string;
  en: string;
  ru: string;
  tense: string;
  source: 'verbs' | 'sentences';
}

export interface ListeningDialogueItem {
  id: string;
  topic: SpeakingTopicId;
  titleRu: string;
  verbIds: string[];
  level: DifficultyLevel;
  lines: Array<{ speaker: 'A' | 'B'; en: string; ru: string }>;
  questionRu: string;
  options: string[];
  correctOption: string;
}

export type ConversationFormat = 'qa' | 'situation' | 'mini_dialogue' | 'free_oral';

export interface ConversationExerciseItem {
  id: string;
  topic: SpeakingTopicId;
  format: ConversationFormat;
  level: DifficultyLevel;
  verbIds: string[];
  titleRu: string;
  situationRu: string;
  turns: Array<{
    partnerEn: string;
    partnerRu: string;
    hintKeywords: string[];
    sampleAnswerEn: string;
    sampleAnswerRu: string;
  }>;
}

export const SPEAKING_TOPIC_LABELS: Record<SpeakingTopicId, string> = {
  intro: 'Знакомство',
  work: 'Работа',
  home: 'Дом',
  shopping: 'Покупки',
  food: 'Еда',
  daily: 'Повседневные дела',
  travel: 'Путешествия',
  communication: 'Общение',
};

export const CONVERSATION_FORMAT_LABELS: Record<ConversationFormat | 'all', string> = {
  all: 'Все форматы',
  qa: 'Вопросы и ответы',
  situation: 'Бытовые ситуации',
  mini_dialogue: 'Мини-диалоги (2 реплики)',
  free_oral: 'Свободный устный ответ',
};

export const SPEED_PRESETS: Array<{ label: string; rate: number }> = [
  { label: 'Медленно (0.75×)', rate: 0.75 },
  { label: 'Нормально (1.0×)', rate: 1.0 },
  { label: 'Быстрее (1.2×)', rate: 1.2 },
];

/**
 * Combines examples from src/data/verbs.ts AND Sentence Builder blueprints
 * so Speaking Lab and Sentence Builder share real sentence data seamlessly.
 */
export function getSentencesForVerb(verb: Verb): SpeakingSentenceItem[] {
  const seen = new Set<string>();
  const items: SpeakingSentenceItem[] = [];

  verb.examples.forEach((ex, idx) => {
    const key = ex.en.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      items.push({
        id: `v_${verb.id}_${idx}`,
        verbId: verb.id,
        en: ex.en,
        ru: ex.ru,
        tense: ex.tense,
        source: 'verbs',
      });
    }
  });

  CURATED_BLUEPRINTS.filter((bp) => bp.verbId === verb.id).forEach((bp, idx) => {
    const key = bp.en.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      items.push({
        id: `sb_${verb.id}_${idx}`,
        verbId: verb.id,
        en: bp.en,
        ru: bp.ru,
        tense: bp.tense,
        source: 'sentences',
      });
    }
  });

  return items;
}

export const LISTENING_DIALOGUES: ListeningDialogueItem[] = [
  {
    id: 'ld_daily_go',
    topic: 'daily',
    titleRu: 'Планы на утро',
    verbIds: ['go', 'get', 'start'],
    level: 'Beginner',
    lines: [
      { speaker: 'A', en: 'What time do you get up on weekdays?', ru: 'Во сколько ты встаёшь по будням?' },
      { speaker: 'B', en: 'I get up at six and go to college at seven.', ru: 'Я встаю в шесть и иду в колледж в семь.' },
      { speaker: 'A', en: 'That is early! My classes start at nine.', ru: 'Это рано! Мои занятия начинаются в девять.' },
    ],
    questionRu: 'Во сколько второй собеседник идёт в колледж?',
    options: ['В шесть часов', 'В семь часов', 'В восемь часов', 'В девять часов'],
    correctOption: 'В семь часов',
  },
  {
    id: 'ld_shopping_pay',
    topic: 'shopping',
    titleRu: 'Оплата покупки в магазине',
    verbIds: ['buy', 'pay', 'can', 'need'],
    level: 'Beginner',
    lines: [
      { speaker: 'A', en: 'I need to buy this notebook and two pens.', ru: 'Мне нужно купить эту тетрадь и две ручки.' },
      { speaker: 'B', en: 'Sure. That will be twelve dollars. Can you pay by card?', ru: 'Конечно. С вас двенадцать долларов. Вы можете оплатить картой?' },
      { speaker: 'A', en: 'Yes, I can pay by card right now.', ru: 'Да, я могу оплатить картой прямо сейчас.' },
    ],
    questionRu: 'Как покупатель собирается оплатить покупку?',
    options: ['Наличными', 'Картой', 'Онлайн-переводом позже', 'Он решил не покупать'],
    correctOption: 'Картой',
  },
  {
    id: 'ld_work_help',
    topic: 'work',
    titleRu: 'Помощь с проектом на работе',
    verbIds: ['work', 'help', 'understand', 'will'],
    level: 'Elementary',
    lines: [
      { speaker: 'A', en: 'Do you work late today?', ru: 'Ты сегодня работаешь допоздна?' },
      { speaker: 'B', en: 'Yes, I do not understand one part of the report.', ru: 'Да, я не понимаю одну часть отчёта.' },
      { speaker: 'A', en: 'Wait ten minutes. I will help you check it.', ru: 'Подожди десять минут. Я помогу тебе проверить её.' },
    ],
    questionRu: 'Почему второй собеседник задерживается на работе?',
    options: [
      'Он ждёт автобус',
      'Он не понимает одну часть отчёта',
      'Он забыл ноутбук дома',
      'Он проводит собеседование',
    ],
    correctOption: 'Он не понимает одну часть отчёта',
  },
  {
    id: 'ld_food_eat',
    topic: 'food',
    titleRu: 'Обед после тренировки',
    verbIds: ['eat', 'drink', 'like', 'make'],
    level: 'Beginner',
    lines: [
      { speaker: 'A', en: 'What did you eat for lunch today?', ru: 'Что ты ел сегодня на обед?' },
      { speaker: 'B', en: 'I made chicken with buckwheat and drank black tea with lemon.', ru: 'Я приготовил курицу с гречкой и выпил чёрный чай с лимоном.' },
      { speaker: 'A', en: 'Nice! I like simple healthy food too.', ru: 'Отлично! Мне тоже нравится простая здоровая еда.' },
    ],
    questionRu: 'Что выпил второй собеседник на обед?',
    options: ['Кофе с молоком', 'Апельсиновый сок', 'Чёрный чай с лимоном', 'Холодную воду'],
    correctOption: 'Чёрный чай с лимоном',
  },
  {
    id: 'ld_travel_leave',
    topic: 'travel',
    titleRu: 'Отправление поезда',
    verbIds: ['leave', 'wait', 'take', 'find'],
    level: 'Elementary',
    lines: [
      { speaker: 'A', en: 'Did you find our platform yet?', ru: 'Ты уже нашёл нашу платформу?' },
      { speaker: 'B', en: 'Yes, it is platform four. The train leaves in fifteen minutes.', ru: 'Да, это четвёртая платформа. Поезд отправляется через пятнадцать минут.' },
      { speaker: 'A', en: 'Great, let us take our seats and wait inside.', ru: 'Отлично, давай займём места и подождём внутри.' },
    ],
    questionRu: 'Через сколько минут отправляется поезд?',
    options: ['Через пять минут', 'Через десять минут', 'Через пятнадцать минут', 'Через полчаса'],
    correctOption: 'Через пятнадцать минут',
  },
  {
    id: 'ld_home_live',
    topic: 'home',
    titleRu: 'Новая квартира',
    verbIds: ['live', 'stay', 'open', 'sleep'],
    level: 'Elementary',
    lines: [
      { speaker: 'A', en: 'Do you live far from the center?', ru: 'Ты живёшь далеко от центра?' },
      { speaker: 'B', en: 'No, I live in a quiet studio near the park, so I sleep very well.', ru: 'Нет, я живу в тихой студии рядом с парком, поэтому очень хорошо сплю.' },
      { speaker: 'A', en: 'That sounds great! I should find a quieter place too.', ru: 'Звучит здорово! Мне тоже стоит найти место потише.' },
    ],
    questionRu: 'Почему второй собеседник хорошо спит?',
    options: [
      'Он живёт в тихой студии рядом с парком',
      'Он поздно ложится спать',
      'Он не работает по утрам',
      'Он закрывает все двери',
    ],
    correctOption: 'Он живёт в тихой студии рядом с парком',
  },
  {
    id: 'ld_comm_call',
    topic: 'communication',
    titleRu: 'Пропущенный звонок',
    verbIds: ['call', 'hear', 'talk', 'tell'],
    level: 'Pre-Intermediate',
    lines: [
      { speaker: 'A', en: 'I called you yesterday evening, but you did not answer.', ru: 'Я звонил тебе вчера вечером, но ты не ответил.' },
      { speaker: 'B', en: 'Sorry! I did not hear my phone because I was listening to a lecture.', ru: 'Извини! Я не слышал телефон, потому что слушал лекцию.' },
      { speaker: 'A', en: 'No problem. Can we talk after lunch today?', ru: 'Без проблем. Можем поговорить сегодня после обеда?' },
    ],
    questionRu: 'Почему второй собеседник не ответил на звонок вчера?',
    options: [
      'Он спал дома',
      'Он был в магазине',
      'Он слушал лекцию и не слышал телефон',
      'У него разрядился телефон',
    ],
    correctOption: 'Он слушал лекцию и не слышал телефон',
  },
  {
    id: 'ld_intro_speak',
    topic: 'intro',
    titleRu: 'Знакомство на курсе',
    verbIds: ['be', 'come', 'speak', 'want'],
    level: 'Beginner',
    lines: [
      { speaker: 'A', en: 'Hi! Are you new in this English group?', ru: 'Привет! Ты новенький в этой группе английского?' },
      { speaker: 'B', en: 'Yes, I am. I come from Kazan and I want to speak English fluently.', ru: 'Да. Я из Казани и хочу свободно говорить по-английски.' },
      { speaker: 'A', en: 'Welcome! You will like our speaking lessons.', ru: 'Добро пожаловать! Тебе понравятся наши разговорные уроки.' },
    ],
    questionRu: 'Какова цель нового участника группы?',
    options: [
      'Найти новую работу за границей',
      'Свободно говорить по-английски',
      'Сдать экзамен по математике',
      'Переехать в другой город',
    ],
    correctOption: 'Свободно говорить по-английски',
  },
];

export const CONVERSATION_EXERCISES: ConversationExerciseItem[] = [
  // 1. Знакомство (intro)
  {
    id: 'conv_intro_qa',
    topic: 'intro',
    format: 'qa',
    level: 'Beginner',
    verbIds: ['be', 'live', 'speak', 'want'],
    titleRu: 'Короткое знакомство',
    situationRu: 'Вы познакомились с новым собеседником на международном онлайн-курсе.',
    turns: [
      {
        partnerEn: 'Hi! Where do you live and what languages do you speak?',
        partnerRu: 'Привет! Где ты живёшь и на каких языках говоришь?',
        hintKeywords: ['live', 'speak'],
        sampleAnswerEn: 'Hi! I live in Kazan, and I speak Russian and some English.',
        sampleAnswerRu: 'Привет! Я живу в Казани, говорю по-русски и немного по-английски.',
      },
    ],
  },
  {
    id: 'conv_intro_mini',
    topic: 'intro',
    format: 'mini_dialogue',
    level: 'Elementary',
    verbIds: ['be', 'know', 'want', 'try'],
    titleRu: 'Мини-диалог: знакомство в разговорном клубе',
    situationRu: 'Ответьте на две последовательные реплики ведущего разговорного клуба.',
    turns: [
      {
        partnerEn: 'Nice to meet you! Why do you want to learn English?',
        partnerRu: 'Приятно познакомиться! Почему ты хочешь выучить английский?',
        hintKeywords: ['want', 'to'],
        sampleAnswerEn: 'I want to speak confidently and read professional materials.',
        sampleAnswerRu: 'Я хочу говорить уверенно и читать профессиональные материалы.',
      },
      {
        partnerEn: 'That is a strong goal. How often do you try to practice?',
        partnerRu: 'Это сильная цель. Как часто ты стараешься практиковаться?',
        hintKeywords: ['try', 'every'],
        sampleAnswerEn: 'I try to practice every day for at least twenty minutes.',
        sampleAnswerRu: 'Я стараюсь практиковаться каждый день минимум по двадцать минут.',
      },
    ],
  },

  // 2. Работа (work)
  {
    id: 'conv_work_qa',
    topic: 'work',
    format: 'qa',
    level: 'Elementary',
    verbIds: ['work', 'use', 'make', 'do'],
    titleRu: 'Вопросы о работе и задачах',
    situationRu: 'Коллега спрашивает о твоём рабочем процессе и инструментах.',
    turns: [
      {
        partnerEn: 'What do you usually do at work, and what tools do you use?',
        partnerRu: 'Что ты обычно делаешь на работе и какие инструменты используешь?',
        hintKeywords: ['work', 'use', 'make'],
        sampleAnswerEn: 'I work in a lab, make models carefully, and use special instruments.',
        sampleAnswerRu: 'Я работаю в лаборатории, аккуратно делаю модели и использую специальные инструменты.',
      },
    ],
  },
  {
    id: 'conv_work_sit',
    topic: 'work',
    format: 'situation',
    level: 'Pre-Intermediate',
    verbIds: ['ask', 'help', 'understand', 'need'],
    titleRu: 'Ситуация: уточнить задачу у наставника',
    situationRu: 'Вы получили сложное задание и не до конца поняли один шаг. Вежливо попросите наставника о помощи.',
    turns: [
      {
        partnerEn: 'Hey, how is the new task going? Do you need any help?',
        partnerRu: 'Привет, как идёт новое задание? Тебе нужна помощь?',
        hintKeywords: ['need', 'understand', 'help'],
        sampleAnswerEn: 'Yes, please. I do not understand the second step. Could you help me check it?',
        sampleAnswerRu: 'Да, пожалуйста. Я не понимаю второй шаг. Не мог бы ты помочь мне проверить его?',
      },
    ],
  },

  // 3. Дом (home)
  {
    id: 'conv_home_qa',
    topic: 'home',
    format: 'qa',
    level: 'Beginner',
    verbIds: ['live', 'keep', 'stay', 'sleep'],
    titleRu: 'Рассказ о доме',
    situationRu: 'Знакомый интересуется твоей квартирой и домашним уютом.',
    turns: [
      {
        partnerEn: 'Do you live alone? How do you keep your place organized?',
        partnerRu: 'Ты живёшь один? Как ты поддерживаешь порядок дома?',
        hintKeywords: ['live', 'keep'],
        sampleAnswerEn: 'Yes, I live in a studio apartment, and I keep everything clean every week.',
        sampleAnswerRu: 'Да, я живу в квартире-студии и каждую неделю поддерживаю чистоту.',
      },
    ],
  },
  {
    id: 'conv_home_free',
    topic: 'home',
    format: 'free_oral',
    level: 'Elementary',
    verbIds: ['come', 'open', 'close', 'put'],
    titleRu: 'Самостоятельный ответ: вечер дома',
    situationRu: 'Опишите вслух в 2–3 предложениях, что вы делаете, когда приходите домой вечером (используйте come, put, make или sleep).',
    turns: [
      {
        partnerEn: 'Tell me what you usually do when you come home in the evening.',
        partnerRu: 'Расскажи, что ты обычно делаешь, когда приходишь домой вечером.',
        hintKeywords: ['come', 'put', 'make'],
        sampleAnswerEn: 'When I come home, I put my backpack by the desk, make dinner, and review English.',
        sampleAnswerRu: 'Когда я прихожу домой, я ставлю рюкзак у стола, готовлю ужин и повторяю английский.',
      },
    ],
  },

  // 4. Покупки (shopping)
  {
    id: 'conv_shop_mini',
    topic: 'shopping',
    format: 'mini_dialogue',
    level: 'Beginner',
    verbIds: ['buy', 'pay', 'can', 'need', 'find'],
    titleRu: 'Мини-диалог в магазине',
    situationRu: 'Вы в магазине ищете нужный товар и оплачиваете покупку на кассе.',
    turns: [
      {
        partnerEn: 'Hello! Can I help you find something today?',
        partnerRu: 'Здравствуйте! Могу помочь вам что-нибудь найти сегодня?',
        hintKeywords: ['need', 'buy'],
        sampleAnswerEn: 'Hello! I need to buy a warm jacket and a notebook.',
        sampleAnswerRu: 'Здравствуйте! Мне нужно купить тёплую куртку и тетрадь.',
      },
      {
        partnerEn: 'Here it is. How would you like to pay?',
        partnerRu: 'Вот, пожалуйста. Как вы хотите оплатить?',
        hintKeywords: ['can', 'pay'],
        sampleAnswerEn: 'I can pay by card, thank you.',
        sampleAnswerRu: 'Я могу оплатить картой, спасибо.',
      },
    ],
  },

  // 5. Еда (food)
  {
    id: 'conv_food_sit',
    topic: 'food',
    format: 'situation',
    level: 'Beginner',
    verbIds: ['eat', 'drink', 'like', 'want', 'make'],
    titleRu: 'Ситуация: заказ в кафе',
    situationRu: 'Официант подходит к вашему столику. Скажите, что вы хотите съесть и выпить.',
    turns: [
      {
        partnerEn: 'Good afternoon! What would you like to eat and drink today?',
        partnerRu: 'Добрый день! Что бы вы хотели сегодня съесть и выпить?',
        hintKeywords: ['want', 'eat', 'drink'],
        sampleAnswerEn: 'I want to eat chicken with vegetables and drink black tea with lemon, please.',
        sampleAnswerRu: 'Я хочу съесть курицу с овощами и выпить чёрный чай с лимоном, пожалуйста.',
      },
    ],
  },

  // 6. Повседневные дела (daily)
  {
    id: 'conv_daily_mini',
    topic: 'daily',
    format: 'mini_dialogue',
    level: 'Elementary',
    verbIds: ['get', 'go', 'start', 'read', 'write'],
    titleRu: 'Мини-диалог: распорядок буднего дня',
    situationRu: 'Обсудите с другом свой обычный будний день.',
    turns: [
      {
        partnerEn: 'What time do you get up and when do you go to college or work?',
        partnerRu: 'Во сколько ты встаёшь и когда идёшь на учёбу или работу?',
        hintKeywords: ['get', 'go'],
        sampleAnswerEn: 'I get up at six and go to college before seven.',
        sampleAnswerRu: 'Я встаю в шесть и иду в колледж до семи.',
      },
      {
        partnerEn: 'And what do you do in the evening before you sleep?',
        partnerRu: 'А что ты делаешь вечером перед сном?',
        hintKeywords: ['read', 'write'],
        sampleAnswerEn: 'In the evening I read for twenty minutes and write down my plan for tomorrow.',
        sampleAnswerRu: 'Вечером я читаю двадцать минут и записываю план на завтра.',
      },
    ],
  },

  // 7. Путешествия (travel)
  {
    id: 'conv_travel_sit',
    topic: 'travel',
    format: 'situation',
    level: 'Pre-Intermediate',
    verbIds: ['go', 'leave', 'take', 'wait', 'see'],
    titleRu: 'Ситуация: на вокзале или в аэропорту',
    situationRu: 'Вы уточняете маршрут и время отправления перед поездкой.',
    turns: [
      {
        partnerEn: 'Excuse me, where are you going today, and what time does your train leave?',
        partnerRu: 'Извините, куда вы сегодня едете и во сколько отправляется ваш поезд?',
        hintKeywords: ['go', 'leave', 'take'],
        sampleAnswerEn: 'I am going to another city to see my family. I will take the train that leaves at ten.',
        sampleAnswerRu: 'Я еду в другой город навестить семью. Я сяду на поезд, который отправляется в десять.',
      },
    ],
  },
  {
    id: 'conv_travel_free',
    topic: 'travel',
    format: 'free_oral',
    level: 'Intermediate',
    verbIds: ['go', 'stay', 'see', 'take', 'remember'],
    titleRu: 'Свободный ответ: запоминающаяся поездка',
    situationRu: 'Расскажите в 2–3 предложениях о месте, куда вы ездили или хотите поехать.',
    turns: [
      {
        partnerEn: 'Tell me about a trip you remember well or a place you want to go next.',
        partnerRu: 'Расскажи о поездке, которую ты хорошо помнишь, или о месте, куда хочешь поехать.',
        hintKeywords: ['went', 'saw', 'want'],
        sampleAnswerEn: 'I want to go to the mountains next summer, stay in a quiet cabin, and take many photos.',
        sampleAnswerRu: 'Следующим летом я хочу поехать в горы, остановиться в тихом домике и сделать много фото.',
      },
    ],
  },

  // 8. Общение (communication)
  {
    id: 'conv_comm_qa',
    topic: 'communication',
    format: 'qa',
    level: 'Elementary',
    verbIds: ['call', 'talk', 'tell', 'say', 'listen', 'hear'],
    titleRu: 'Общение с друзьями и семьёй',
    situationRu: 'Собеседник спрашивает, как ты поддерживаешь связь с близкими.',
    turns: [
      {
        partnerEn: 'How often do you call your parents or talk with your close friends?',
        partnerRu: 'Как часто ты звонишь родителям или беседуешь с близкими друзьями?',
        hintKeywords: ['call', 'talk'],
        sampleAnswerEn: 'I call my parents every weekend and talk with my friends almost every day.',
        sampleAnswerRu: 'Я звоню родителям каждые выходные и общаюсь с друзьями почти каждый день.',
      },
    ],
  },
  {
    id: 'conv_comm_free',
    topic: 'communication',
    format: 'free_oral',
    level: 'Pre-Intermediate',
    verbIds: ['think', 'feel', 'should', 'must', 'let'],
    titleRu: 'Свободный ответ: совет другу',
    situationRu: 'Друг переживает перед важным экзаменом. Поддержите его вслух (используйте should, think, feel или let).',
    turns: [
      {
        partnerEn: 'I feel nervous about tomorrow’s exam. What do you think I should do tonight?',
        partnerRu: 'Я нервничаю из-за завтрашнего экзамена. Как думаешь, что мне следует сделать сегодня вечером?',
        hintKeywords: ['think', 'should', 'sleep'],
        sampleAnswerEn: 'I think you should review your short notes, stop studying early, and sleep eight hours.',
        sampleAnswerRu: 'Я думаю, тебе следует просмотреть краткий конспект, закончить учёбу пораньше и поспать восемь часов.',
      },
    ],
  },
];
