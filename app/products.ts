export interface ProductSpec {
  name: string;
  value: string;
}

export interface ColorVariant {
  name: string;
  hex: string;
  images: string[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: "phones" | "laptops";
  price: number; // in KSh
  image: string; // main image
  gallery: string[]; // gallery images
  description: string;
  longDescription: string;
  specs: ProductSpec[];
  highlights: string[];
  stock: number;
  colors?: ColorVariant[];
}

export const PRODUCTS: Product[] = [
  {
    id: "iphone-15-pro",
    name: "iPhone 15 Pro",
    brand: "Apple",
    category: "phones",
    price: 145000,
    image: "/products/iphone_15_pro.png",
    gallery: [
      "/products/iphone_15_pro.png",
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Titanium design, breakthrough A17 Pro chip, and a powerful camera system.",
    longDescription: "The iPhone 15 Pro is forged in aerospace-grade titanium, making it strong yet incredibly lightweight. Featuring the ground-breaking A17 Pro chip, custom Action button, and the most powerful iPhone camera system ever with advanced 48MP main sensor.",
    highlights: [
      "Aerospace-grade titanium chassis",
      "Next-level A17 Pro chip with 6-core GPU",
      "Advanced 48MP Main camera with ProRES support",
      "USB-C connector with USB 3 speeds"
    ],
    specs: [
      { name: "Material", value: "Titanium Band, Ceramic Shield front, Glass back" },
      { name: "Processor", value: "A17 Pro chip, 6-core CPU, 6-core GPU" },
      { name: "Display", value: "6.1-inch Super Retina XDR OLED (120Hz)" },
      { name: "Camera", value: "48MP Main | 12MP Ultra Wide | 12MP 3x Telephoto" },
      { name: "Battery", value: "Up to 23 hours video playback" },
      { name: "Weight", value: "187 grams" }
    ],
    stock: 12,
    colors: [
      {
        name: "Natural Titanium",
        hex: "#beae9b",
        images: [
          "/products/iphone_15_pro.png",
          "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        name: "Space Black",
        hex: "#232426",
        images: [
          "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&q=80"
        ]
      }
    ]
  },
  {
    id: "macbook-pro-m3",
    name: "MacBook Pro 14\" M3",
    brand: "Apple",
    category: "laptops",
    price: 240000,
    image: "/products/macbook_pro.png",
    gallery: [
      "/products/macbook_pro.png",
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Supercharged M3 chip, Liquid Retina XDR display, and up to 22 hours of battery life.",
    longDescription: "The MacBook Pro 14-inch blasts forward with the M3 chip, an incredibly advanced silicon architecture that brings game-changing performance and capabilities. With a stunning Liquid Retina XDR display and unprecedented battery life, it is the ultimate pro laptop.",
    highlights: [
      "Apple M3 chip with 8-core CPU and 10-core GPU",
      "Stunning Liquid Retina XDR display with 1600 nits peak brightness",
      "Up to 22 hours of battery life for uninterrupted creation",
      "1080p FaceTime HD camera and studio-quality three-mic array"
    ],
    specs: [
      { name: "Processor", value: "Apple M3 Chip (8-core CPU / 10-core GPU)" },
      { name: "Memory", value: "8GB or 16GB Unified Memory" },
      { name: "Storage", value: "512GB SSD" },
      { name: "Display", value: "14.2-inch Liquid Retina XDR (3024 x 1964, 120Hz)" },
      { name: "Ports", value: "SDXC slot, HDMI, 3.5mm jack, MagSafe 3, 2x Thunderbolt 4" },
      { name: "Weight", value: "1.55 kg" }
    ],
    stock: 5,
    colors: [
      {
        name: "Space Gray",
        hex: "#54585a",
        images: [
          "/products/macbook_pro.png",
          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        name: "Silver",
        hex: "#e3e4e5",
        images: [
          "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80"
        ]
      }
    ]
  },
  {
    id: "galaxy-s24-ultra",
    name: "Galaxy S24 Ultra",
    brand: "Samsung",
    category: "phones",
    price: 160000,
    image: "/products/galaxy_s24_ultra.png",
    gallery: [
      "/products/galaxy_s24_ultra.png",
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Titanium exterior, 200MP sensor, built-in S Pen, and Galaxy AI capabilities.",
    longDescription: "Welcome to the era of mobile AI. With Galaxy S24 Ultra in your hands, you can unleash whole new levels of creativity, productivity and possibility. Encased in a durable titanium shield and featuring the iconic built-in S Pen.",
    highlights: [
      "Built-in S Pen for precise note-taking and sketching",
      "Galaxy AI tools: Circle to Search, Live Translate, Note Assist",
      "Epic 200MP camera with Quad Telephoto zoom system",
      "Snapdragon 8 Gen 3 for Galaxy processor"
    ],
    specs: [
      { name: "Material", value: "Titanium frame, Corning Gorilla Armor front" },
      { name: "Processor", value: "Snapdragon 8 Gen 3 for Galaxy" },
      { name: "Display", value: "6.8-inch Dynamic AMOLED 2X QHD+ (120Hz)" },
      { name: "Camera", value: "200MP Main | 50MP + 10MP Telephoto | 12MP Ultra Wide" },
      { name: "Battery", value: "5000 mAh (45W fast charging)" },
      { name: "Weight", value: "232 grams" }
    ],
    stock: 8,
    colors: [
      {
        name: "Titanium Gray",
        hex: "#8A8D8F",
        images: [
          "/products/galaxy_s24_ultra.png",
          "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        name: "Titanium Black",
        hex: "#212224",
        images: [
          "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80"
        ]
      }
    ]
  },
  {
    id: "hp-spectre-x360",
    name: "Spectre x360 14\"",
    brand: "HP",
    category: "laptops",
    price: 185000,
    image: "/products/hp_spectre.png",
    gallery: [
      "/products/hp_spectre.png",
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Premium 2-in-1 convertible with OLED touch display and Intel Core Ultra power.",
    longDescription: "The HP Spectre x360 2-in-1 laptop automatically adapts to your surroundings for the best on-screen picture. Step up your performance with the Intel Core Ultra processor and experience incredible contrast on the OLED touchscreen display.",
    highlights: [
      "Flexible 360-degree hinge converts from laptop to tablet",
      "Stunning 2.8K OLED touchscreen display with IMAX Enhanced",
      "Intel Core Ultra 7 processor with dedicated AI NPU",
      "9MP camera with hardware privacy shutter"
    ],
    specs: [
      { name: "Processor", value: "Intel Core Ultra 7 155H (up to 4.8 GHz)" },
      { name: "Memory", value: "16GB LPDDR5x RAM" },
      { name: "Storage", value: "1TB PCIe Gen4 NVMe M.2 SSD" },
      { name: "Display", value: "14-inch 2.8K OLED Touchscreen (120Hz, HDR 500)" },
      { name: "Graphics", value: "Intel Arc Graphics" },
      { name: "Weight", value: "1.44 kg" }
    ],
    stock: 4,
    colors: [
      {
        name: "Nightfall Black",
        hex: "#1F2022",
        images: [
          "/products/hp_spectre.png",
          "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80"
        ]
      }
    ]
  },
  {
    id: "pixel-8-pro",
    name: "Google Pixel 8 Pro",
    brand: "Google",
    category: "phones",
    price: 115000,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80"
    ],
    description: "The all-pro phone engineered by Google. Advanced camera, Google AI, and premium matte finish.",
    longDescription: "The Google Pixel 8 Pro is the all-pro phone engineered by Google. It has the best Pixel Camera yet, powered by the new Google Tensor G3 chip designed specifically for advanced image and video processing, plus helpful Google AI features.",
    highlights: [
      "Google Tensor G3 chip with Titan M2 security coprocessor",
      "Fully upgraded pro camera system with Best Take and Magic Editor",
      "Stunning Super Actua display, the brightest Pixel display ever",
      "7 years of OS, security, and Feature Drop updates"
    ],
    specs: [
      { name: "Material", value: "Polished aluminum frame, Matte Gorilla Glass Victus 2 back" },
      { name: "Processor", value: "Google Tensor G3" },
      { name: "Display", value: "6.7-inch Super Actua display OLED (1-120Hz)" },
      { name: "Camera", value: "50MP Main | 48MP Ultra Wide | 48MP 5x Zoom" },
      { name: "Battery", value: "5050 mAh (30W fast charging)" },
      { name: "Weight", value: "213 grams" }
    ],
    stock: 7,
    colors: [
      {
        name: "Bay Blue",
        hex: "#7FA0B5",
        images: [
          "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        name: "Obsidian Black",
        hex: "#202020",
        images: [
          "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80"
        ]
      }
    ]
  },
  {
    id: "dell-xps-15",
    name: "Dell XPS 15",
    brand: "Dell",
    category: "laptops",
    price: 210000,
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Stunning InfinityEdge display, precision machined aluminum, and powerful Nvidia RTX graphics.",
    longDescription: "The Dell XPS 15 balances powerhouse performance with a gorgeous, lightweight chassis. Featuring a high-resolution 16:10 InfinityEdge screen and discrete graphics to power your most demanding creative workflows.",
    highlights: [
      "CNC machined aluminum with carbon fiber composite palm rest",
      "4-sided InfinityEdge display with 92.9% screen-to-body ratio",
      "NVIDIA GeForce RTX 4050 GPU for hardware-accelerated design",
      "Massive battery life in a slim 18mm thin profile"
    ],
    specs: [
      { name: "Processor", value: "Intel Core i7-13700H (14-Core, up to 5.0 GHz)" },
      { name: "Memory", value: "16GB DDR5 Dual Channel RAM" },
      { name: "Storage", value: "512GB PCIe NVMe SSD" },
      { name: "Display", value: "15.6-inch FHD+ (1920 x 1200) InfinityEdge Non-Touch" },
      { name: "Graphics", value: "NVIDIA GeForce RTX 4050 6GB GDDR6" },
      { name: "Weight", value: "1.92 kg" }
    ],
    stock: 3,
    colors: [
      {
        name: "Platinum Silver",
        hex: "#d5d6d8",
        images: [
          "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80"
        ]
      }
    ]
  }
];
