// "Elige tu negocio" playground — copy for each business type, per language.
// The 3D diorama (src/scripts/agents/scenes/shop.ts) builds the storefront for
// the `id`; the phone mockup replays `chat`; `pings` / `night` pop up as live
// notifications. Business names on the signs are made up on purpose.
import type { Lang } from '../i18n/utils';

export type BizId = 'food' | 'shop' | 'health' | 'school' | 'home' | 'delivery';

export interface ChatMsg {
  from: 'them' | 'bot';
  text: string;
}

export interface BizType {
  id: BizId;
  emoji: string;
  label: string;
  /** Name painted on the storefront sign. */
  sign: string;
  /** "un restaurante" — used in the note that goes with the booking. */
  noun: string;
  /** "mi restaurante" — used in the call-to-action. */
  owner: string;
  perks: [string, string, string];
  chat: ChatMsg[];
  pings: string[];
  night: string[];
}

export interface PlaygroundCopy {
  eyebrow: string;
  title: string;
  desc: string;
  pickerLabel: string;
  botName: string;
  online: string;
  typeHere: string;
  /** "{owner}" is replaced by the type's `owner`. */
  cta: string;
  /** "{noun}" and "{perks}" (one bullet per line) are replaced. */
  prefill: string;
  clockDay: string;
  clockNight: string;
  types: BizType[];
}

