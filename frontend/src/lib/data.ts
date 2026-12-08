// Datos de demostración. En la app real vendrían del servidor (puntos, perfiles)
// o del propio móvil (chats, recibos, Mis abrazos).

export type HugType = 'rapido' | 'largo' | 'animo' | 'celebracion' | 'alegria' | 'conexion';
export type Circle = 'conocidos' | 'amigos' | 'verificados';
export type Level = 'Bronce' | 'Plata' | 'Oro';

export const HUG_TYPES: { id: HugType; label: string; emoji: string }[] = [
  { id: 'rapido', label: 'Rápido', emoji: '⚡' },
  { id: 'largo', label: 'Largo', emoji: '🫂' },
  { id: 'animo', label: 'De ánimo', emoji: '💪' },
  { id: 'celebracion', label: 'De celebración', emoji: '🎉' },
  { id: 'alegria', label: 'De alegría', emoji: '😊' },
  { id: 'conexion', label: 'De conexión', emoji: '✨' },
];

export const CIRCLES: { id: Circle; label: string; desc: string }[] = [
  { id: 'conocidos', label: 'Conocidos', desc: 'Solo personas que ya conoces' },
  { id: 'amigos', label: 'Amigos de amigos', desc: 'A un abrazo de distancia de tu red' },
  { id: 'verificados', label: 'Desconocidos verificados', desc: 'Con selfie verificado' },
];

export type Punto = {
  id: string;
  name: string;
  barrio: string;
  desc: string;
  x: number; // posición en el mini mapa (0–1)
  y: number;
  guardian?: string;
  sponsor?: string;
};

export const PUNTOS: Punto[] = [
  { id: 'sol', name: 'Plaça del Sol', barrio: 'Gràcia', desc: 'Junto a la entrada del parking, en el centro de la plaza', x: 0.56, y: 0.22, guardian: 'Núria' },
  { id: 'diamant', name: 'Plaça del Diamant', barrio: 'Gràcia', desc: 'Al lado de la escultura de la Colometa', x: 0.62, y: 0.17 },
  { id: 'catalunya', name: 'Plaça de Catalunya', barrio: 'Eixample', desc: 'En la fuente del lado de Rambla de Catalunya', x: 0.5, y: 0.52, guardian: 'Jordi' },
  { id: 'ciutadella', name: 'Arc de Triomf', barrio: 'Sant Pere', desc: 'Bajo el arco, lado del paseo', x: 0.7, y: 0.5 },
  { id: 'reial', name: 'Plaça Reial', barrio: 'Ciutat Vella', desc: 'En la fuente central de las Tres Gracias', x: 0.47, y: 0.68 },
  { id: 'gat', name: 'El Gat del Raval', barrio: 'Raval', desc: 'Junto a la escultura del gato de Botero', x: 0.38, y: 0.64, sponsor: 'Cafetería Abraçada' },
  { id: 'estel', name: "L'Estel Ferit", barrio: 'Barceloneta', desc: 'Frente a la escultura de los cubos, en la arena', x: 0.62, y: 0.82 },
  { id: 'sants', name: 'Parc de l’Espanya Industrial', barrio: 'Sants', desc: 'En la entrada principal, junto al dragón', x: 0.2, y: 0.5 },
];

export type Person = {
  id: string;
  name: string;
  color: string;
  rating: number;
  avales: number;
  distance: number; // a cuántos abrazos de ti
  via?: string;
  level: Level;
  bio: string;
};

export const PEOPLE: Person[] = [
  { id: 'marta', name: 'Marta', color: '#FF8A7A', rating: 4.9, avales: 23, distance: 1, level: 'Oro', bio: 'Abrazos largos y de los que recargan.' },
  { id: 'ana', name: 'Ana', color: '#7AA7FF', rating: 4.8, avales: 12, distance: 2, via: 'Marta', level: 'Plata', bio: 'Recién llegada a Barcelona 🌻' },
  { id: 'pau', name: 'Pau', color: '#5CC8A8', rating: 4.7, avales: 9, distance: 2, via: 'Marta', level: 'Plata', bio: 'Profe de yoga en Gràcia.' },
  { id: 'lucia', name: 'Lucía', color: '#C58AF9', rating: 5.0, avales: 41, distance: 3, level: 'Oro', bio: 'Guardiana los martes en Plaça del Sol.' },
  { id: 'omar', name: 'Omar', color: '#F5B84A', rating: 4.6, avales: 7, distance: 3, level: 'Bronce', bio: 'Erasmus desde Marrakech.' },
  { id: 'carla', name: 'Carla', color: '#FF7DB0', rating: 4.9, avales: 30, distance: 1, level: 'Oro', bio: 'Abrazos de celebración, siempre.' },
  { id: 'iker', name: 'Iker', color: '#6CC4E8', rating: 4.5, avales: 5, distance: 2, via: 'Carla', level: 'Bronce', bio: 'Me mudé hace un mes, ¡hola!' },
  { id: 'sofia', name: 'Sofía', color: '#A3C95B', rating: 4.95, avales: 37, distance: 3, level: 'Oro', bio: 'Estrella fugaz desde Lisboa.' },
];

export const personById = (id: string) => PEOPLE.find((p) => p.id === id);
export const puntoById = (id: string) => PUNTOS.find((p) => p.id === id);
export const hugTypeById = (id: HugType) => HUG_TYPES.find((t) => t.id === id)!;

// Colores del encuentro: cada grupo levanta su móvil con este color.
export const MEET_COLORS = [
  { name: 'Turquesa', hex: '#1FBFB0' },
  { name: 'Violeta', hex: '#8B5CF6' },
  { name: 'Amarillo', hex: '#F7C531' },
  { name: 'Azul', hex: '#3B82F6' },
  { name: 'Verde', hex: '#34B36B' },
  { name: 'Rosa', hex: '#F25CA2' },
];

// Niveles provisionales (los umbrales están "pendientes de decidir").
export const LEVELS: { level: Level; min: number; perks: string }[] = [
  { level: 'Bronce', min: 0, perks: 'Insignia en el perfil y más puntos por abrazo' },
  { level: 'Plata', min: 300, perks: 'Premium gratis y entrada gratis a los eventos de HugzUp' },
  { level: 'Oro', min: 800, perks: 'Vales de marcas colaboradoras, prioridad en la Golden Hour y poder ser guardián del punto' },
];

export const POINTS_PER_HUG = 50;
export const HUGZ_PER_HUG = 10;
export const SPECIAL_HUG_COST = 30;

export function levelFor(points: number) {
  let idx = 0;
  LEVELS.forEach((l, i) => {
    if (points >= l.min) idx = i;
  });
  const next = LEVELS[idx + 1];
  return { ...LEVELS[idx], next, progress: next ? (points - LEVELS[idx].min) / (next.min - LEVELS[idx].min) : 1 };
}
