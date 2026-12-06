/* =========================================================
   URBAN CITY — Datos de Catálogos y Productos Reales
   ========================================================= */

window.UC_CATALOG_DATA = {
  catalogs: [
    {
      id: "monos",
      code: "CATÁLOGO 01",
      title: "Baggy",
      description: "Pantalones Baggy deportivos de algodón fleece en 4 colores: Negro, Crema, Gris y Camel.",
      image: "assets/monos-coleccion.jpg",
      countLabel: "4 Colores"
    },
    {
      id: "audio",
      code: "CATÁLOGO 02",
      title: "AirPods",
      description: "AirPods inalámbricos sellados con cancelación activa de ruido y estuche de carga.",
      image: "assets/audifonos-anc.jpg",
      countLabel: "1 Modelo"
    }
  ],

  categories: [
    { id: "all", label: "Todos los Productos" },
    { id: "monos", label: "Baggy" },
    { id: "audio", label: "AirPods" }
  ],

  products: [
    {
      id: "uc-mn-01",
      sku: "UC-MN01",
      name: "Baggy Negro",
      category: "monos",
      categoryLabel: "Baggy",
      price: 17.0,
      badge: "TOP VENTAS",
      limited: false,
      featuredOrder: 1,
      image: "assets/mono-negro.jpg",
      description:
        "Pantalón Baggy de corte recto en felpa suave de alto gramaje color negro, pretina elástica con cordón blanco y logo bordado tono sobre tono.",
      sizes: ["M"],
      colors: [
        { name: "Negro / Cordón Blanco", hex: "#111114" }
      ]
    },
    {
      id: "uc-mn-02",
      sku: "UC-MN02",
      name: "Baggy Crema",
      category: "monos",
      categoryLabel: "Baggy",
      price: 17.0,
      badge: "NUEVO DROP",
      limited: false,
      featuredOrder: 2,
      image: "assets/mono-crema.jpg",
      description:
        "Pantalón Baggy de pierna recta en tono crema hueso suave, cintura elástica ajustable con cordón y detalle de logo bordado en tono arena.",
      sizes: ["M"],
      colors: [
        { name: "Crema Hueso", hex: "#f0e3ca" }
      ]
    },
    {
      id: "uc-mn-03",
      sku: "UC-MN03",
      name: "Baggy Gris",
      category: "monos",
      categoryLabel: "Baggy",
      price: 17.0,
      badge: "ESENCIAL",
      limited: false,
      featuredOrder: 3,
      image: "assets/mono-gris.jpg",
      description:
        "Pantalón Baggy clásico en gris jaspeado urbano, tejido fleece cómodo de caída holgada con bolsillos laterales y bordado blanco.",
      sizes: ["M"],
      colors: [
        { name: "Gris Jaspeado", hex: "#8e9299" }
      ]
    },
    {
      id: "uc-mn-04",
      sku: "UC-MN04",
      name: "Baggy Camel",
      category: "monos",
      categoryLabel: "Baggy",
      price: 17.0,
      badge: "EDICIÓN LIMITADA",
      limited: true,
      featuredOrder: 4,
      image: "assets/mono-camel.jpg",
      description:
        "Pantalón Baggy en tono tierra camel cálido, felpa gruesa de tacto suave con pretina elástica, bolsillos laterales y bordado dorado.",
      sizes: ["M"],
      colors: [
        { name: "Camel / Bronce", hex: "#9c7853" }
      ]
    },
    {
      id: "uc-au-01",
      sku: "UC-AU01",
      name: "AirPods Pro ANC Sellados",
      category: "audio",
      categoryLabel: "AirPods",
      price: 23.0,
      badge: "STOCK DISPONIBLE",
      limited: false,
      featuredOrder: 5,
      image: "assets/audifonos-anc.jpg",
      description:
        "AirPods en caja sellada de fábrica con cancelación activa de ruido (ANC), sonido envolvente, controles táctiles y estuche de carga.",
      sizes: ["Única"],
      colors: [
        { name: "Blanco Sellado", hex: "#f5f5f5" }
      ]
    }
  ]
};
