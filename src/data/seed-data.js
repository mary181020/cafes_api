// Демо-дані «Кав'ярні» (міста, особливості та кав'ярні вигадані/демо).
// Частина кав'ярень описана вручну, решту до 60+ генерує buildCafes() детерміновано.

export const cities = [
  { name: 'Львів', region: 'Львівська область' },
  { name: 'Київ', region: 'Київська область' },
  { name: 'Івано-Франківськ', region: 'Івано-Франківська область' },
  { name: 'Тернопіль', region: 'Тернопільська область' },
  { name: 'Одеса', region: 'Одеська область' },
  { name: 'Дніпро', region: 'Дніпропетровська область' },
  { name: 'Вінниця', region: 'Вінницька область' },
  { name: 'Ужгород', region: 'Закарпатська область' },
];

export const features = [
  'Wi-Fi',
  'Пет-френдлі',
  'Спешелті кава',
  'Літня тераса',
  'Сніданки весь день',
  'Альтернативне молоко',
  'Робочі місця з розетками',
  'Власна випічка',
];

const cafe = (name, city, address, rating, hasSeating, websiteUrl, description, featureNames) => ({
  name,
  city,
  address,
  rating,
  hasSeating,
  websiteUrl,
  description,
  features: featureNames,
});

const handcrafted = [
  cafe(
    'Ранковий Фільтр',
    'Львів',
    'вул. Коперника, 14',
    5,
    true,
    'https://example.com/rankovyi-filtr',
    'Затишна кавʼярня з фільтр-кавою власного обсмаження та тихим двориком.',
    ['Спешелті кава', 'Wi-Fi', 'Робочі місця з розетками', 'Альтернативне молоко'],
  ),
  cafe(
    'Цукор і Кардамон',
    'Львів',
    'вул. Староєврейська, 9',
    5,
    true,
    null,
    'Ароматна кава зі спеціями, свіжі круасани й теплі вечірні розмови.',
    ['Власна випічка', 'Пет-френдлі', 'Альтернативне молоко'],
  ),
  cafe(
    'Світанок на Валах',
    'Львів',
    'вул. Підвальна, 5',
    4,
    true,
    null,
    'Місце для ранкової кави та сніданків неподалік історичного центру.',
    ['Сніданки весь день', 'Літня тераса', 'Wi-Fi'],
  ),
  cafe(
    'Північний Еспресо',
    'Київ',
    'вул. Велика Васильківська, 42',
    5,
    true,
    'https://example.com/pivnichnyi-espresso',
    'Лаконічна кавʼярня з акцентом на еспресо-бленди та швидке обслуговування.',
    ['Спешелті кава', 'Альтернативне молоко', 'Wi-Fi'],
  ),
  cafe(
    'Двір Лаванди',
    'Київ',
    'вул. Рейтарська, 19',
    4,
    true,
    null,
    'Зелений дворик, домашні десерти та спокійна атмосфера вдень.',
    ['Літня тераса', 'Пет-френдлі', 'Власна випічка'],
  ),
  cafe(
    'Подільський Ростер',
    'Київ',
    'вул. Спаська, 11',
    null,
    false,
    null,
    'Невеликий корнер обсмаження з дегустаціями та кавою із собою.',
    ['Спешелті кава', 'Альтернативне молоко'],
  ),
  cafe(
    'Карпатський Кут',
    'Івано-Франківськ',
    'вул. Незалежності, 28',
    5,
    true,
    null,
    'Теплий простір із гірським настроєм, сирниками та кавою.',
    ['Власна випічка', 'Сніданки весь день', 'Пет-френдлі'],
  ),
  cafe(
    'Став і Кава',
    'Тернопіль',
    'вул. Валова, 7',
    4,
    true,
    null,
    'Кавʼярня для неспішних прогулянок і роботи за ноутбуком.',
    ['Wi-Fi', 'Робочі місця з розетками', 'Літня тераса'],
  ),
  cafe(
    'Бриз та Пінка',
    'Одеса',
    'пров. Віце-Адмірала Жукова, 4',
    4,
    true,
    null,
    'Світла кавʼярня з холодними кавовими напоями та легкими сніданками.',
    ['Літня тераса', 'Альтернативне молоко', 'Сніданки весь день'],
  ),
  cafe(
    'Дніпровський Берег',
    'Дніпро',
    'вул. Короленка, 16',
    3,
    true,
    null,
    'Зручна кавʼярня для зустрічей і роботи протягом дня.',
    ['Wi-Fi', 'Робочі місця з розетками'],
  ),
];

function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ADJECTIVES = [
  'Тиха',
  'Ранкова',
  'Тепла',
  'Сонячна',
  'Затишна',
  'Свіжа',
  'Пряна',
  'Вечірня',
  'Міська',
  'Світла',
  'Кавова',
  'Зелена',
];

const NOUNS = [
  'Кава',
  'Чашка',
  'Крамниця',
  'Майстерня',
  'Тераса',
  'Веранда',
  'Хвилина',
  'Зустріч',
  'Пауза',
  'Арома',
  'Пінка',
  'Кімната',
];

const STREETS = [
  'вул. Шевченка',
  'вул. Франка',
  'вул. Січових Стрільців',
  'вул. Садова',
  'вул. Зелена',
  'вул. Центральна',
  'просп. Свободи',
  'вул. Лесі Українки',
];

const DESCRIPTIONS = [
  'Затишна кавʼярня для щоденних кавових пауз і зустрічей.',
  'Місце з акцентом на свіжу випічку та привітний сервіс.',
  'Підходить для спокійної роботи за ноутбуком і розмов.',
  'Ароматна кава, десерти та комфортна атмосфера у будь-яку пору дня.',
];

const pick = (random, items) => items[Math.floor(random() * items.length)];

/** Повертає count кав'ярень: спершу ручні, далі — детерміновано згенеровані */
export function buildCafes(count) {
  const random = createRandom(2026);
  const result = handcrafted.slice(0, count);
  const used = new Set(result.map((item) => item.name.toLowerCase()));
  let counter = 1;

  while (result.length < count) {
    const baseName = `${pick(random, ADJECTIVES)} ${pick(random, NOUNS)}`;
    const candidate = used.has(baseName.toLowerCase()) ? `${baseName} #${counter++}` : baseName;
    if (used.has(candidate.toLowerCase())) continue;
    used.add(candidate.toLowerCase());

    const street = pick(random, STREETS);
    const building = 1 + Math.floor(random() * 120);
    const chosenFeatures = features.filter(() => random() < 0.35);
    if (chosenFeatures.length === 0) {
      chosenFeatures.push(pick(random, features));
    }

    result.push({
      name: candidate,
      city: pick(random, cities).name,
      address: `${street}, ${building}`,
      rating: random() < 0.15 ? null : 1 + Math.floor(random() * 5),
      hasSeating: random() < 0.8,
      websiteUrl: null,
      description: pick(random, DESCRIPTIONS),
      features: chosenFeatures,
    });
  }

  return result;
}
