export type StudentCategory = 'infantil' | 'juvenil' | 'adulto' | 'professor';

export interface BeltInfo {
  name: string;
  color: string;
  secondaryColor?: string;
  textColor?: string;
}

export const BELTS: Record<StudentCategory, BeltInfo[]> = {
  infantil: [
    { name: 'Branca', color: '#FFFFFF', textColor: '#000' },
    { name: 'Branca/Cinza', color: '#FFFFFF', secondaryColor: '#808080' },
    { name: 'Cinza', color: '#808080' },
    { name: 'Cinza/Preta', color: '#808080', secondaryColor: '#1a1a1a' },
    { name: 'Branca/Amarela', color: '#FFFFFF', secondaryColor: '#FFD700', textColor: '#000' },
    { name: 'Amarela', color: '#FFD700', textColor: '#000' },
    { name: 'Amarela/Preta', color: '#FFD700', secondaryColor: '#1a1a1a', textColor: '#000' },
    { name: 'Branca/Laranja', color: '#FFFFFF', secondaryColor: '#FF8C00', textColor: '#000' },
    { name: 'Laranja', color: '#FF8C00' },
    { name: 'Laranja/Preta', color: '#FF8C00', secondaryColor: '#1a1a1a' },
    { name: 'Branca/Verde', color: '#FFFFFF', secondaryColor: '#228B22', textColor: '#000' },
    { name: 'Verde', color: '#228B22' },
    { name: 'Verde/Preta', color: '#228B22', secondaryColor: '#1a1a1a' },
  ],
  juvenil: [
    { name: 'Branca', color: '#FFFFFF', textColor: '#000' },
    { name: 'Azul', color: '#0047AB' },
    { name: 'Roxa', color: '#6A0DAD' },
    { name: 'Marrom', color: '#5C3317' },
    { name: 'Preta', color: '#1a1a1a' },
  ],
  adulto: [
    { name: 'Branca', color: '#FFFFFF', textColor: '#000' },
    { name: 'Azul', color: '#0047AB' },
    { name: 'Roxa', color: '#6A0DAD' },
    { name: 'Marrom', color: '#5C3317' },
    { name: 'Preta', color: '#1a1a1a' },
  ],
  professor: [
    { name: 'Preta', color: '#1a1a1a' },
    { name: 'Preta-Coral', color: '#1a1a1a', secondaryColor: '#FF4040' },
    { name: 'Coral', color: '#FF4040' },
    { name: 'Vermelha', color: '#CC0000' },
  ],
};

export const MAX_DEGREES: Record<StudentCategory, number> = {
  infantil: 4,
  juvenil: 4,
  adulto: 4,
  professor: 10,
};

export const CATEGORY_LABELS: Record<StudentCategory, string> = {
  infantil: 'Infantil',
  juvenil: 'Juvenil',
  adulto: 'Adulto',
  professor: 'Professor/Mestre',
};
