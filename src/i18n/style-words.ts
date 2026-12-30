import type { ArtStyle, Language } from "@/domain/entities";
import type { Messages } from "./en";

/** Not every style grows flowers: these texts replace the ones that talk about plants. */
export interface StyleWords {
  species: Messages["species"];
  home: Pick<Messages["home"], "bloom" | "garden" | "first" | "firstText">;
  welcome: Pick<Messages["welcome"], "seeds" | "seedsText" | "start">;
  habits: Pick<Messages["habits"], "plant" | "plantShort" | "empty" | "emptyText" | "fullDays" | "flower">;
}

const days = (n: number) => (n === 1 ? "1 day" : `${n} days`);
const dias = (n: number) => (n === 1 ? "1 día" : `${n} días`);

const en: Partial<Record<ArtStyle, StyleWords>> = {
  gridCity: {
    species: {
      bluebonnet: "Robot",
      paintbrush: "Drone",
      sunflower: "Antenna",
      coneflower: "Reactor",
      primrose: "Hologram",
      pricklyPear: "Server",
    },
    home: {
      bloom: (done, total) => (done === total ? "Everything’s online" : `${done} of ${total} online`),
      garden: "Your machines today",
      first: "Build your first habit",
      firstText: "It comes together in the city above and switches on when you do it.",
    },
    welcome: {
      seeds: "Pick your first machines",
      seedsText: "Each habit lights up part of the city when you do it. You can change them later.",
      start: (n) => (n === 0 ? "Start" : `Build ${n} and start`),
    },
    habits: {
      plant: "Build a habit",
      plantShort: "Build",
      empty: "The workshop is empty",
      emptyText: "Each habit is a machine. It comes together with your progress through the day and switches on when you finish.",
      fullDays: (n) => `${days(n)} with everything online`,
      flower: "Machine",
    },
  },
  paperValley: {
    species: {
      bluebonnet: "Crane",
      paintbrush: "Fox",
      sunflower: "Butterfly",
      coneflower: "Rabbit",
      primrose: "Lotus",
      pricklyPear: "Dinosaur",
    },
    home: {
      bloom: (done, total) => (done === total ? "Everything’s unfolded" : `${done} of ${total} unfolded`),
      garden: "Your origami today",
      first: "Fold your first habit",
      firstText: "It takes shape in the valley above and unfolds when you do it.",
    },
    welcome: {
      seeds: "Pick your first figures",
      seedsText: "Each habit fills the valley with paper friends when you do it. You can change them later.",
      start: (n) => (n === 0 ? "Start" : `Fold ${n} and start`),
    },
    habits: {
      plant: "Fold a habit",
      plantShort: "Fold",
      empty: "The valley is empty",
      emptyText: "Each habit is an origami figure. It takes shape with your progress through the day and unfolds when you finish.",
      fullDays: (n) => `${days(n)} with everything unfolded`,
      flower: "Figure",
    },
  },
  deepReef: {
    species: {
      bluebonnet: "Jellyfish",
      paintbrush: "Red coral",
      sunflower: "Anemone",
      coneflower: "Sponge",
      primrose: "Pearl shell",
      pricklyPear: "Seaweed",
    },
    home: {
      bloom: (done, total) => (done === total ? "The whole reef is alive" : `${done} of ${total} alive`),
      garden: "Your reef today",
      first: "Settle your first habit",
      firstText: "It grows on the reef above and draws in the fish when you do it.",
    },
    welcome: {
      seeds: "Pick your first creatures",
      seedsText: "Each habit brings new life to the reef when you do it. You can change them later.",
      start: (n) => (n === 0 ? "Start" : `Settle ${n} and start`),
    },
    habits: {
      plant: "Settle a habit",
      plantShort: "Settle",
      empty: "The reef is quiet",
      emptyText: "Each habit is a sea creature. It grows with your progress through the day and comes alive when you finish.",
      fullDays: (n) => `${days(n)} with the whole reef alive`,
      flower: "Creature",
    },
  },
  littleCosmos: {
    species: {
      bluebonnet: "Ocean world",
      paintbrush: "Volcano world",
      sunflower: "Little sun",
      coneflower: "Ringed planet",
      primrose: "Candy planet",
      pricklyPear: "Garden planet",
    },
    home: {
      bloom: (done, total) => (done === total ? "Everything’s in orbit" : `${done} of ${total} in orbit`),
      garden: "Your planets today",
      first: "Launch your first habit",
      firstText: "It grows from stardust above and lights up its constellation when you do it.",
    },
    welcome: {
      seeds: "Pick your first planets",
      seedsText: "Each habit lights up a constellation when you do it. You can change them later.",
      start: (n) => (n === 0 ? "Start" : `Launch ${n} and start`),
    },
    habits: {
      plant: "Launch a habit",
      plantShort: "Launch",
      empty: "This corner of space is empty",
      emptyText: "Each habit is a planet. It grows with your progress through the day and settles into orbit when you finish.",
      fullDays: (n) => `${days(n)} with everything in orbit`,
      flower: "Planet",
    },
  },
  lanternAlley: {
    species: {
      bluebonnet: "Café",
      paintbrush: "Toy shop",
      sunflower: "Bakery",
      coneflower: "Bookshop",
      primrose: "Flower shop",
      pricklyPear: "Greengrocer",
    },
    home: {
      bloom: (done, total) => (done === total ? "The whole street is open" : `${done} of ${total} open`),
      garden: "Your shops today",
      first: "Open your first habit",
      firstText: "It takes shape on the street above and lights its lanterns when you do it.",
    },
    welcome: {
      seeds: "Pick your first shops",
      seedsText: "Each habit lights its lanterns when you do it. You can change them later.",
      start: (n) => (n === 0 ? "Start" : `Open ${n} and start`),
    },
    habits: {
      plant: "Open a habit",
      plantShort: "Open",
      empty: "The street is still asleep",
      emptyText: "Each habit is a little shop. It gets ready with your progress through the day and opens when you finish.",
      fullDays: (n) => `${days(n)} with the whole street open`,
      flower: "Shop",
    },
  },
  gionStreet: {
    species: {
      bluebonnet: "Carp streamers",
      paintbrush: "Daruma",
      sunflower: "Lucky cat",
      coneflower: "Wisteria",
      primrose: "Cherry tree",
      pricklyPear: "Wishing bamboo",
    },
    home: {
      bloom: (done, total) => (done === total ? "Everything’s fulfilled" : `${done} of ${total} fulfilled`),
      garden: "Your little wonders today",
      first: "Make your first wish",
      firstText: "It takes shape on the street above and comes true when you do it.",
    },
    welcome: {
      seeds: "Pick your first little wonders",
      seedsText: "Each habit brings something to the street when you do it. You can change them later.",
      start: (n) => (n === 0 ? "Start" : `Wish for ${n} and start`),
    },
    habits: {
      plant: "Add a habit",
      plantShort: "Add",
      empty: "The street is quiet",
      emptyText: "Each habit is a small wonder from Japan. It takes shape with your progress through the day and comes true when you finish.",
      fullDays: (n) => `${days(n)} with everything fulfilled`,
      flower: "Little wonder",
    },
  },
};

