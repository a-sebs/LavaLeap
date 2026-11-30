import { SUMMIT_HEIGHT } from './config';

// Todos los textos de la trama en un solo sitio, para seguir ampliándola sin tocar la lógica

export const INTRO: string[] = [
  'Tras sobrevivir al Monte Ardiente, Kira aceptó el encargo más lejano posible: estudiar los volcanes de otro mundo.',
  'Bajó a la Gran Sima de Nyx-7 a tomar muestras... y el planeta despertó bajo sus botas.',
  `NOVA, la IA de su nave:\n«El cable se fundió y la lava sube. La Colibrí está ${SUMMIT_HEIGHT} metros sobre ti. Trepa, Kira.»`,
];

// Mensajes de radio que aparecen al alcanzar cada altura (en metros)
export const RADIO: { height: number; text: string }[] = [
  { height: 0, text: 'NOVA: Empieza por los salientes. La roca firme no falla.' },
  { height: 30, text: 'NOVA: Naves a la deriva y criaturas en las paredes. ¡Úsalas para subir!' },
  { height: 90, text: 'NOVA: Son trepadores nativos. No muerden: súbete a su caparazón.' },
  { height: 150, text: 'KIRA: Estas naves son antiguas... alguien más intentó salir de aquí.' },
  { height: 210, text: 'NOVA: Los trepadores suben contigo. Tampoco quieren arder.' },
  { height: 265, text: 'NOVA: ¡Veo tu casco! Baliza encendida. Un último tramo.' },
];

export const DEFEAT_LINE = 'NOVA: «Señal perdida... Inténtalo otra vez, Kira.»';

export const EPILOGUE =
  'La Colibrí despega mientras la Gran Sima se llena de lava. En la bolsa de muestras algo golpea desde dentro: un huevo de trepador está a punto de abrirse...';
