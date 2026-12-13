/* ==========================================================================
   DSS93 STUDIO — Configuration & Pricing Data
   Change `telegramUsername` in one place to switch all booking links.
   ========================================================================== */

window.DSS93_DATA = {
  config: {
    studioName: "Dss93 Studio",
    city: "Краснодар",
    address: "г. Краснодар, ул. Красных Партизан, 2/12",
    shortAddress: "ул. Красных Партизан, 2/12",
    workHours: "Ежедневно 10:00 – 20:00",
    telegramUsername: "Mr_HeryFord"
  },

  carClasses: [
    {
      id: "sedan",
      name: "Седан / Хэтчбек",
      examples: "Solaris, Jetta, Camry, BMW 3/4",
      multiplier: 1.0,
      svgId: "svg-car-sedan"
    },
    {
      id: "business",
      name: "Бизнес / Спорткупе",
      examples: "BMW 5/8, Panamera, Audi A6/A7",
      multiplier: 1.15,
      svgId: "svg-car-business"
    },
    {
      id: "crossover",
      name: "Кроссовер",
      examples: "RAV4, Tiguan, Macan, BMW X3",
      multiplier: 1.2,
      svgId: "svg-car-crossover"
    },
    {
      id: "suv",
      name: "Внедорожник / Минивэн",
      examples: "BMW X5/X7, Cayenne, Audi Q7/Q8",
      multiplier: 1.35,
      svgId: "svg-car-suv"
    }
  ],

  services: [
    {
      id: "ppf_risk",
      title: "Бронирование PPF: зоны риска",
      shortNote: "Капот, передний бампер, фары, крылья, стойки, зеркала",
      basePrice: 55000,
      scaleByClass: true,
      hours: 8,
      excludes: ["ppf_full"]
    },
    {
      id: "ppf_full",
      title: "Полная оклейка полиуретаном PPF",
      shortNote: "Защита всего кузова прозрачной или матовой плёнкой",
      basePrice: 165000,
      scaleByClass: true,
      hours: 32,
      excludes: ["ppf_risk"]
    },
    {
      id: "color_wrap",
      title: "Оклейка цветной или матовой плёнкой",
      shortNote: "Смена цвета, матовый сатин, локальный стайлинг и антихром",
      basePrice: 135000,
      scaleByClass: true,
      hours: 32,
      excludes: []
    },
    {
      id: "tint_rear",
      title: "Тонирование задней полусферы",
      shortNote: "Классическая плёнка без выгорания и искажений",
      basePrice: 6500,
      scaleByClass: true,
      hours: 2,
      excludes: []
    },
    {
      id: "tint_atherm",
      title: "Атермальная тонировка по ГОСТ",
      shortNote: "Защита салона от жары и УФ на лобовое или передние стёкла",
      basePrice: 8500,
      scaleByClass: false,
      hours: 2,
      excludes: []
    },
    {
      id: "glass_repair",
      title: "Ремонт скола / остановка трещины стекла",
      shortNote: "Заполнение оптическим полимером с сохранением оригинала",
      basePrice: 2500,
      scaleByClass: false,
      hours: 1,
      excludes: []
    },
    {
      id: "glass_polish",
      title: "Полировка или замена автостекла",
      shortNote: "Удаление затёртостей от дворников или герметичная вклейка",
      basePrice: 7000,
      scaleByClass: true,
      hours: 4,
      excludes: []
    },
    {
      id: "pdr_dent",
      title: "Удаление вмятин без покраски (PDR)",
      shortNote: "Выправление градовых и парковочных вмятин, заводской лак",
      basePrice: 3500,
      scaleByClass: false,
      hours: 3,
      excludes: []
    },
    {
      id: "detail_polish",
      title: "Восстановительная полировка + керамика",
      shortNote: "Глубокий блеск, удаление рисок и защитный гидрофобный слой",
      basePrice: 28000,
      scaleByClass: true,
      hours: 14,
      excludes: []
    }
  ]
};
