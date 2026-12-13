export const dishPhotos: Partial<Record<string, {
  small: string;
  large: string;
  width: number;
  height: number;
  smallWidth: number;
  author: string;
  source: string;
  license: '3.0' | '4.0';
  alt: { en: string; es: string };
}>> = {
  'traditional-tlayuda': {
    small: '/images/tlayuda-640.webp',
    large: '/images/tlayuda-1200.webp',
    width: 1200,
    height: 818,
    smallWidth: 640,
    author: 'N. Saum',
    source: 'https://commons.wikimedia.org/wiki/File:Tlayuda_con_chorizo_en_Oaxaca.jpg',
    license: '3.0',
    alt: {
      en: 'Tlayuda with chorizo and quesillo on a plate in Oaxaca, Mexico.',
      es: 'Tlayuda con chorizo y quesillo servida en un plato en Oaxaca, México.',
    },
  },
  'mole-negro': {
    small: '/images/mole-negro-480.webp',
    large: '/images/mole-negro-960.webp',
    width: 960,
    height: 626,
    smallWidth: 480,
    author: 'ProtoplasmaKid',
    source: 'https://commons.wikimedia.org/wiki/File:Mole_negro_de_Oaxaca_con_arroz.jpg',
    license: '4.0',
    alt: {
      en: 'Oaxacan black mole with chicken and white rice on a white plate.',
      es: 'Mole negro oaxaqueño con pollo y arroz blanco en un plato blanco.',
    },
  },
};