const es: PlaygroundCopy = {
  eyebrow: 'Pruébalo en vivo',
  title: '¿Qué negocio tienes? Mira cómo cobra vida.',
  desc: 'Elige uno y nuestros agentes lo arman frente a ti: tu negocio en internet, atendiendo clientes por WhatsApp de día y de noche.',
  pickerLabel: 'Elige tu tipo de negocio',
  botName: 'Asistente IA',
  online: 'en línea · responde al instante',
  typeHere: 'Escribe un mensaje',
  cta: 'Quiero esto para {owner}',
  prefill: 'Hola, tengo {noun} y me interesa:\n{perks}',
  clockDay: 'Abierto',
  clockNight: '¡sigue vendiendo!',
  types: [
    {
      id: 'food',
      emoji: '🍽️',
      label: 'Restaurante',
      sign: 'La Sazón',
      noun: 'un restaurante',
      owner: 'mi restaurante',
      perks: ['Pedidos por WhatsApp que se atienden solos', 'Carta digital con código QR', 'Reservas online las 24 horas'],
      chat: [
        { from: 'them', text: '¿Tienen delivery a Miraflores? 🛵' },
        { from: 'bot', text: '¡Sí! Llegamos en unos 30 min. ¿Te paso la carta? 📋' },
        { from: 'them', text: 'Un lomo saltado y una chicha, porfa' },
        { from: 'bot', text: '¡Listo! Pedido #128 confirmado ✅ Total S/ 42. Puedes pagar con Yape.' },
      ],
      pings: ['🛒 Nuevo pedido · S/ 42', '📅 Reserva para 4 · 8:00 p. m.', '⭐ Reseña de 5 estrellas'],
      night: ['🌙 Pedido mientras dormías · S/ 65', '🌙 Reserva para mañana · 1:00 p. m.'],
    },
    {
      id: 'shop',
      emoji: '🛍️',
      label: 'Tienda',
      sign: 'Tienda Lima',
      noun: 'una tienda',
      owner: 'mi tienda',
      perks: ['Tienda online que vende las 24 horas', 'Pagos con tarjeta y Yape', 'Stock y pedidos en un solo lugar'],
      chat: [
        { from: 'them', text: 'Hola, ¿tienen la casaca negra en talla M?' },
        { from: 'bot', text: '¡Sí! Quedan 3 en talla M 🖤 ¿Te la separo?' },
        { from: 'them', text: '¡Sí porfa! ¿Envían a Arequipa?' },
        { from: 'bot', text: 'Claro 📦 Llega en 48 h. Aquí tienes tu link de pago seguro 👉' },
      ],
      pings: ['🛒 Nueva venta · S/ 159', '💳 Pago recibido con Yape', '📦 Pedido enviado a Arequipa'],
      night: ['🌙 Venta a las 2:14 a. m. · S/ 89', '🌙 Carrito recuperado · S/ 120'],
    },
    {
      id: 'health',
      emoji: '🩺',
      label: 'Clínica',
      sign: 'Clínica Sana',
      noun: 'una clínica',
      owner: 'mi clínica',
      perks: ['Citas online sin llamadas', 'Recordatorios automáticos por WhatsApp', 'Historial de pacientes ordenado'],
      chat: [
        { from: 'them', text: 'Buenas, ¿hay cita con dermatología esta semana?' },
        { from: 'bot', text: 'Hola 👋 Tenemos jueves 10:00 a. m. o viernes 4:30 p. m. ¿Cuál prefieres?' },
        { from: 'them', text: 'El jueves, por favor' },
        { from: 'bot', text: '¡Agendado! 📅 Te recordaremos un día antes por aquí.' },
      ],
      pings: ['📅 Nueva cita · jueves 10:00', '🔔 Recordatorio enviado', '⭐ Paciente feliz · 5 estrellas'],
      night: ['🌙 Cita agendada a las 11:40 p. m.', '🌙 3 consultas respondidas'],
    },
    {
      id: 'school',
      emoji: '🎓',
      label: 'Academia',
      sign: 'Academia Pro',
      noun: 'una academia',
      owner: 'mi academia',
      perks: ['Matrículas y pagos online', 'Clases y materiales en una app', 'Avisos automáticos a los padres'],
      chat: [
        { from: 'them', text: '¿Cuándo empieza el curso de inglés?' },
        { from: 'bot', text: '¡El lunes 3! 🎉 Clases lun-mié-vie de 7 a 9 p. m. ¿Te inscribo?' },
        { from: 'them', text: 'Sí, ¿cuánto cuesta?' },
        { from: 'bot', text: 'S/ 250 al mes. Te matriculas aquí en 2 minutos 👉' },
      ],
      pings: ['🎓 Nueva matrícula', '💳 Pensión pagada · S/ 250', '📲 Aviso enviado a 120 padres'],
      night: ['🌙 Matrícula a las 10:52 p. m.', '🌙 Tarea entregada por 18 alumnos'],
    },
    {
      id: 'home',
      emoji: '🏠',
      label: 'Inmobiliaria',
      sign: 'Casa Ideal',
      noun: 'una inmobiliaria',
      owner: 'mi inmobiliaria',
      perks: ['Catálogo de propiedades online', 'Visitas que se agendan solas', 'Interesados filtrados para ti'],
      chat: [
        { from: 'them', text: 'Hola, ¿el depa de San Isidro sigue disponible?' },
        { from: 'bot', text: '¡Sí! 3 dormitorios y 95 m² 🏢 ¿Quieres ver el video del recorrido?' },
        { from: 'them', text: '¡Sí! ¿Puedo visitarlo el sábado?' },
        { from: 'bot', text: 'Perfecto, sábado 11:00 a. m. agendado ✅ Te envío la ubicación.' },
      ],
      pings: ['🏠 Nuevo interesado · San Isidro', '📅 Visita agendada · sábado', '🔑 ¡Departamento vendido!'],
      night: ['🌙 Consulta respondida a las 12:30 a. m.', '🌙 2 visitas agendadas'],
    },
    {
      id: 'delivery',
      emoji: '🛵',
      label: 'Delivery',
      sign: 'Envíos Ya',
      noun: 'un negocio de delivery',
      owner: 'mi negocio',
      perks: ['Seguimiento de pedidos en vivo', 'Rutas y repartidores organizados', 'Clientes avisados al instante'],
      chat: [
        { from: 'them', text: '¿Dónde está mi pedido? 😅' },
        { from: 'bot', text: 'Va en camino 🛵 Llega en 12 minutos. Aquí lo sigues en vivo 👉' },
        { from: 'them', text: '¡Genial, gracias!' },
        { from: 'bot', text: '¡A ti! 🙌 Te avisamos apenas llegue a tu puerta.' },
      ],
      pings: ['🛵 Pedido en camino · 12 min', '✅ Entregado en Surco', '📦 32 envíos hoy'],
      night: ['🌙 Pedido programado para mañana', '🌙 15 envíos listos para las 8:00 a. m.'],
    },
  ],
};

