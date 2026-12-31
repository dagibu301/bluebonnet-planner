import { SITE_NAME } from "@/app-info";
import type { LandingTexts } from "./types";

export const es: LandingTexts = {
  metaTitle: `${SITE_NAME}: planeador gratis donde tus hábitos crecen en un paisaje`,
  metaDescription:
    "Un planeador en línea gratis con hábitos, calendario, metas y libros, dentro de mundos ilustrados que cambian con la hora del día. Sin cuenta, y puede mostrar tu Google Calendar.",
  title: "Un planeador tranquilo donde tus hábitos crecen en un paisaje",
  subtitle: "Hábitos, calendario, metas y libros en un solo lugar. Gratis y sin cuenta.",
  start: "Empieza aquí",
  nav: { styles: "Estilos", questions: "Preguntas", otherLanguage: "English" },
  haveCopy: "Ya tengo una copia para restaurar",
  inside: {
    title: "Una mirada adentro",
    text: "Cada hábito es una semilla. Cúmplelo hoy y florece en el paisaje. El resto de tu semana también vive ahí.",
    calendar: {
      title: "Un calendario que se mueve contigo",
      text: "Arrastra tareas entre días y horas, repítelas y mira a su lado tus eventos de Google Calendar.",
      alt: "Calendario del mes con tareas de colores y una bandeja para las que no tienen fecha",
    },
    habits: {
      title: "Hábitos sin culpa",
      text: "Todos los días, solo algunos, o cierta cantidad de veces por semana. Descansar a propósito no rompe tu racha.",
      alt: "Tabla de la semana con seis hábitos, los días cumplidos y sus rachas",
    },
    more: [
      { title: "Metas", text: "Mídelas por pasos o con números. Algunas avanzan solas con tus hábitos y los libros que terminas." },
      { title: "Libros", text: "Lleva un separador en lo que lees y un estante para lo que sigue." },
      { title: "Notas", text: "Anota algo antes de que se te olvide y fija lo importante." },
      { title: "Hoy", text: "Tus tareas, eventos y hábitos del día, sobre el paisaje." },
    ],
  },
  styles: {
    title: "Ocho formas de verlo",
    text: "Cada una tiene su propio amanecer, día, atardecer y noche, y siguen tu reloj.",
  },
  questions: {
    title: "Preguntas",
    items: [
      { question: "¿Es gratis?", answer: "Sí, todo. Si te gusta puedes dejar un aporte, pero nada depende de eso." },
      { question: "¿Necesito una cuenta?", answer: "No. Elige algunos hábitos y empieza. No hay que registrarse." },
      {
        question: "¿Dónde se guarda mi información?",
        answer: "En tu navegador, en tu dispositivo. Lo que escribes no se nos envía. Eso también significa que se elimina si borras los datos del navegador, así que puedes descargar una copia cuando quieras.",
      },
      {
        question: "¿Funciona con Google Calendar?",
        answer: "Sí. Puedes conectarlo para ver tus eventos junto a tus tareas, y llevar una tarea a Google Calendar con un botón. La app no puede cambiar ni borrar nada allá.",
      },
      {
        question: "¿Puedo usarlo en el celular?",
        answer: "Sí, en el navegador, con las mismas funciones. Cada dispositivo guarda sus propios datos; para llevarlos, descarga una copia en uno y restáurala en el otro.",
      },
      { question: "¿En qué idiomas está?", answer: "En español y en inglés. Puedes cambiarlo cuando quieras en Ajustes." },
    ],
  },
  ready: { title: "Tu jardín está vacío por ahora", action: "Planta tu primer hábito" },
};
