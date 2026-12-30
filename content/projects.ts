export interface Project {
  id: string
  name: string
  field: string
  summary: string
  challenge: string
  decisions: string[]
  tools: string[]
  image: string
  alt: string
  website?: string
  source?: string
}

export const projects: Project[] = [
  {
    id: 'ventika',
    name: 'Ventika',
    field: 'Comercio · Aplicación web progresiva',
    summary:
      'Una tienda puede registrar ventas, controlar existencias y cobrar fiados desde el mismo lugar, incluso cuando falla la conexión.',
    challenge:
      'Empecé con Dulce Calle, una aplicación para una dulcería de barrio. Al llevarla a otros comercios, vender un par de zapatos exigía algo más que cambiar el nombre de la tienda.',
    decisions: [
      'Separé las existencias por talla para que vender un par del 40 no altere el inventario del 39.',
      'Guardé las ventas pendientes en el dispositivo con Dexie para poder sincronizarlas al recuperar la conexión.',
      'Incorporé los fiados y abonos al historial de cada cliente. Así, tanto el negocio como el comprador pueden consultar el saldo.',
    ],
    tools: ['Next.js', 'NestJS', 'PostgreSQL', 'Prisma', 'Dexie'],
    image: '/proyectos/ventika.webp',
    alt: 'Acceso a Ventika para comercios y consulta de saldo para clientes',
    website: 'https://ventikaa.vercel.app/',
    source: 'https://github.com/teka369/ventika',
  },
  {
    id: 'rec',
    name: 'R.E.C',
    field: 'Educación · Plataforma multiinstitucional',
    summary:
      'Refuerzo Educativo Complementario reúne horarios, materiales y recuperaciones de varios colegios en una plataforma con accesos por rol.',
    challenge:
      'Una secretaría organiza grupos y horarios. Un docente comparte materiales y un estudiante consulta sus actividades. Cada persona necesita ver solo la información que le corresponde.',
    decisions: [
      'Organicé los permisos por institución y por rol para separar los espacios de cada colegio.',
      'Relacioné materias, grupos y horarios con los materiales y las recuperaciones que consulta cada estudiante.',
      'Añadí pruebas de integración y recorridos de extremo a extremo con una base de datos desechable.',
    ],
    tools: ['Next.js', 'TypeScript', 'NestJS', 'PostgreSQL', 'Prisma'],
    image: '/proyectos/rec.jpg',
    alt: 'Página de inicio de Refuerzo Educativo Complementario con accesos para la comunidad educativa',
  },
  {
    id: 'dusklight',
    name: 'Dusklight',
    field: 'Fotografía · Galería digital',
    summary:
      'Un portafolio de fotografía en el que las imágenes llevan el ritmo y el visitante puede pasar de una sesión a los servicios del estudio.',
    challenge:
      'El estudio necesitaba enseñar su trabajo y explicar qué tipo de sesiones ofrecía sin que la interfaz compitiera con las fotos.',
    decisions: [
      'Usé un fondo oscuro y reservé el color de acento para los enlaces y las acciones principales.',
      'Diseñé la galería para que las imágenes conservaran su protagonismo en pantallas grandes y pequeñas.',
    ],
    tools: ['React', 'TypeScript', 'Tailwind CSS'],
    image: '/proyectos/dusklight.png',
    alt: 'Página del estudio fotográfico Dusklight con una fotografía en blanco y negro',
  },
  {
    id: 'luxentium',
    name: 'Luxentium',
    field: 'Servicios digitales · Sitio empresarial',
    summary:
      'Un sitio para que negocios que empiezan puedan explorar servicios de desarrollo web, revisar proyectos y solicitar una cotización.',
    challenge:
      'Quien quiere su primera página web necesita saber qué puede contratar y cómo pedir una propuesta, aunque no conozca las tecnologías.',
    decisions: [
      'Organicé la navegación alrededor de servicios, ejemplos y contacto, con un acceso directo a la cotización.',
      'Construí secciones reutilizables en React para presentar los servicios y adaptar el contenido a distintos tamaños de pantalla.',
    ],
    tools: ['React', 'TypeScript', 'Tailwind CSS'],
    image: '/proyectos/luxentium.png',
    alt: 'Portada de Luxentium con accesos a cotización y portafolio',
    website: 'https://www.luxentium.top/',
  },
]
