/* D'AMORE — контент сайту: товари, категорії, навігація.
   Тексти взяті з матеріалів бренду (DAmore_Catalog_Texts.txt, голосові повідомлення засновниці).
   Ціни, об'єми та склад не підтверджені — тому на сайті вони позначені як «уточнюється». */
window.DM = window.DM || {};

DM.site = {
  brand: "D’AMORE",
  tagline: "Moment for me",
  instagram: "https://www.instagram.com/the_trend.studio_ls/",
  phone: "+380 (00) 000-00-00",
  address: "м. Київ, вул. Прикладна, 10"
};

DM.nav = [
  { label: "Каталог", href: "catalog.html", dropdown: true },
  { label: "Місія D’AMORE", href: "mission.html" },
  { label: "Блог", href: "blog.html" }
];

DM.categories = [
  {
    id: "cold-reconstruction",
    name: "Холодна реконструкція",
    short: "Колекція Moment for me у п’ять кроків",
    image: "assets/img/collection.webp",
    available: true
  },
  {
    id: "home-care",
    name: "Домашній догляд",
    short: "Ритуали для волосся між візитами до салону",
    image: "assets/img/categories/home-care.webp",
    available: false
  },
  {
    id: "body-care",
    name: "Догляд за тілом",
    short: "Турбота про себе — від голови до кінчиків пальців",
    image: "assets/img/categories/body-care.webp",
    available: false
  },
  {
    id: "accessories",
    name: "Аксесуари",
    short: "Гребінці, крабики та резинки для твого ритуалу",
    image: "assets/img/categories/accessories.webp",
    available: false
  },
  {
    id: "gifts",
    name: "Сертифікати та подарунки",
    short: "Момент для себе — найкращий подарунок",
    image: "assets/img/categories/gifts.webp",
    available: false
  }
];

DM.products = [
  {
    id: "shampoo",
    step: 1,
    label: "SHAMPOO",
    category: "cold-reconstruction",
    name: "Відновлювальний шампунь",
    description: "Очищення, живлення та відновлювальний догляд. Перший крок твого ритуалу D’AMORE Moment for me.",
    hook: "Твій догляд починається з тебе.",
    text: "Відновлювальний шампунь D’AMORE Moment for me — засіб для очищення волосся з акцентом на живлення та відновлювальний догляд. Професійний догляд удома, для якого ти обираєш власний час.",
    purpose: "Очищення, живлення та відновлювальний догляд за волоссям.",
    outro: "Не відкладай турботу про себе на потім.",
    image: "assets/img/products/shampoo.webp",
    alt: "Відновлювальний шампунь D’AMORE Moment for me у флаконі з дозатором"
  },
  {
    id: "mask",
    step: 2,
    label: "HAIR MASK",
    category: "cold-reconstruction",
    name: "Ліпідна маска",
    description: "Інтенсивний відновлювальний догляд і шовковистість волосся. Твій момент турботи з D’AMORE Moment for me.",
    hook: "У твоєму розкладі є місце для тебе.",
    text: "Ліпідна маска D’AMORE Moment for me — засіб для інтенсивного відновлювального догляду за волоссям. Її призначення — відновлення та шовковистість, а місце у твоєму ритуалі — окремий момент уваги до себе.",
    purpose: "Інтенсивний відновлювальний догляд і шовковистість волосся.",
    outro: "Турбота про себе не потребує дозволу.",
    image: "assets/img/products/mask.webp",
    alt: "Ліпідна маска D’AMORE Moment for me у круглій банці"
  },
  {
    id: "defrizzer",
    step: 3,
    label: "DEFRIZZER",
    category: "cold-reconstruction",
    name: "Зволожувальний дифризер",
    description: "Зволоження та догляд за кутикулою волосся. Частина твого ритуалу D’AMORE Moment for me.",
    hook: "Твоє волосся. Твій ритуал.",
    text: "Зволожувальний дифризер D’AMORE Moment for me — засіб для зволоження волосся та догляду за його кутикулою. На пакованні він позначений як третій крок колекції професійного догляду вдома.",
    purpose: "Зволоження та догляд за кутикулою волосся.",
    outro: "Обирай турботу про себе у власному ритмі.",
    image: "assets/img/products/defrizzer.webp",
    alt: "Зволожувальний дифризер D’AMORE Moment for me з дозатором"
  },
  {
    id: "milk",
    step: 4,
    label: "MILK-FLUID",
    category: "cold-reconstruction",
    name: "Молочко для волосся",
    description: "Молочко-флюїд для живлення та сяйва волосся. Твій момент турботи з D’AMORE Moment for me.",
    hook: "Сяйво — частина твого настрою.",
    text: "Молочко для волосся D’AMORE Moment for me — засіб у форматі молочка-флюїду для живлення та сяйва волосся. Частина колекції, яка перетворює домашній догляд на твій особистий ритуал.",
    purpose: "Живлення та сяйво волосся.",
    outro: "Ти у себе в пріоритеті.",
    image: "assets/img/products/milk.webp",
    alt: "Молочко-флюїд D’AMORE Moment for me у флаконі з дозатором",
    gallery: ["assets/img/hero-model.webp"]
  },
  {
    id: "heat-protection",
    step: 5,
    label: "PROTECTING",
    category: "cold-reconstruction",
    name: "Термозахист для волосся",
    description: "Захист волосся від нагрівання під час укладання. Завершальний засіб колекції D’AMORE Moment for me.",
    hook: "Експериментуй зі стилем. Пам’ятай про догляд.",
    text: "Термозахист D’AMORE Moment for me — засіб для захисту волосся від нагрівання під час укладання. На пакованні він позначений як п’ятий крок колекції — турбота про волосся поряд із твоєю свободою змінювати образ.",
    purpose: "Термозахист під час укладання волосся.",
    outro: "Твій стиль. Твої правила.",
    image: "assets/img/products/heat-protection.webp",
    alt: "Термозахист D’AMORE Moment for me у флаконі з розпилювачем"
  }
];

DM.findProduct = id => DM.products.find(p => p.id === id);
DM.findCategory = id => DM.categories.find(c => c.id === id);
