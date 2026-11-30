// src/data/legalContent.js

export const UPDATED = "11 de noviembre de 2026";

/* Datos de la empresa. Si completas legalName o ruc, se mostrarán solos. */
export const COMPANY = {
  brand: "GRUPO RPC",
  legalName: "", // Razón social (opcional)
  ruc: "",       // RUC (opcional)
  address: "Huancayo, Junín - Perú",
  phone: "940207752",
  whatsapp: "908808403",
  email: "gecolimp.perucompras@outlook.com",
  schedule: [
    ["Lunes a viernes", "8:00 - 18:30"],
    ["Sábados", "9:00 - 12:00"],
  ],
};

export const LEGAL_ORDER = ["terminos", "privacidad", "cookies"];

export const LEGAL_DOCS = {
  /* ====================================================== */
  cookies: {
    path: "/cookies",
    short: "Política de cookies",
    title: "Política de Cookies",
    intro:
      "Te explicamos qué son las cookies, cuáles usa el sitio de GRUPO RPC, para qué sirven y cómo puedes aceptarlas, rechazarlas o cambiar tu decisión en cualquier momento.",
    sections: [
      {
        id: "que-son",
        title: "¿Qué son las cookies?",
        text: [
          "Las cookies son pequeños archivos o registros que un sitio web guarda en tu navegador o dispositivo cuando lo visitas. Sirven para que el sitio recuerde información sobre tu visita, como tu sesión o tus preferencias, y funcione de forma correcta y segura.",
          "En esta política también llamamos “cookies” a tecnologías similares, como el almacenamiento local del navegador (localStorage), cuando cumplen una función equivalente.",
        ],
      },
      {
        id: "uso",
        title: "Cómo usamos las cookies en GRUPO RPC",
        text: [
          "Usamos cookies necesarias para que puedas navegar por el sitio, iniciar sesión para consultar precios y disponibilidad, y realizar tus pedidos con seguridad. Estas cookies no requieren tu consentimiento porque sin ellas el servicio no puede funcionar.",
          "Solo con tu autorización podremos usar cookies opcionales de personalización, analítica y marketing. Si no las aceptas, el sitio sigue funcionando con normalidad.",
        ],
      },
      {
        id: "tipos",
        title: "Tipos de cookies",
        list: [
          "Necesarias: permiten la navegación, mantener tu sesión, proteger el acceso a tu cuenta y recordar tus decisiones sobre cookies. Siempre están activas.",
          "De personalización: recuerdan tus preferencias de uso para adaptar la experiencia a ti. Solo se activan si las aceptas.",
          "De analítica: nos ayudan a entender, de forma agregada, cómo se usa el sitio para mejorar el catálogo y la navegación. Solo se activan si las aceptas.",
          "De marketing: permiten mostrarte ofertas y comunicaciones más relevantes. Solo se activan si las aceptas.",
        ],
        after: [
          "Si en el futuro incorporamos nuevas herramientas que usen cookies opcionales, estas permanecerán desactivadas hasta que des tu consentimiento y actualizaremos esta política.",
        ],
      },
      {
        id: "detalle",
        title: "Detalle de lo que guarda el sitio",
        table: {
          head: ["Elemento", "Finalidad", "Categoría", "Duración"],
          rows: [
            [
              "rpc_cookie_consent",
              "Guarda tus decisiones sobre cookies para no preguntarte en cada visita.",
              "Necesaria",
              "Hasta que borres los datos del navegador o actualicemos esta política",
            ],
            [
              "Sesión de usuario",
              "Mantiene tu inicio de sesión y protege el acceso a tu cuenta, precios y pedidos.",
              "Necesaria",
              "Mientras dure tu sesión; se elimina al cerrar sesión",
            ],
          ],
        },
      },
      {
        id: "terceros",
        title: "Recursos y enlaces de terceros",
        text: [
          "Para mostrarte el sitio cargamos algunos recursos alojados por terceros, como tipografías, iconos e imágenes. Al cargarlos, el proveedor puede recibir datos técnicos de tu navegador, como tu dirección IP.",
          "Además, el sitio incluye enlaces a WhatsApp, Facebook, Instagram y TikTok. Al abrirlos sales de nuestro sitio y pasan a aplicar las políticas de cookies y privacidad de cada plataforma, sobre las que GRUPO RPC no tiene control.",
        ],
      },
      {
        id: "gestionar",
        title: "Cómo gestionar tu consentimiento",
        text: [
          "Puedes aceptar todas las cookies, rechazar las opcionales o elegir por categoría desde la ventana de configuración. Tu decisión se guarda en este dispositivo y puedes cambiarla cuando quieras.",
          "También puedes bloquear o eliminar cookies desde los ajustes de tu navegador. Ten en cuenta que, si bloqueas las necesarias, es posible que no puedas iniciar sesión ni realizar pedidos.",
        ],
        cta: { label: "Configurar cookies ahora", action: "cookies" },
      },
      {
        id: "cambios",
        title: "Cambios en esta política",
        text: [
          "Podemos actualizar esta política por cambios legales o técnicos. Cuando el cambio sea relevante, volveremos a pedirte tu decisión. La fecha de la última actualización aparece al inicio de esta página.",
        ],
      },
    ],
  },

  /* ====================================================== */
  terminos: {
    path: "/terminos",
    short: "Términos y condiciones",
    title: "Términos y Condiciones",
    intro:
      "Estas condiciones regulan el uso del sitio web de GRUPO RPC y la compra de productos de limpieza a través de nuestros canales. Léelas antes de registrarte o realizar un pedido.",
    sections: [
      {
        id: "aceptacion",
        title: "Aceptación y alcance",
        text: [
          "Al navegar por el sitio, crear una cuenta o realizar un pedido, aceptas estos Términos y Condiciones y nuestra Política de Privacidad. Si no estás de acuerdo, te pedimos que no uses el sitio.",
          "GRUPO RPC es una empresa distribuidora de productos de limpieza para hogares, oficinas, industrias y comercios, con sede en Huancayo, Junín, Perú.",
        ],
      },
      {
        id: "servicios",
        title: "Servicios del sitio",
        list: [
          "Consulta del catálogo de productos de limpieza, desinfección, accesorios, papel, dispensadores y líneas ecológicas.",
          "Venta al por mayor para comercios y distribuidores, con condiciones especiales y descuentos por volumen.",
          "Venta al por menor para consumidores finales, con entrega a domicilio.",
          "Distribución con cobertura nacional y atención de consultas por teléfono, WhatsApp y correo.",
        ],
        after: [
          "El sitio puede cambiar, ampliarse o suspenderse temporalmente por mantenimiento o por causas fuera de nuestro control.",
        ],
      },
      {
        id: "cuenta",
        title: "Cuenta de usuario",
        text: [
          "Para ver precios, disponibilidad y realizar pedidos es necesario iniciar sesión. Te comprometes a entregar información verdadera, completa y actualizada.",
        ],
        list: [
          "Eres responsable de la confidencialidad de tus credenciales y de toda actividad realizada con tu cuenta.",
          "Debes avisarnos de inmediato si sospechas de un uso no autorizado.",
          "Podemos suspender o cerrar cuentas con datos falsos, uso fraudulento o incumplimiento de estas condiciones.",
        ],
      },
      {
        id: "productos",
        title: "Productos, precios y disponibilidad",
        text: [
          "Hacemos lo posible por que la información del catálogo (descripciones, presentaciones e imágenes) sea precisa. Las imágenes son referenciales y pueden variar según la presentación o la marca disponible.",
          "Los precios, descuentos por volumen y la disponibilidad pueden cambiar sin previo aviso. Se aplicarán los precios vigentes al momento de confirmar tu pedido. Si detectamos un error evidente de precio o stock, te contactaremos para corregirlo o anular el pedido.",
        ],
      },
      {
        id: "pedidos",
        title: "Pedidos y confirmación",
        text: [
          "Realizar un pedido es una solicitud de compra que queda sujeta a la validación de stock, datos y condiciones comerciales. La compra se considera perfeccionada cuando GRUPO RPC la confirma por los canales de contacto que nos hayas indicado.",
          "Para pedidos de mayor volumen, un asesor podrá coordinar contigo condiciones adicionales y formalizarlas mediante contrato o documento equivalente.",
        ],
      },
      {
        id: "facturacion",
        title: "Facturación y comprobantes",
        text: [
          "Emitimos comprobantes de pago electrónicos conforme a la normativa tributaria vigente. Es tu responsabilidad proporcionar datos correctos (nombre o razón social, DNI o RUC y dirección). Una vez emitido el comprobante, los cambios se sujetan a lo que permita la normativa.",
        ],
      },
      {
        id: "entrega",
        title: "Entrega y cobertura",
        text: [
          "Realizamos entregas con cobertura nacional. En la mayoría de zonas el plazo estimado es de 24 a 48 horas, pero puede variar según la ubicación, el volumen del pedido y la disponibilidad. Podrás hacer seguimiento de tu pedido según la información que te brindemos.",
          "Es tu responsabilidad indicar una dirección correcta y contar con una persona que reciba el pedido. Al recibirlo, revisa el estado de los productos y comunícanos cualquier observación cuanto antes.",
        ],
      },
      {
        id: "devoluciones",
        title: "Devoluciones y garantía de satisfacción",
        text: [
          "Si un producto llega dañado, incorrecto o no cumple lo ofrecido, puedes solicitar su cambio o la devolución de tu dinero comunicándote con nosotros por nuestros canales de atención. Los plazos y requisitos específicos se te informarán al momento de la compra o a través de tu asesor.",
          "Para evaluar la solicitud, el producto debe conservarse en condiciones adecuadas y con su presentación original, salvo que la falla sea de fábrica. Esto se entiende sin perjuicio de los derechos que te reconoce el Código de Protección y Defensa del Consumidor.",
        ],
      },
      {
        id: "uso",
        title: "Uso adecuado del sitio",
        list: [
          "No intentes acceder sin autorización a cuentas, sistemas o datos de otros usuarios.",
          "No utilices programas automáticos para extraer información del catálogo ni alteres el funcionamiento del sitio.",
          "No publiques ni envíes contenido ilegal, ofensivo o que vulnere derechos de terceros.",
        ],
        after: [
          "Un uso indebido puede llevar a la suspensión de la cuenta y a las acciones legales correspondientes.",
        ],
      },
      {
        id: "propiedad",
        title: "Propiedad intelectual",
        text: [
          "El logotipo, el diseño, los textos y los elementos propios del sitio pertenecen a GRUPO RPC o se usan con autorización. Las marcas de los productos pertenecen a sus respectivos titulares. No puedes copiar, reproducir ni explotar estos contenidos sin autorización previa y por escrito.",
        ],
      },
      {
        id: "responsabilidad",
        title: "Limitación de responsabilidad",
        text: [
          "Procuramos mantener el sitio disponible y seguro, pero no garantizamos que funcione sin interrupciones ni errores. GRUPO RPC no responde por fallas atribuibles a terceros (proveedores de internet, plataformas externas) ni por eventos de fuerza mayor, en la medida en que la ley lo permita.",
          "El sitio contiene enlaces a plataformas de terceros como WhatsApp o redes sociales; no controlamos su contenido ni sus políticas.",
        ],
      },
      {
        id: "reclamos",
        title: "Consultas, reclamos y quejas",
        text: [
          "Si tienes una consulta, reclamo o queja sobre un producto o servicio, escríbenos o llámanos por los canales de contacto indicados al final de esta página. Registraremos tu caso y te responderemos dentro de los plazos que establece la normativa de protección al consumidor.",
        ],
      },
      {
        id: "modificaciones",
        title: "Modificaciones",
        text: [
          "Podemos actualizar estos términos para reflejar cambios en nuestros servicios o en la ley. La versión vigente es la publicada en esta página, con su fecha de actualización. Si sigues usando el sitio después de un cambio, se entiende que lo aceptas.",
        ],
      },
      {
        id: "ley",
        title: "Ley aplicable y jurisdicción",
        text: [
          "Estos términos se rigen por las leyes de la República del Perú. Cualquier controversia se someterá a los jueces y tribunales competentes conforme a la ley, sin perjuicio de los derechos que correspondan al consumidor.",
        ],
      },
    ],
  },

  /* ====================================================== */
  privacidad: {
    path: "/privacidad",
    short: "Política de privacidad",
    title: "Política de Privacidad",
    intro:
      "En GRUPO RPC cuidamos tus datos personales. Aquí explicamos qué información recopilamos, para qué la usamos, con quién la compartimos y cómo puedes ejercer tus derechos, conforme a la Ley N.º 29733, Ley de Protección de Datos Personales, y su reglamento.",
    sections: [
      {
        id: "responsable",
        title: "Responsable del tratamiento",
        text: [
          "El responsable del tratamiento de tus datos personales es GRUPO RPC, con domicilio en Huancayo, Junín, Perú. Puedes contactarnos por los canales indicados al final de esta página para cualquier consulta sobre esta política.",
        ],
      },
      {
        id: "datos",
        title: "Datos que recopilamos",
        list: [
          "Datos de identificación y contacto: nombre, DNI o RUC, correo electrónico y teléfono, al registrarte, iniciar sesión o hacer un pedido.",
          "Datos de facturación: razón social o nombre, número de documento y dirección fiscal.",
          "Datos de entrega: dirección, referencias y persona que recibe el pedido.",
          "Comunicaciones: mensajes que nos envías por WhatsApp, teléfono o correo para consultas, pedidos o reclamos.",
          "Datos técnicos: dirección IP, tipo de navegador y dispositivo, y tu decisión sobre cookies.",
        ],
        after: [
          "No solicitamos datos sensibles. Te pedimos no enviarlos por nuestros canales.",
        ],
      },
      {
        id: "finalidades",
        title: "Para qué usamos tus datos",
        text: ["Usamos tus datos para las siguientes finalidades necesarias:"],
        list: [
          "Crear y administrar tu cuenta, y permitirte ver precios y disponibilidad.",
          "Gestionar pedidos, coordinar la entrega y hacer seguimiento.",
          "Emitir comprobantes electrónicos y cumplir obligaciones tributarias y contables.",
          "Atender consultas, devoluciones, reclamos y servicio posventa.",
          "Mantener la seguridad del sitio y prevenir fraudes.",
        ],
        after: [
          "Solo si nos das tu consentimiento, también podremos usarlos para enviarte novedades, promociones u ofertas, y para analizar el uso del sitio y mejorarlo. Puedes retirar ese consentimiento cuando quieras sin que afecte tus compras.",
        ],
      },
      {
        id: "legitimacion",
        title: "Consentimiento y base del tratamiento",
        text: [
          "Tratamos tus datos con tu consentimiento libre, previo, expreso e informado, o cuando sea necesario para ejecutar la relación comercial contigo, cumplir obligaciones legales o atender un interés legítimo permitido por la normativa.",
        ],
      },
      {
        id: "compartir",
        title: "Con quién compartimos tus datos",
        text: [
          "No vendemos tus datos personales. Solo los compartimos cuando es necesario y con las medidas adecuadas:",
        ],
        list: [
          "Transportistas y aliados logísticos, para realizar la entrega de tu pedido.",
          "Proveedores de facturación electrónica y servicios tecnológicos (alojamiento, mantenimiento del sitio y herramientas de atención).",
          "Autoridades públicas, cuando una norma o una orden legítima lo exija.",
        ],
        after: [
          "Algunos proveedores tecnológicos pueden almacenar información fuera del Perú. En ese caso procuramos que ofrezcan un nivel de protección adecuado, conforme a la normativa aplicable.",
        ],
      },
      {
        id: "conservacion",
        title: "Cuánto tiempo conservamos tus datos",
        text: [
          "Conservamos tus datos mientras mantengamos una relación comercial contigo y, después, durante los plazos que exijan las normas tributarias, contables y de protección al consumidor. Pasado ese tiempo, los eliminamos o anonimizamos.",
        ],
      },
      {
        id: "derechos",
        title: "Tus derechos",
        text: [
          "Como titular de tus datos puedes ejercer, entre otros, los siguientes derechos:",
        ],
        list: [
          "Información y acceso: saber qué datos tuyos tratamos y cómo.",
          "Rectificación: corregir datos inexactos o incompletos.",
          "Cancelación: solicitar la supresión de tus datos cuando corresponda.",
          "Oposición: oponerte a un tratamiento para finalidades concretas.",
          "Revocar tu consentimiento en cualquier momento.",
        ],
        after: [
          "Para ejercerlos, escríbenos al correo de contacto indicando tu nombre, tu documento de identidad y el derecho que quieres ejercer. Te responderemos dentro de los plazos legales. Si consideras que no atendimos tu solicitud, puedes acudir a la Autoridad Nacional de Protección de Datos Personales.",
        ],
      },
      {
        id: "seguridad",
        title: "Seguridad de la información",
        text: [
          "Aplicamos medidas técnicas, organizativas y legales razonables para proteger tus datos contra acceso no autorizado, pérdida o alteración. Ningún sistema es completamente infalible, por lo que te recomendamos usar contraseñas seguras y no compartirlas.",
        ],
      },
      {
        id: "menores",
        title: "Menores de edad",
        text: [
          "El sitio y la compra de nuestros productos están dirigidos a personas mayores de edad. No recopilamos intencionalmente datos de menores. Si detectamos que se registraron sin autorización de sus padres o tutores, eliminaremos esa información.",
        ],
      },
      {
        id: "cookies",
        title: "Cookies",
        text: [
          "Usamos cookies necesarias y, solo si las aceptas, cookies opcionales. Encuentras el detalle y cómo cambiar tu decisión en nuestra Política de Cookies.",
        ],
        cta: { label: "Ver Política de Cookies", to: "/cookies" },
      },
      {
        id: "cambios",
        title: "Cambios en esta política",
        text: [
          "Podemos actualizar esta política para reflejar cambios legales o en nuestros servicios. Publicaremos la versión vigente en esta página con su fecha de actualización y, si el cambio es importante, te lo comunicaremos por un medio adecuado.",
        ],
      },
    ],
  },
};