const en: PlaygroundCopy = {
  eyebrow: 'Try it live',
  title: 'What kind of business do you run? Watch it come alive.',
  desc: 'Pick one and our agents build it in front of you: your business online, answering customers on WhatsApp day and night.',
  pickerLabel: 'Pick your type of business',
  botName: 'AI assistant',
  online: 'online · replies instantly',
  typeHere: 'Type a message',
  cta: 'I want this for {owner}',
  prefill: 'Hi, I run {noun} and I am interested in:\n{perks}',
  clockDay: 'Open',
  clockNight: 'still selling!',
  types: [
    {
      id: 'food',
      emoji: '🍽️',
      label: 'Restaurant',
      sign: 'La Sazón',
      noun: 'a restaurant',
      owner: 'my restaurant',
      perks: ['WhatsApp orders that handle themselves', 'Digital menu with a QR code', 'Online bookings, 24/7'],
      chat: [
        { from: 'them', text: 'Do you deliver downtown? 🛵' },
        { from: 'bot', text: 'Yes! We get there in about 30 min. Want the menu? 📋' },
        { from: 'them', text: 'One burger and a lemonade, please' },
        { from: 'bot', text: 'Done! Order #128 confirmed ✅ Total $14. Pay by card or link.' },
      ],
      pings: ['🛒 New order · $14', '📅 Table for 4 · 8:00 pm', '⭐ New 5-star review'],
      night: ['🌙 Order while you slept · $22', '🌙 Booking for tomorrow · 1:00 pm'],
    },
    {
      id: 'shop',
      emoji: '🛍️',
      label: 'Store',
      sign: 'Urban Store',
      noun: 'a store',
      owner: 'my store',
      perks: ['An online store that sells 24/7', 'Card and wallet payments', 'Stock and orders in one place'],
      chat: [
        { from: 'them', text: 'Hi, do you have the black jacket in M?' },
        { from: 'bot', text: 'Yes! 3 left in size M 🖤 Shall I hold one for you?' },
        { from: 'them', text: 'Yes please! Do you ship nationwide?' },
        { from: 'bot', text: 'Sure 📦 Arrives in 48 h. Here is your secure payment link 👉' },
      ],
      pings: ['🛒 New sale · $49', '💳 Payment received', '📦 Order shipped'],
      night: ['🌙 Sale at 2:14 am · $29', '🌙 Abandoned cart recovered · $40'],
    },
    {
      id: 'health',
      emoji: '🩺',
      label: 'Clinic',
      sign: 'Clínica Sana',
      noun: 'a clinic',
      owner: 'my clinic',
      perks: ['Online appointments, no phone calls', 'Automatic WhatsApp reminders', 'Tidy patient records'],
      chat: [
        { from: 'them', text: 'Hi, any dermatology slots this week?' },
        { from: 'bot', text: 'Hi 👋 Thursday 10:00 am or Friday 4:30 pm. Which works for you?' },
        { from: 'them', text: 'Thursday, please' },
        { from: 'bot', text: 'Booked! 📅 We will remind you here the day before.' },
      ],
      pings: ['📅 New appointment · Thu 10:00', '🔔 Reminder sent', '⭐ Happy patient · 5 stars'],
      night: ['🌙 Appointment booked at 11:40 pm', '🌙 3 questions answered'],
    },
    {
      id: 'school',
      emoji: '🎓',
      label: 'Academy',
      sign: 'Academia Pro',
      noun: 'an academy',
      owner: 'my academy',
      perks: ['Online enrolment and payments', 'Classes and materials in one app', 'Automatic notices to parents'],
      chat: [
        { from: 'them', text: 'When does the English course start?' },
        { from: 'bot', text: 'Monday the 3rd! 🎉 Mon-Wed-Fri, 7 to 9 pm. Shall I sign you up?' },
        { from: 'them', text: 'Yes, how much is it?' },
        { from: 'bot', text: '$75 a month. Enrol here in 2 minutes 👉' },
      ],
      pings: ['🎓 New enrolment', '💳 Fee paid · $75', '📲 Notice sent to 120 parents'],
      night: ['🌙 Enrolment at 10:52 pm', '🌙 Homework handed in by 18 students'],
    },
    {
      id: 'home',
      emoji: '🏠',
      label: 'Real estate',
      sign: 'Casa Ideal',
      noun: 'a real estate agency',
      owner: 'my agency',
      perks: ['Online property catalogue', 'Viewings that book themselves', 'Leads filtered for you'],
      chat: [
        { from: 'them', text: 'Hi, is the 3-bed apartment still available?' },
        { from: 'bot', text: 'Yes! 3 bedrooms, 95 m² 🏢 Want to see the video tour?' },
        { from: 'them', text: 'Yes! Can I visit on Saturday?' },
        { from: 'bot', text: 'Perfect, Saturday 11:00 am booked ✅ Sending you the location.' },
      ],
      pings: ['🏠 New lead', '📅 Viewing booked · Saturday', '🔑 Apartment sold!'],
      night: ['🌙 Question answered at 12:30 am', '🌙 2 viewings booked'],
    },
    {
      id: 'delivery',
      emoji: '🛵',
      label: 'Delivery',
      sign: 'Envíos Ya',
      noun: 'a delivery business',
      owner: 'my business',
      perks: ['Live order tracking', 'Organised routes and riders', 'Customers notified instantly'],
      chat: [
        { from: 'them', text: 'Where is my order? 😅' },
        { from: 'bot', text: 'On its way 🛵 Arrives in 12 minutes. Track it live here 👉' },
        { from: 'them', text: 'Great, thanks!' },
        { from: 'bot', text: 'Anytime! 🙌 We will ping you the moment it reaches your door.' },
      ],
      pings: ['🛵 Order on its way · 12 min', '✅ Delivered', '📦 32 deliveries today'],
      night: ['🌙 Order scheduled for tomorrow', '🌙 15 deliveries ready for 8:00 am'],
    },
  ],
};

export const PLAYGROUND: Record<Lang, PlaygroundCopy> = { es, en };
