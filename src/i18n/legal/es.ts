import { APP_NAME, CONTACT_EMAIL, MAKER } from "@/app-info";
import type { LegalTexts } from "./types";

export const es: LegalTexts = {
  back: `Volver a ${APP_NAME}`,
  otherLanguage: "Read in English",
  privacy: {
    title: "Política de privacidad",
    updated: "Última actualización: 31 de diciembre de 2026",
    intro: `${APP_NAME} es un planeador personal hecho por ${MAKER}. Esta página explica qué información usa, dónde se guarda y qué puedes hacer al respecto.`,
    sections: [
      {
        title: "En resumen",
        body: [
          [
            "Lo que escribes en el planeador se queda en tu navegador.",
            "No hay cuentas ni tenemos una base de datos con tu información.",
            "Conectar Google Calendar es opcional, y la app solo puede leerlo.",
            "Las estadísticas de uso nunca incluyen lo que escribes, y puedes desactivarlas.",
            "No vendemos tu información ni mostramos anuncios.",
          ],
        ],
      },
      {
        title: "Lo que escribes",
        body: [
          "Tu nombre, hábitos, tareas, metas, libros, notas y ajustes se guardan en el almacenamiento de tu navegador, en tu dispositivo. No se nos envían, así que no podemos verlos ni recuperarlos.",
          "Si eliges “Agregar a Google Calendar” en una tarea, tu navegador abre Google con los datos de esa tarea para que la guardes ahí.",
          "Si borras los datos del navegador, se eliminan. En Ajustes puedes descargar una copia, restaurarla o borrar todo.",
        ],
      },
      {
        title: "Google Calendar",
        body: [
          "Si decides conectar Google Calendar, la app le pide permiso a Google para leer:",
          [
            "La lista de tus calendarios, con sus nombres y colores.",
            "Sus eventos: título, fecha, hora, lugar, enlace y si los rechazaste.",
          ],
          `Lo usamos solo para mostrar tus eventos dentro de tu planeador. ${APP_NAME} no puede crear, cambiar ni borrar nada en tu Google Calendar.`,
          "Nuestro servidor le pide los eventos a Google y se los pasa a tu navegador. No los guarda. Los calendarios que eliges mostrar se guardan en tu navegador.",
          "El permiso que nos da Google se guarda cifrado en una cookie de tu navegador que solo nuestro servidor puede leer. Dura hasta 400 días desde la última vez que lo usaste. Nuestro servidor también mantiene en memoria un pase temporal, por una hora como máximo aproximadamente.",
          "No compartimos tu información de Google con nadie, no la usamos para anuncios, no la vendemos ni la usamos para entrenar modelos de inteligencia artificial, y nadie la lee.",
          "Puedes desconectarlo cuando quieras en Ajustes. Eso borra la cookie y le pide a Google que cancele el permiso. También puedes quitarlo desde tu cuenta de Google: https://myaccount.google.com/connections",
          `El uso y la transferencia que hace ${APP_NAME} de la información recibida de las API de Google cumplen la Política de Datos del Usuario de los Servicios de API de Google, incluidos los requisitos de Uso Limitado: https://developers.google.com/terms/api-services-user-data-policy`,
        ],
      },
      {
        title: "Estadísticas de uso",
        body: [
          "Usamos Google Analytics para entender cómo se usa la app. Recibe:",
          [
            "Qué páginas visitas y qué botones usas.",
            "El estilo de ilustración, el paisaje y el idioma que eliges.",
            "Qué tipo de cosa creas o completas, como un hábito o un libro, pero no su nombre.",
            "Si la conexión con Google Calendar funcionó.",
            "Datos técnicos como tu tipo de dispositivo, tu navegador y tu ubicación aproximada.",
          ],
          "Usa cookies para distinguir una visita de otra. Nunca recibe tu nombre, lo que escribes ni los eventos de tu calendario, y sus funciones de publicidad están apagadas.",
          "En Europa está apagado hasta que tú lo actives.",
          "Puedes activarlo o desactivarlo en Ajustes, en “Tus datos”. Al desactivarlo también se borran sus cookies. Más sobre cómo usa Google esta información: https://policies.google.com/technologies/partner-sites",
        ],
      },
      {
        title: "Otros servicios",
        body: [
          "El sitio está alojado en Netlify. Como cualquier servicio de alojamiento, procesa datos técnicos como tu dirección IP para entregar las páginas y mantenerlas seguras: https://www.netlify.com/privacy/",
          "Los enlaces de “Invítame un café” abren otro sitio, con su propia política de privacidad. Solo recibimos lo que decidas compartir ahí.",
        ],
      },
      { title: "Menores", body: [`${APP_NAME} no está dirigida a menores de 13 años, y no recopilamos su información a sabiendas.`] },
      {
        title: "Cambios",
        body: [
          "Si esta política cambia, actualizaremos esta página y su fecha. Antes de usar tu información de Google de otra manera, te avisaremos y te pediremos permiso.",
        ],
      },
      { title: "Contacto", body: [`Preguntas o solicitudes sobre tu privacidad: ${CONTACT_EMAIL}`] },
    ],
  },
  terms: {
    title: "Términos del servicio",
    updated: "Última actualización: 31 de diciembre de 2026",
    intro: `Estos son los términos para usar ${APP_NAME}, un planeador personal hecho por ${MAKER}. Al usarlo, los aceptas.`,
    sections: [
      {
        title: "Uso de la app",
        body: [
          `Puedes usar ${APP_NAME} gratis para tu organización personal. No la uses para violar la ley, intentar acceder a información de otras personas o interferir con su funcionamiento.`,
        ],
      },
      {
        title: "Tu información",
        body: [
          "Lo que escribes es tuyo. Se guarda solo en tu navegador, así que cuidarlo depende de ti: descarga una copia de vez en cuando. Si borras los datos del navegador o pierdes tu dispositivo, no podemos recuperarlo.",
          "La Política de privacidad explica qué información usa la app.",
        ],
      },
      {
        title: "Google Calendar",
        body: [
          "Conectar Google Calendar es opcional. Tu uso de Google está sujeto a los términos de Google. Los eventos que ves pueden tardar unos minutos en actualizarse, así que revisa Google Calendar para cualquier cosa importante.",
        ],
      },
      {
        title: "Aportes",
        body: [
          "Los aportes por Buy Me a Coffee son voluntarios. No desbloquean nada ni cambian cómo funciona la app para ti. Los pagos los maneja Buy Me a Coffee según sus propios términos.",
        ],
      },
      {
        title: "A quién pertenece cada cosa",
        body: [
          `La app, su nombre, su diseño y sus ilustraciones pertenecen a ${MAKER}. No los copies ni los vendas sin permiso. Algunas partes, como las tipografías, pertenecen a otros y se usan según sus licencias.`,
        ],
      },
      {
        title: "Sin garantías",
        body: [
          `${APP_NAME} se ofrece tal como está. La cuidamos, pero no podemos prometer que siempre esté disponible, que no tenga errores o que sirva para todo propósito. No dependas de ella como único recordatorio de algo importante, como un medicamento o una emergencia.`,
          `Hasta donde la ley lo permita, ${MAKER} no es responsable por pérdidas que resulten de usar la app o de no poder usarla, incluida la pérdida de información. Nada de esto limita derechos que la ley no permite limitar.`,
        ],
      },
      {
        title: "Cambios",
        body: [
          "Podemos cambiar la app, dejar de ofrecerla o actualizar estos términos. Cuando los términos cambien, actualizaremos esta página y su fecha. Si sigues usando la app, se aplican los nuevos términos.",
        ],
      },
      { title: "Contacto", body: [`Preguntas sobre estos términos: ${CONTACT_EMAIL}`] },
    ],
  },
};