const es: Partial<Record<ArtStyle, StyleWords>> = {
  gridCity: {
    species: {
      bluebonnet: "Robot",
      paintbrush: "Dron",
      sunflower: "Antena",
      coneflower: "Reactor",
      primrose: "Holograma",
      pricklyPear: "Servidor",
    },
    home: {
      bloom: (done, total) => (done === total ? "Todo en línea" : `${done} de ${total} en línea`),
      garden: "Tus máquinas hoy",
      first: "Arma tu primer hábito",
      firstText: "Se ensambla en la ciudad de arriba y se enciende cuando lo cumples.",
    },
    welcome: {
      seeds: "Elige tus primeras máquinas",
      seedsText: "Cada hábito enciende una parte de la ciudad cuando lo cumples. Luego puedes cambiarlos.",
      start: (n) => (n === 0 ? "Empezar" : `Armar ${n} y empezar`),
    },
    habits: {
      plant: "Armar un hábito",
      plantShort: "Armar",
      empty: "El taller está vacío",
      emptyText: "Cada hábito es una máquina. Se arma con lo que avanzas en el día y se enciende al completarlo.",
      fullDays: (n) => `${dias(n)} con todo en línea`,
      flower: "Máquina",
    },
  },
  paperValley: {
    species: {
      bluebonnet: "Grulla",
      paintbrush: "Zorro",
      sunflower: "Mariposa",
      coneflower: "Conejo",
      primrose: "Loto",
      pricklyPear: "Dinosaurio",
    },
    home: {
      bloom: (done, total) => (done === total ? "Todo desplegado" : `${done} de ${total} desplegados`),
      garden: "Tu origami hoy",
      first: "Dobla tu primer hábito",
      firstText: "Toma forma en el valle de arriba y se despliega cuando lo cumples.",
    },
    welcome: {
      seeds: "Elige tus primeras figuras",
      seedsText: "Cada hábito llena el valle de amigos de papel cuando lo cumples. Luego puedes cambiarlos.",
      start: (n) => (n === 0 ? "Empezar" : `Doblar ${n} y empezar`),
    },
    habits: {
      plant: "Doblar un hábito",
      plantShort: "Doblar",
      empty: "El valle está vacío",
      emptyText: "Cada hábito es una figura de origami. Toma forma con lo que avanzas en el día y se despliega al completarlo.",
      fullDays: (n) => `${dias(n)} con todo desplegado`,
      flower: "Figura",
    },
  },
  deepReef: {
    species: {
      bluebonnet: "Medusa",
      paintbrush: "Coral rojo",
      sunflower: "Anémona",
      coneflower: "Esponja",
      primrose: "Concha con perla",
      pricklyPear: "Alga",
    },
    home: {
      bloom: (done, total) => (done === total ? "Todo el arrecife vive" : `${done} de ${total} con vida`),
      garden: "Tu arrecife hoy",
      first: "Lleva tu primer hábito al arrecife",
      firstText: "Crece en el arrecife de arriba y atrae peces cuando lo cumples.",
    },
    welcome: {
      seeds: "Elige tus primeras criaturas",
      seedsText: "Cada hábito trae vida al arrecife cuando lo cumples. Luego puedes cambiarlos.",
      start: (n) => (n === 0 ? "Empezar" : `Llevar ${n} y empezar`),
    },
    habits: {
      plant: "Sumar un hábito",
      plantShort: "Sumar",
      empty: "El arrecife está en calma",
      emptyText: "Cada hábito es una criatura del mar. Crece con lo que avanzas en el día y cobra vida al completarlo.",
      fullDays: (n) => `${dias(n)} con todo el arrecife vivo`,
      flower: "Criatura",
    },
  },
  littleCosmos: {
    species: {
      bluebonnet: "Mundo océano",
      paintbrush: "Mundo volcán",
      sunflower: "Pequeño sol",
      coneflower: "Planeta con anillos",
      primrose: "Planeta de caramelo",
      pricklyPear: "Planeta jardín",
    },
    home: {
      bloom: (done, total) => (done === total ? "Todo está en órbita" : `${done} de ${total} en órbita`),
      garden: "Tus planetas hoy",
      first: "Lanza tu primer hábito",
      firstText: "Nace del polvo de estrellas y enciende su constelación cuando lo cumples.",
    },
    welcome: {
      seeds: "Elige tus primeros planetas",
      seedsText: "Cada hábito enciende una constelación cuando lo cumples. Luego puedes cambiarlos.",
      start: (n) => (n === 0 ? "Empezar" : `Lanzar ${n} y empezar`),
    },
    habits: {
      plant: "Lanzar un hábito",
      plantShort: "Lanzar",
      empty: "Este rincón del espacio está vacío",
      emptyText: "Cada hábito es un planeta. Crece con lo que avanzas en el día y entra en órbita al completarlo.",
      fullDays: (n) => `${dias(n)} con todo en órbita`,
      flower: "Planeta",
    },
  },
  lanternAlley: {
    species: {
      bluebonnet: "Café",
      paintbrush: "Juguetería",
      sunflower: "Panadería",
      coneflower: "Librería",
      primrose: "Floristería",
      pricklyPear: "Verdulería",
    },
    home: {
      bloom: (done, total) => (done === total ? "Toda la calle está abierta" : `${done} de ${total} abiertas`),
      garden: "Tus tiendas hoy",
      first: "Abre tu primer hábito",
      firstText: "Toma forma en la calle de arriba y enciende sus faroles cuando lo cumples.",
    },
    welcome: {
      seeds: "Elige tus primeras tiendas",
      seedsText: "Cada hábito enciende sus faroles cuando lo cumples. Luego puedes cambiarlos.",
      start: (n) => (n === 0 ? "Empezar" : `Abrir ${n} y empezar`),
    },
    habits: {
      plant: "Abrir un hábito",
      plantShort: "Abrir",
      empty: "La calle sigue dormida",
      emptyText: "Cada hábito es una tiendita. Se prepara con lo que avanzas en el día y abre al completarlo.",
      fullDays: (n) => `${dias(n)} con toda la calle abierta`,
      flower: "Tienda",
    },
  },
  gionStreet: {
    species: {
      bluebonnet: "Carpas al viento",
      paintbrush: "Daruma",
      sunflower: "Gato de la suerte",
      coneflower: "Glicinia",
      primrose: "Cerezo",
      pricklyPear: "Bambú de deseos",
    },
    home: {
      bloom: (done, total) => (done === total ? "Todo cumplido" : `${done} de ${total} cumplidos`),
      garden: "Tus pequeñas maravillas hoy",
      first: "Pide tu primer deseo",
      firstText: "Toma forma en la calle de arriba y se hace realidad cuando lo cumples.",
    },
    welcome: {
      seeds: "Elige tus primeras maravillas",
      seedsText: "Cada hábito trae algo a la calle cuando lo cumples. Luego puedes cambiarlos.",
      start: (n) => (n === 0 ? "Empezar" : `Pedir ${n} y empezar`),
    },
    habits: {
      plant: "Agregar un hábito",
      plantShort: "Agregar",
      empty: "La calle está en calma",
      emptyText: "Cada hábito es una pequeña maravilla de Japón. Toma forma con lo que avanzas en el día y se hace realidad al completarlo.",
      fullDays: (n) => `${dias(n)} con todo cumplido`,
      flower: "Pequeña maravilla",
    },
  },
};

export const STYLE_WORDS: Record<Language, Partial<Record<ArtStyle, StyleWords>>> = { en, es };
