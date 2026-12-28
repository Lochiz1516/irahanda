/**
 * The words of the 15 predictions and the next 12 months in English.
 * predictions-si.js says the same in Sinhala.
 *
 * Lists of 12 texts follow the signs (Aries to Pisces) for character and mind. For the other
 * topics they follow the house in which the ruler of the topic's house sits (1 to 12).
 * The list of 27 follows the nakshatras.
 *
 * The texts leave out death, illness, divorce and dates of events on purpose. A birth chart
 * cannot tell these things, and reading them can frighten people.
 * The dates in "The next 12 months" say when the planets move on, not when something happens.
 */

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
const nth = (house) => ORDINALS[house - 1];
const the = (planet) => (planet === 'Sun' || planet === 'Moon' ? `the ${planet}` : planet);
const The = (planet) => the(planet).replace('the', 'The'); // for the start of a sentence
const and = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

export default {
  title: 'Predictions',
  note: 'What Sri Lankan astrology traditionally reads from this chart. These are not proven facts or advice. The small lines show which part of the chart each reading comes from.',

  topics: {
    character: 'Character',
    mind: 'Mind and feelings',
    talents: 'Natural talents',
    education: 'Education',
    career: 'Career',
    money: 'Money',
    marriage: 'Love and marriage',
    children: 'Children',
    parents: 'Parents',
    siblings: 'Brothers and sisters',
    friends: 'Friends and helpers',
    property: 'Home, land and vehicles',
    travel: 'Travel and life abroad',
    challenges: 'Challenges',
    period: 'The period running now',
  },

  character: [
    'You are quick, brave and direct. You like to be the first to start something, and you dislike waiting.',
    'You are calm, loyal and hard to push. You enjoy comfort, good food and beautiful things, and you finish what you begin.',
    'You are curious, talkative and quick to learn. You love variety, and doing the same thing every day tires you.',
    'You are caring and protective, and you remember everything. Family means a great deal to you, and your mood follows the people around you.',
    'You are proud, warm and generous. People notice you, and you like to lead and to be respected.',
    'You are careful, practical and good with details. You like order, and you are often harder on yourself than on others.',
    'You are friendly, fair and charming. You look for balance and peace, and you think of both sides before you decide.',
    'You are strong-willed, private and determined. You feel things deeply, and you do not give up easily.',
    'You are honest, hopeful and fond of freedom. You like to learn, to travel and to say what you think.',
    'You are serious, patient and responsible. You plan for the long term, and success often grows with age.',
    'You think in your own way and care about what is fair. You make friends easily, but you also need your own space.',
    'You are kind, gentle and full of imagination. You sense how others feel, and quiet time gives you new strength.',
  ],
  energy: (theme) => `Much of your energy goes into ${theme}.`,

  mind: [
    'Your feelings are quick and honest. You can get angry fast, and you forgive just as fast.',
    'You need peace, comfort and people you can trust. Once you love someone, your feelings are steady.',
    'Your mind is always busy. Talking, reading and new ideas lift your mood, and too much silence makes you restless.',
    'You feel everything deeply. Home and family give you strength, and you remember both kindness and hurt for a long time.',
    'You have a warm heart and need to feel valued. Praise gives you energy, and cold words hurt more than you show.',
    'You think a lot before you can relax. Order and useful work calm you, so try not to worry about small things.',
    'You are happiest when people get along. Arguments upset you, and music, beauty and good company restore you.',
    'Your feelings are strong, but you keep them to yourself. You trust people slowly, and then you trust them for life.',
    'You are hopeful and recover quickly from a bad day. Freedom, travel and learning keep your spirits high.',
    'You look calm even when you are not. Goals and duty keep you steady, but let the people close to you know how you feel.',
    'You look at feelings from a distance and think before you react. Friends and causes you believe in matter a lot to you.',
    'You have a soft heart and take on the moods of others. Prayer, music or time near water brings you peace.',
  ],

  talents: [
    'You act fast and are quick to help. Healing, sport, driving and anything that needs a quick start suit you.',
    'You can carry heavy responsibility without giving up. You are creative and determined, and you see things through.',
    'You cut through confusion and see what is true. Judging, teaching, cooking and any work that needs a sharp eye suit you.',
    'You make things grow and look beautiful. Art, farming, design and winning people over come easily to you.',
    'You love to search and explore. Research, travel, writing and finding new things suit your curious mind.',
    'You learn a lot from difficult times and come back stronger. You are good at hard problems, technology and research.',
    'You can always begin again. You are good at teaching, giving hope and making people feel at home.',
    'You look after people well, and they trust you easily. Teaching, advising and caring for others suit you.',
    'You understand people quickly, and your words have an effect. Strategy, business and psychology are your strengths.',
    'You carry yourself like a leader and respect tradition. You are good at leading, organising and keeping family customs alive.',
    'You know how to enjoy life and help others enjoy it. Music, art, hosting and entertaining are your gifts.',
    'You keep your promises, so people rely on you. You are good at managing, helping and building lasting friendships.',
    'You are clever with your hands and quick with words. Crafts, writing, healing and selling come easily to you.',
    'You have an eye for shape, colour and style. Design, building, fashion and photography suit you.',
    'You are independent, and you bend without breaking. Trade, travel and talking with all kinds of people suit you.',
    'Once you choose a goal, you do not let go. Your strengths are focus, debate and leading a group to a result.',
    'You make and keep friends everywhere. You are good at teamwork, organising and working far from home.',
    'You protect others and handle pressure well. You are good at leading, managing and solving problems on your own.',
    'You go to the root of things. Research, medicine, philosophy and investigation suit you.',
    'You speak with confidence and do not accept defeat easily. You are good at persuading, performing and inspiring people.',
    'You win slowly, but you win for good. Your strengths are patience, honesty and leading by example.',
    'You learn by listening. Languages, teaching, music and giving advice are natural talents of yours.',
    'You have rhythm, energy and a feel for timing. Music, sport, property and working in a team suit you.',
    'You see what others miss, and you like to work alone. Healing, science, technology and research suit you.',
    'You have strong beliefs and can move people with words. Writing, speaking and working for a good cause suit you.',
    'You are calm, thoughtful and wise. You are good at giving advice, caring for others and long projects.',
    'You guide and protect others gently. Travel, art and caring for animals or children suit you.',
  ],

  education: [
    'You learn best in your own way and at your own speed. You may become known for a subject that you love.',
    'You learn well by listening and speaking. Languages, finance and what your family teaches you can take you far.',
    'You learn by doing. Writing, media, technology and practical courses suit you.',
    'You study best in a calm place close to home. What you learn at school stays useful all your life.',
    'Learning comes naturally to you. You understand quickly, and you may also enjoy teaching others.',
    'You do well with discipline and regular practice. Exams and competitions bring out your best.',
    'You learn best with others. Study partners, discussions and meeting people teach you a lot.',
    'You like subjects that go deep. Research, science or psychology may suit you, even if results come slowly.',
    'Higher study is good for you. A good teacher, or subjects such as law, religion and philosophy, can open doors.',
    'You learn with a career in mind. Practical qualifications bring you respect at work.',
    'You learn through friends and groups. What you study can later become a good income.',
    'Quiet study suits you. Learning far from home, or in another country, may go well for you.',
  ],

  career: [
    'You make your own way. Working for yourself or leading a team suits you, and people know you by your work.',
    'Work with money, food, speech or a family business suits you. Your words help you to earn.',
    'Work that needs courage and communication suits you: media, sales, writing, technology or travel.',
    'Work with homes, land, vehicles, farming or education suits you. Working from home may also be good for you.',
    'Teaching, training or creative work suits you. You do well where new ideas are welcome.',
    'You stay strong where others give up. Health care, law or any work that solves problems suits you.',
    'You do well with a partner, or face to face with customers. Business, trade and advising people suit you.',
    'Your career may change direction more than once. Research, insurance or investigation, away from the spotlight, suits you.',
    'Teachers and older people may bring your career luck. Teaching, law, travel or religious work suits you.',
    'Work is one of your strongest areas. You accept responsibility easily and can reach a high position.',
    'Friends and contacts move your career forward. Large organisations or sales suit you, and your income can grow step by step.',
    'Work abroad or behind the scenes suits you: hospitals, charities, hotels or foreign companies.',
  ],

  money: [
    'You earn through your own effort. Money follows when you believe in your skills.',
    'You have a good sense for money and can save. Your family can be a support.',
    'Money comes through your own courage and skills. Small steps bring more than one big chance.',
    'Your money often goes into a home, land or a vehicle. Property and family support are good for you.',
    'Your ideas and your knowledge can earn money. Enjoy life, but stay away from risky bets.',
    'You earn through steady work. Keeping loans small and paying them off early gives you peace of mind.',
    'Partners, customers or marriage may improve your money. Put agreements in writing.',
    'Money comes in waves, and sometimes from where you do not expect it. Savings help you through the quiet times.',
    'Luck is often on your side with money. Giving some of it away also makes you happy.',
    'Your career is your main source of money. As your position grows, your income grows too.',
    'Earning comes easily to you, and you may have more than one source of income.',
    'Money comes quickly and goes quickly, often for travel, family or good causes. A simple budget is your best friend.',
  ],

  marriage: [
    'Your partner matters a great deal to you. You attract people easily, and a good marriage gives you confidence.',
    'Marriage brings family and money matters closer together. Kind words at home keep the love strong.',
    'You need a partner who is also a friend. Someone who talks, travels and tries new things with you suits you.',
    'You look for a calm, loyal partner. A comfortable home matters to you both.',
    'Love comes first for you. Romance, laughter and shared interests keep your marriage happy.',
    'You and your partner may see daily matters differently. Sharing the work fairly and staying patient make you strong together.',
    'Marriage is one of your strongest areas. Tradition sees a supportive partner, and the two of you treat each other as equals.',
    'Your relationship may go through changes that make it deeper. Trust and open talk, also about money, matter most.',
    'Your partner may bring you luck. You may meet through study, travel or religion, and you share the same values.',
    'Your partner may be busy or successful at work. You do well when you support each other’s careers.',
    'Love may grow out of friendship. Your partner can support your hopes and your income.',
    'Your partner may come from far away, or the two of you may live abroad. Quiet time together keeps you close.',
  ],

  children: [
    'Children bring out the best in you. They look up to you and follow your example.',
    'You give children a warm family and good manners. Meals and stories together mean a lot to them.',
    'You are like a friend to children. You teach them to be brave and to speak up.',
    'Children feel safe with you. A happy home is the best thing that you give them.',
    'You have a natural gift with children. Time with them brings you real joy.',
    'You take good care of children and teach them discipline. Leave time for play as well.',
    'You and your partner raise children as a team. They learn from how the two of you treat each other.',
    'Your bond with children grows deeper with time. Patience and listening bring you closer.',
    'Children bring you luck and pride. You teach them values, faith and a love of learning.',
    'You like to see children do well, and you may be proud of what they achieve. Praise the effort too, not only the result.',
    'Children fill your home with friends and life. Later on, they may be a support to you.',
    'You are gentle with children. Even if work or travel keeps you apart, unhurried time together means the most.',
  ],

  parents: {
    gifts: [
      'your confidence', 'your way with words and money', 'your courage', 'your love of home',
      'your ideas and your love of learning', 'your sense of duty', 'your way with people',
      'your strength in hard times', 'your faith and values', 'your ambition',
      'your gift for making friends', 'your kindness and imagination',
    ],
    each: (mother, father) => `You may get ${mother} from your mother, and ${father} from your father.`,
    both: (gift) => `You may get ${gift} from both of your parents.`,
  },

  siblings: [
    'You often take the lead among your brothers and sisters. They look to you for courage.',
    'Brothers, sisters and cousins support you. Be fair and clear with them about money.',
    'You can have a strong, lively bond with your brothers and sisters. Talking often keeps it alive.',
    'Home and family events bring you and your brothers and sisters together.',
    'You share interests, jokes and ideas with your brothers and sisters. They may also be close to your children.',
    'You may argue at times, but you are there for each other when it counts. Help without keeping score.',
    'A brother or sister may become a partner in business, or introduce you to important people.',
    'The bond may change over the years and become deeper. Small disagreements are best settled early.',
    'Brothers and sisters may bring you luck. You may travel, study or worship together.',
    'A brother or sister may help your career, or you may help theirs.',
    'Your brothers and sisters are also your friends. Plans that you make together often succeed.',
    'A brother or sister may live far away, perhaps abroad. Regular calls keep you close.',
  ],

  friends: [
    'People like you quickly. Help often comes when you ask for it yourself.',
    'Old friends and friends of the family are your best support, also in money matters.',
    'You make friends through messages, hobbies and neighbours. A short meeting often turns into real help.',
    'You like a few close friends who feel like family. Your home is a good place to bring people together.',
    'You make friends through shared interests, study and fun. Creative friends bring you new ideas.',
    'Friends from work are important to you. Choose people who give as much as they take.',
    'Your partner or your business contacts bring you useful friends. You do well in pairs and in teams.',
    'You trust only a few people, but those friendships go deep. Help may come when you least expect it.',
    'Teachers, older people and friends from other places bring you luck.',
    'You meet helpful people through your work. Someone in a high position may support you.',
    'Friends are one of your greatest strengths. A wide circle helps your plans to succeed.',
    'You may have good friends abroad or far away. You also help people quietly, without telling others.',
  ],

  property: [
    'A home of your own matters to you, and you may get it through your own effort.',
    'Family help or savings may bring you a home. You like it to be comfortable and well kept.',
    'A home or vehicle may come through your own hard work, perhaps after moving a few times.',
    'Home and property are strong areas for you. A comfortable house and a good vehicle fit your life.',
    'Your home is full of life, learning and creativity. Property may also benefit your children.',
    'Buying a home may take extra work or a loan. Read every paper carefully before you sign.',
    'A home or vehicle may come through marriage or a partner. Agree clearly on who owns what.',
    'You may move, rebuild or share in family property. Check the papers before you agree to anything.',
    'Luck helps you with home and land. A home near a school, nature or a place of worship may suit you.',
    'Your career may bring you a home and vehicles. You may even work with land or buildings.',
    'Property may become a source of income for you, and friends may help you to find it.',
    'You may live far from where you were born, or own a home abroad. A quiet place suits you best.',
  ],

  travel: [
    'Travel is in your nature. You get used to new countries easily, and living abroad for a time may suit you.',
    'Your trips may have to do with family or money. If you plan the costs well, travel may also bring an income.',
    'You enjoy short trips and a change of place. Travel with friends, brothers or sisters suits you.',
    'You may move far from your first home, but your tie to it always stays strong.',
    'Travel for study or art, or together with children, brings you joy.',
    'You may travel for work or to help others. Check your documents and allow extra time for small delays.',
    'Marriage or business may take you to another country. You travel best with a partner.',
    'A sudden journey may change the way you see life. Keep some money aside for surprises.',
    'Long journeys are good for you. A pilgrimage, study or life abroad may bring you luck.',
    'Your career may take you abroad, or connect you with foreign companies.',
    'Friends abroad open doors for you. A journey may help one of your big hopes along.',
    'Faraway places pull you strongly. Life abroad may suit you, and so may quiet places to rest.',
  ],

  challenges: [
    'You are often your own toughest critic. Rest, a regular day and asking for help make things lighter.',
    'Sharp words, or disagreements about money, can cause trouble. Speak gently and keep clear accounts.',
    'Rushing and arguing cost you energy. Take a breath before you answer, and finish one thing at a time.',
    'Worries at home can follow you to work. Keep the two apart, and solve small problems early.',
    'Thinking too much can hold you back. Trust your first idea, and do not take every opinion to heart.',
    'You handle problems better than most people. Competition and hard work make you stronger, as long as you also rest.',
    'Misunderstandings with partners can slow you down. Say clearly what you expect, and write down what you agree.',
    'Problems look bigger when you keep them to yourself. Talk to someone you trust, and ask for help early.',
    'You may disagree about beliefs, or with teachers and older people. Listening with an open mind helps more than winning.',
    'Pressure and competition at work can tire you. Steady effort is better than quick fights.',
    'Not every friend wants the best for you. Be careful with loans between friends, and keep your goals realistic.',
    'Unfinished tasks and hidden worries drain your energy. Sleep well, clear small debts and leave the past behind.',
  ],

  /** What each house is about, for the character and the current period. */
  themes: [
    'yourself and new beginnings', 'money and family', 'courage, skills and brothers or sisters',
    'home, mother and property', 'learning, ideas and children', 'daily work, service and solving problems',
    'marriage and partnership', 'change and deep study', 'luck, faith and higher learning',
    'career and reputation', 'income and friends', 'faraway places, rest and giving',
  ],

  periods: {
    ketu: 'It is a time to let go of what you no longer need, and to look inside yourself.',
    venus: 'It is a time for relationships, comfort, art and enjoying life.',
    sun: 'It is a time to step forward, take responsibility and be seen.',
    moon: 'It is a time for family, feelings and caring for others. Moods and plans may change often.',
    mars: 'It is a time of energy and action. Put it into hard work, and keep your temper.',
    rahu: 'It is a time of ambition, change and new or foreign things. Check twice before you trust.',
    jupiter: 'It is a time of learning, growth and good advice. Teachers and children may play a part.',
    saturn: 'It is a time for patience and steady work. Results come slowly, but they last.',
    mercury: 'It is a time for study, trade, writing and meeting people.',
  },
  period: (planet, meaning) => `You are in the main period of ${the(planet)}. ${meaning}`,
  subPeriods: {
    ketu: 'quiet and letting go',
    venus: 'love, comfort and beauty',
    sun: 'confidence and responsibility',
    moon: 'feelings and family',
    mars: 'energy and action',
    rahu: 'ambition and change',
    jupiter: 'learning and good advice',
    saturn: 'patience and hard work',
    mercury: 'study, business and conversation',
  },
  subPeriod: (planet, brings, until) => `Until ${until}, ${the(planet)} also brings ${brings}.`,
  firstSubPeriod: (until) => `Its opening part lasts until ${until}.`,
  mainThemes: (themes) => `The main themes now: ${themes.join('; ')}.`,

  /** The next 12 months. The lists of 12 follow the signs counted from the Moon sign. */
  year: {
    title: 'The next 12 months',
    note: (from, to) => `From ${from} to ${to}. These are traditional readings, not proven facts or advice. The dates show when the planets move on, not when something will happen.`,
    themes: 'Main themes',
    points: 'Turning points',
    areas: 'Work, money and family',
    noPoints: 'No big change this year. The main themes stay the same for all 12 months.',

    planets: { jupiter: 'Growth and help', saturn: 'Patience and work', rahu: 'Ambition and change' },
    jupiter: [
      'Hope and confidence grow. It is a good time to learn something new and to look after yourself.',
      'Money and family get a helping hand. It is a good time to save, and to talk things over at home.',
      'Help comes when you take the first step. Practise a skill, write, and keep in touch with brothers, sisters and neighbours.',
      'Home becomes more important. It is a good time to repair something, plan a move or spend more time with your family.',
      'Learning, creative work and children bring joy. It is a good time for a course or an exam.',
      'Your daily work grows, and so may your list of tasks. Good habits and a clear plan help you most.',
      'Partnerships grow. It is a good time to work with others, and to give more time to someone you love.',
      'Growth happens quietly. Study something in depth, and ask for advice before you share or borrow money.',
      'Luck, teachers and travel are on your side. It is a good time to study, to make a long journey or to help others.',
      'Your work gets more attention. New duties may come, so choose the ones that fit your plans.',
      'Income and friendships grow. It is a good time to ask for support and to follow a big hope.',
      'Rest, giving and faraway places matter more. Plan your spending, and leave room for quiet time.',
    ],
    saturn: [
      'You may feel that a lot depends on you. Do one thing at a time, sleep well, and do not promise too much.',
      'Money needs care. Keep simple accounts, buy only what you need, and speak gently at home.',
      'Hard work pays off. You have the strength to finish what you started.',
      'Home needs time and patience. Repairs and papers may take longer, so start early.',
      'Study and plans go slowly, but they go deep. Be patient with children and with yourself.',
      'You can solve old problems now. A regular day and steady work bring good results.',
      'Partnerships need patience. Say clearly what you expect, and write down what you agree.',
      'Changes take time. Avoid quick decisions about money, and finish open paperwork.',
      'Your beliefs and plans are put to the test. Learn step by step, and prepare long journeys carefully.',
      'Work asks more of you. Steady effort is noticed, even if the reward comes later.',
      'Slow and steady work brings income. Old friends are worth more than quick contacts.',
      'Spending and duties may grow. Keep some money aside, and make time to rest.',
    ],
    rahu: (theme) => `New wishes and unusual ideas touch this part of life most: ${theme}. Check the facts twice before you decide something new.`,
    also: (themes) => `For part of the year, this theme also touches ${themes.join('; ')}.`,

    enters: (planet, sign) => `${The(planet)} moves into ${sign}`,
    returns: (planet, sign) => `${The(planet)} goes back into ${sign}`,
    turns: {
      jupiter: (theme) => `What can grow now: ${theme}.`,
      saturn: (theme) => `What needs patience now: ${theme}.`,
      rahu: (theme) => `Where new wishes go now: ${theme}.`,
    },
    main: (planet) => `The main period of ${the(planet)} begins`,
    sub: (planet) => `The sub-period of ${the(planet)} begins`,
    brings: (what) => `It brings ${what}.`,

    areaNames: { work: 'Work', money: 'Money', family: 'Family' },
    work: {
      support: 'Work has good support. It is a year to ask for more responsibility, to apply for something new or to show what you can do.',
      both: 'There is support at work, but also more to do. What you build step by step can last.',
      patience: 'Work needs patience. Keep your promises, learn something useful, and do not decide in a hurry.',
      quiet: 'Work stays steady, without a strong push from outside. How far you get depends mostly on your own plans.',
    },
    money: {
      support: 'Money has good support. It is a good year to save regularly and to prepare something bigger.',
      both: 'Income can grow, but slowly. Make a simple plan for the year and stay with it.',
      patience: 'Money needs care. Keep some aside, and think twice before you lend or borrow.',
      quiet: 'Money stays much the same. Small, regular savings do more than one big step.',
    },
    family: {
      support: 'Family life is warm. It is a good year for a celebration, a move or more time together.',
      both: 'Family brings joy and also duties. Share the work at home, and talk early when something bothers you.',
      patience: 'Family needs your time and patience. Listen first, and solve small problems before they grow.',
      quiet: 'Family life stays calm. A regular meal or a trip together keeps you close.',
    },
    /** When the support begins or ends during the year. */
    best: {
      until: (date) => `The best time for it lasts until ${date}.`,
      from: (date) => `The best time for it begins on ${date}.`,
      between: (from, to) => `The best time for it is from ${from} to ${to}.`,
    },

    why: {
      place: (planet, signs, numbers) => (
        `${The(planet)} is in ${and(signs)}, the ${and(numbers.map(nth))} sign${numbers.length > 1 ? 's' : ''} from the Moon sign.`
      ),
      area: (numbers, planets) => (
        `Read from the ${and(numbers.map(nth))} sign${numbers.length > 1 ? 's' : ''} from the Moon sign. ${
          planets.length ? `Influenced by ${and(planets)}.` : 'Jupiter and Saturn do not influence it for long.'}`
      ),
    },
  },

  /** What a planet adds to the house it is in. */
  gifts: {
    sun: 'confidence', moon: 'warmth', mars: 'energy', mercury: 'quick thinking', jupiter: 'wisdom',
    venus: 'charm', saturn: 'patience', rahu: 'ambition', ketu: 'independence',
  },
  adds: ([[planet, gift], ...others]) => (
    `Here ${the(planet)} adds ${and([gift, ...others.map(([name, more]) => `${the(name)} ${more}`)])}.`
  ),

  /** Education and children share a house, so the same planets are put in other words for children. */
  childrenLearn: (gifts) => `They can learn ${and(gifts)} from you.`,

  /** The planets that stand for a topic besides the ruler of its house. */
  helpers: {
    education: {
      mercury: { of: 'learning', strong: 'which helps you to study', weak: 'so give yourself more time to study' },
    },
    marriage: {
      venus: { of: 'love', strong: 'which brings warmth and affection', weak: 'so take time to show your love' },
    },
    children: { jupiter: { of: 'children', strong: 'which makes this bond warmer' } },
    siblings: {
      mars: { of: 'brothers and sisters', strong: 'which makes this bond stronger', weak: 'so look after this bond' },
    },
    property: {
      mars: { of: 'land', strong: 'which helps when you buy land', weak: 'so take your time before you buy land' },
      venus: { of: 'vehicles', strong: 'which helps when you choose a vehicle', weak: 'so choose vehicles with care' },
    },
    challenges: {
      saturn: { of: 'hard work', strong: 'so you can keep going for a long time', weak: 'so take hard work step by step' },
    },
  },
  helper: (planet, strength, words) => (
    `${The(planet)}, the planet of ${words.of}, is ${strength} in this chart, ${words[strength]}.`
  ),

  /** The small line under each prediction, which says where it comes from. */
  why: {
    lagna: (sign) => `The lagna is ${sign}.`,
    moonSign: (sign) => `The Moon is in ${sign}.`,
    nakshatra: (name) => `The Moon is in the nakshatra ${name}.`,
    house: (house, sign, planets) => (
      `The ${nth(house)} house is ${sign}${planets.length ? `, with ${and(planets.map(the))} in it` : ''}.`
    ),
    ruler: (planet, house) => `Its ruler, ${the(planet)}, is in the ${nth(house)} house.`,
    helper: (planet, sign) => `${The(planet)} is in ${sign}.`,
    parents: (mother, father) => (
      `The ruler of the 4th house (mother) is in the ${nth(mother)} house. The ruler of the 9th house (father) is in the ${nth(father)}.`
    ),
    period: (planet, until) => `The main period of ${the(planet)} lasts until ${until}.`,
    themes: (planet, house, ruled) => (
      `${The(planet)} is in the ${nth(house)} house${ruled.length ? ` and rules the ${and(ruled.map(nth))}` : ''}.`
    ),
  },
};
