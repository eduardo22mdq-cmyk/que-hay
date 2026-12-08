import React, { useState, useEffect, useMemo } from 'react';
import {
  Refrigerator,
  CalendarDays,
  ShoppingCart,
  Plus,
  Sparkles,
  RefreshCw,
  Check,
  Trash2,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChefHat,
  X,
  RotateCcw,
  AlertTriangle,
  Wifi,
  BatteryCharging,
  ListChecks,
  LayoutGrid,
} from 'lucide-react';

const STORAGE_KEYS = {
  INVENTORY: 'que_hay_inventory_v1',
  MEAL_PLAN: 'que_hay_meal_plan_v1',
  BOUGHT_IDS: 'que_hay_bought_ids_v1',
};

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const SHORT_DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const CATEGORIES = ['Heladera', 'Freezer', 'Alacena'];
const STATUS_LEVELS = ['Queda poco', 'Normal', 'Abundante'];
const QUICK_STAPLES = [
  { name: 'Leche', category: 'Heladera', aisle: 'Carnicería/Lácteos', status: 'Abundante', daysToExpire: 6 },
  { name: 'Huevos', category: 'Heladera', aisle: 'Carnicería/Lácteos', status: 'Abundante', daysToExpire: 14 },
  { name: 'Pechuga de pollo', category: 'Heladera', aisle: 'Carnicería/Lácteos', status: 'Normal', daysToExpire: 3 },
  { name: 'Tomates', category: 'Heladera', aisle: 'Verdulería', status: 'Normal', daysToExpire: 5 },
  { name: 'Cebolla', category: 'Alacena', aisle: 'Verdulería', status: 'Abundante', daysToExpire: 20 },
  { name: 'Arroz', category: 'Alacena', aisle: 'Almacén', status: 'Abundante', daysToExpire: 180 },
  { name: 'Fideos', category: 'Alacena', aisle: 'Almacén', status: 'Normal', daysToExpire: 180 },
  { name: 'Milanesas', category: 'Freezer', aisle: 'Carnicería/Lácteos', status: 'Normal', daysToExpire: 45 },
];

const getRelativeDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const SAMPLE_INVENTORY = [
  { id: '1', name: 'Pechuga de pollo', category: 'Heladera', aisle: 'Carnicería/Lácteos', status: 'Queda poco', expiresAt: getRelativeDate(1) },
  { id: '2', name: 'Espinaca fresca', category: 'Heladera', aisle: 'Verdulería', status: 'Normal', expiresAt: getRelativeDate(2) },
  { id: '3', name: 'Huevos', category: 'Heladera', aisle: 'Carnicería/Lácteos', status: 'Abundante', expiresAt: getRelativeDate(12) },
  { id: '4', name: 'Leche', category: 'Heladera', aisle: 'Carnicería/Lácteos', status: 'Normal', expiresAt: getRelativeDate(5) },
  { id: '5', name: 'Tomates', category: 'Heladera', aisle: 'Verdulería', status: 'Queda poco', expiresAt: getRelativeDate(2) },
  { id: '6', name: 'Queso crema', category: 'Heladera', aisle: 'Carnicería/Lácteos', status: 'Normal', expiresAt: getRelativeDate(8) },
  { id: '7', name: 'Arroz', category: 'Alacena', aisle: 'Almacén', status: 'Abundante', expiresAt: getRelativeDate(150) },
  { id: '8', name: 'Fideos', category: 'Alacena', aisle: 'Almacén', status: 'Abundante', expiresAt: getRelativeDate(160) },
  { id: '9', name: 'Cebolla', category: 'Alacena', aisle: 'Verdulería', status: 'Abundante', expiresAt: getRelativeDate(25) },
  { id: '10', name: 'Puré de tomate', category: 'Alacena', aisle: 'Almacén', status: 'Normal', expiresAt: getRelativeDate(120) },
  { id: '11', name: 'Lentejas', category: 'Alacena', aisle: 'Almacén', status: 'Normal', expiresAt: getRelativeDate(200) },
  { id: '12', name: 'Arvejas congeladas', category: 'Freezer', aisle: 'Verdulería', status: 'Abundante', expiresAt: getRelativeDate(60) },
  { id: '13', name: 'Caldo de verduras', category: 'Alacena', aisle: 'Almacén', status: 'Normal', expiresAt: getRelativeDate(180) },
  { id: '14', name: 'Zanahoria', category: 'Heladera', aisle: 'Verdulería', status: 'Normal', expiresAt: getRelativeDate(9) },
];

const RECIPES = [
  {
    id: 'r1',
    title: 'Salteado de pollo y espinaca',
    time: '20 min',
    ingredients: [
      { name: 'Pechuga de pollo', aisle: 'Carnicería/Lácteos' },
      { name: 'Espinaca fresca', aisle: 'Verdulería' },
      { name: 'Cebolla', aisle: 'Verdulería' },
      { name: 'Arroz', aisle: 'Almacén' },
    ],
    steps: [
      'Corta la pechuga de pollo en cubos y rehoga con cebolla picada en un wok o sartén.',
      'Incorpora la espinaca fresca hasta que reduzca su volumen y condimenta a gusto.',
      'Sirve acompañado de arroz cocido caliente.',
    ],
  },
  {
    id: 'r2',
    title: 'Omelette de espinaca y queso',
    time: '12 min',
    ingredients: [
      { name: 'Huevos', aisle: 'Carnicería/Lácteos' },
      { name: 'Espinaca fresca', aisle: 'Verdulería' },
      { name: 'Queso crema', aisle: 'Carnicería/Lácteos' },
    ],
    steps: [
      'Bate los huevos con una pizca de sal y mezcla con espinaca picada.',
      'Vierte en sartén antiadherente a fuego medio y suma una cucharada de queso crema.',
      'Dobla el omelette cuando cuaje y sirve al momento.',
    ],
  },
  {
    id: 'r3',
    title: 'Fideos con salsa de tomate y cebolla',
    time: '18 min',
    ingredients: [
      { name: 'Fideos', aisle: 'Almacén' },
      { name: 'Puré de tomate', aisle: 'Almacén' },
      { name: 'Cebolla', aisle: 'Verdulería' },
      { name: 'Tomates', aisle: 'Verdulería' },
    ],
    steps: [
      'Hierve los fideos en abundante agua con sal hasta dejarlos al dente.',
      'Sofríe la cebolla y el tomate picado, agrega el puré de tomate y cocina 10 minutos.',
      'Mezcla la pasta escurrida con la salsa.',
    ],
  },
  {
    id: 'r4',
    title: 'Arroz primavera con arvejas y huevo',
    time: '22 min',
    ingredients: [
      { name: 'Arroz', aisle: 'Almacén' },
      { name: 'Arvejas congeladas', aisle: 'Verdulería' },
      { name: 'Zanahoria', aisle: 'Verdulería' },
      { name: 'Huevos', aisle: 'Carnicería/Lácteos' },
    ],
    steps: [
      'Cocina el arroz y añade las arvejas congeladas y zanahoria en cubos en los últimos minutos.',
      'Haz un revuelto rápido con los huevos en una sartén e intégralo al arroz.',
    ],
  },
  {
    id: 'r5',
    title: 'Guiso suave de lentejas y vegetales',
    time: '35 min',
    ingredients: [
      { name: 'Lentejas', aisle: 'Almacén' },
      { name: 'Cebolla', aisle: 'Verdulería' },
      { name: 'Zanahoria', aisle: 'Verdulería' },
      { name: 'Puré de tomate', aisle: 'Almacén' },
      { name: 'Caldo de verduras', aisle: 'Almacén' },
    ],
    steps: [
      'Rehoga la cebolla y la zanahoria cortadas en cubos pequeños.',
      'Suma las lentejas, el puré de tomate y el caldo de verduras.',
      'Cocina a fuego bajo hasta que las lentejas estén tiernas y el caldo espese.',
    ],
  },
  {
    id: 'r6',
    title: 'Pollo al horno con tomates y cebolla',
    time: '40 min',
    ingredients: [
      { name: 'Pechuga de pollo', aisle: 'Carnicería/Lácteos' },
      { name: 'Tomates', aisle: 'Verdulería' },
      { name: 'Cebolla', aisle: 'Verdulería' },
    ],
    steps: [
      'Acomoda el pollo en una fuente con rodajas de tomate y cebolla.',
      'Condimenta con aceite, sal y especias y hornea hasta dorar.',
    ],
  },
  {
    id: 'r7',
    title: 'Revuelto cremoso de tomates y huevos',
    time: '15 min',
    ingredients: [
      { name: 'Huevos', aisle: 'Carnicería/Lácteos' },
      { name: 'Tomates', aisle: 'Verdulería' },
      { name: 'Queso crema', aisle: 'Carnicería/Lácteos' },
    ],
    steps: [
      'Saltea los tomates en cubos durante unos minutos.',
      'Añade los huevos batidos y revuelve suavemente; apaga el fuego y suma queso crema.',
    ],
  },
  {
    id: 'r8',
    title: 'Risotto exprés de zanahoria y queso',
    time: '25 min',
    ingredients: [
      { name: 'Arroz', aisle: 'Almacén' },
      { name: 'Zanahoria', aisle: 'Verdulería' },
      { name: 'Caldo de verduras', aisle: 'Almacén' },
      { name: 'Queso crema', aisle: 'Carnicería/Lácteos' },
    ],
    steps: [
      'Dora ligeramente el arroz con la zanahoria rallada.',
      'Ve agregando caldo caliente de a poco revolviendo hasta que el arroz esté cremoso.',
      'Termina fuera del fuego con una cucharada de queso crema.',
    ],
  },
  {
    id: 'r9',
    title: 'Pasta con espinaca y salsa cremosa',
    time: '18 min',
    ingredients: [
      { name: 'Fideos', aisle: 'Almacén' },
      { name: 'Espinaca fresca', aisle: 'Verdulería' },
      { name: 'Queso crema', aisle: 'Carnicería/Lácteos' },
      { name: 'Leche', aisle: 'Carnicería/Lácteos' },
    ],
    steps: [
      'Hierve los fideos y reserva un poco del agua de cocción.',
      'Mezcla queso crema, un chorrito de leche y la espinaca caliente hasta formar una salsa.',
      'Une todo con los fideos y sirve.',
    ],
  },
  {
    id: 'r10',
    title: 'Wok de pollo, zanahoria y arvejas',
    time: '22 min',
    ingredients: [
      { name: 'Pechuga de pollo', aisle: 'Carnicería/Lácteos' },
      { name: 'Zanahoria', aisle: 'Verdulería' },
      { name: 'Arvejas congeladas', aisle: 'Verdulería' },
      { name: 'Arroz', aisle: 'Almacén' },
    ],
    steps: [
      'Saltea el pollo en tiras junto con la zanahoria y las arvejas.',
      'Sirve sobre una base de arroz blanco.',
    ],
  },
  {
    id: 'r11',
    title: 'Tortilla de papas y cebolla',
    time: '25 min',
    ingredients: [
      { name: 'Papas', aisle: 'Verdulería' },
      { name: 'Huevos', aisle: 'Carnicería/Lácteos' },
      { name: 'Cebolla', aisle: 'Verdulería' },
    ],
    steps: [
      'Cocina las papas en rodajas finas junto con la cebolla.',
      'Escurre, mezcla con huevos batidos y cuaja en sartén vuelta y vuelta.',
    ],
  },
  {
    id: 'r12',
    title: 'Milanesas al horno con ensalada de tomate',
    time: '30 min',
    ingredients: [
      { name: 'Milanesas', aisle: 'Carnicería/Lácteos' },
      { name: 'Tomates', aisle: 'Verdulería' },
      { name: 'Cebolla', aisle: 'Verdulería' },
    ],
    steps: [
      'Hornea las milanesas hasta que estén doradas y crocantes.',
      'Acompaña con una ensalada fresca de tomate y cebolla.',
    ],
  },
  {
    id: 'r13',
    title: 'Sopa casera de verduras y fideos',
    time: '25 min',
    ingredients: [
      { name: 'Caldo de verduras', aisle: 'Almacén' },
      { name: 'Fideos', aisle: 'Almacén' },
      { name: 'Zanahoria', aisle: 'Verdulería' },
      { name: 'Apio', aisle: 'Verdulería' },
    ],
    steps: [
      'Hierve el caldo con zanahoria y apio picados.',
      'Agrega los fideos y cocina hasta que estén tiernos.',
    ],
  },
  {
    id: 'r14',
    title: 'Tarta rápida de espinaca y ricota',
    time: '35 min',
    ingredients: [
      { name: 'Espinaca fresca', aisle: 'Verdulería' },
      { name: 'Huevos', aisle: 'Carnicería/Lácteos' },
      { name: 'Ricota', aisle: 'Carnicería/Lácteos' },
      { name: 'Masa de tarta', aisle: 'Almacén' },
    ],
    steps: [
      'Mezcla la espinaca cocida y escurrida con ricota y huevo.',
      'Rellena la masa de tarta y hornea hasta dorar.',
    ],
  },
  {
    id: 'r15',
    title: 'Salteado de lentejas con tomate y cebolla',
    time: '20 min',
    ingredients: [
      { name: 'Lentejas', aisle: 'Almacén' },
      { name: 'Tomates', aisle: 'Verdulería' },
      { name: 'Cebolla', aisle: 'Verdulería' },
      { name: 'Arroz', aisle: 'Almacén' },
    ],
    steps: [
      'Rehoga cebolla y tomate picados y suma las lentejas escurridas.',
      'Sirve caliente solo o acompañado de arroz.',
    ],
  },
];

const normalize = (str = '') =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const getItemAlert = (item) => {
  let daysLeft = null;
  if (item.expiresAt) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(`${item.expiresAt}T00:00:00`);
    daysLeft = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  }

  if (item.status === 'Queda poco' || (daysLeft !== null && daysLeft <= 1)) {
    return {
      level: 'red',
      label: daysLeft !== null && daysLeft <= 0 ? 'Vencido / Hoy' : item.status === 'Queda poco' ? 'Queda poco' : 'Vence mañana',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
      dotClass: 'bg-rose-500',
    };
  }

  if (daysLeft !== null && daysLeft <= 3) {
    return {
      level: 'yellow',
      label: `Vence en ${daysLeft}d`,
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      dotClass: 'bg-amber-500',
    };
  }

  return {
    level: 'green',
    label: item.status,
    badgeClass: 'bg-emerald-100/80 text-emerald-900 border-emerald-200',
    dotClass: 'bg-[#52796F]',
  };
};

const createEmptyPlan = () => {
  const plan = {};
  DAYS.forEach((day) => {
    plan[day] = {
      almuerzo: { recipeId: null, cooked: false },
      cena: { recipeId: null, cooked: false },
    };
  });
  return plan;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [inventory, setInventory] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INVENTORY);
      return saved ? JSON.parse(saved) : SAMPLE_INVENTORY;
    } catch {
      return SAMPLE_INVENTORY;
    }
  });

  const [mealPlan, setMealPlan] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEAL_PLAN);
      return saved ? JSON.parse(saved) : createEmptyPlan();
    } catch {
      return createEmptyPlan();
    }
  });

  const [boughtIds, setBoughtIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BOUGHT_IDS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Heladera');
  const [newStatus, setNewStatus] = useState('Abundante');
  const [newExpiresAt, setNewExpiresAt] = useState('');

  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [weekViewMode, setWeekViewMode] = useState('day'); // 'day' | 'week'
  const [activeRecipeModal, setActiveRecipeModal] = useState(null);

  const [toast, setToast] = useState(null);
  const [clockText, setClockText] = useState('10:58');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
    } catch {}
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEAL_PLAN, JSON.stringify(mealPlan));
    } catch {}
  }, [mealPlan]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BOUGHT_IDS, JSON.stringify(boughtIds));
    } catch {}
  }, [boughtIds]);

  const showToast = (message) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const filteredInventory = useMemo(() => {
    const list =
      selectedCategory === 'Todos'
        ? inventory
        : inventory.filter((item) => item.category === selectedCategory);

    const priority = { red: 0, yellow: 1, green: 2 };
    return [...list].sort((a, b) => priority[getItemAlert(a).level] - priority[getItemAlert(b).level]);
  }, [inventory, selectedCategory]);

  const urgentCount = useMemo(
    () => inventory.filter((item) => getItemAlert(item).level !== 'green').length,
    [inventory]
  );

  const addInventoryItem = ({ name, category = 'Heladera', status = 'Abundante', expiresAt = '', aisle = null }) => {
    const cleanName = name.trim();
    if (!cleanName) return;

    const existingIndex = inventory.findIndex((i) => normalize(i.name) === normalize(cleanName));
    if (existingIndex >= 0) {
      const updated = [...inventory];
      updated[existingIndex] = {
        ...updated[existingIndex],
        category,
        status,
        expiresAt: expiresAt || updated[existingIndex].expiresAt,
      };
      setInventory(updated);
      showToast(`Actualizado "${cleanName}" en ${category}`);
      return;
    }

    const inferredAisle =
      aisle ||
      (category === 'Heladera' || category === 'Freezer'
        ? 'Carnicería/Lácteos'
        : 'Almacén');

    const newItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      category,
      aisle: inferredAisle,
      status,
      expiresAt,
    };

    setInventory((prev) => [newItem, ...prev]);
    showToast(`Agregado "${cleanName}" a ${category}`);
  };

  const handleAddFormSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addInventoryItem({
      name: newName,
      category: newCategory,
      status: newStatus,
      expiresAt: newExpiresAt,
    });
    setNewName('');
    setNewExpiresAt('');
    setIsAddSheetOpen(false);
  };

  const cycleItemStatus = (id) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const idx = STATUS_LEVELS.indexOf(item.status);
        const nextStatus = STATUS_LEVELS[(idx + 1) % STATUS_LEVELS.length];
        showToast(`${item.name}: ${nextStatus}`);
        return { ...item, status: nextStatus };
      })
    );
  };

  const deleteItem = (id, name) => {
    setInventory((prev) => prev.filter((item) => item.id !== id));
    showToast(`Eliminado "${name}"`);
  };

  const loadSampleData = () => {
    setInventory(SAMPLE_INVENTORY);
    setMealPlan(createEmptyPlan());
    setBoughtIds([]);
    showToast('Datos de ejemplo cargados');
  };

  const scoreRecipe = (recipe, currentInventory, usedCounts = {}) => {
    let score = 0;
    for (const ing of recipe.ingredients) {
      const match = currentInventory.find((inv) => normalize(inv.name).includes(normalize(ing.name)) || normalize(ing.name).includes(normalize(inv.name)));
      if (match) {
        const alert = getItemAlert(match);
        score += 10;
        if (alert.level === 'red') score += 18;
        if (alert.level === 'yellow') score += 12;
        if (match.status === 'Abundante') score += 4;
      } else {
        score -= 4;
      }
      const timesUsed = usedCounts[normalize(ing.name)] || 0;
      score -= timesUsed * 5;
    }
    return score + Math.random() * 4;
  };

  const generateWeeklyPlan = () => {
    const newPlan = createEmptyPlan();
    const usedRecipes = new Set();
    const ingredientUsage = {};

    for (const day of DAYS) {
      for (const slot of ['almuerzo', 'cena']) {
        const candidates = RECIPES.filter((r) => !usedRecipes.has(r.id));
        const pool = candidates.length > 0 ? candidates : RECIPES;

        const sorted = [...pool].sort(
          (a, b) => scoreRecipe(b, inventory, ingredientUsage) - scoreRecipe(a, inventory, ingredientUsage)
        );

        const chosen = sorted[0];
        newPlan[day][slot] = { recipeId: chosen.id, cooked: false };
        usedRecipes.add(chosen.id);

        for (const ing of chosen.ingredients) {
          const key = normalize(ing.name);
          ingredientUsage[key] = (ingredientUsage[key] || 0) + 1;
        }
      }
    }

    setMealPlan(newPlan);
    setBoughtIds([]);
    showToast('Menú semanal armado priorizando urgentes');
  };

  const swapMeal = (day, slot) => {
    const currentRecipeId = mealPlan[day]?.[slot]?.recipeId;
    const otherRecipes = RECIPES.filter((r) => r.id !== currentRecipeId);
    const sorted = [...otherRecipes].sort(
      (a, b) => scoreRecipe(b, inventory) - scoreRecipe(a, inventory)
    );
    const nextRecipe = sorted[0] || RECIPES[0];

    setMealPlan((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [slot]: { recipeId: nextRecipe.id, cooked: false },
      },
    }));
    showToast(`Cambiado a "${nextRecipe.title}"`);
  };

  const markAsCooked = (day, slot) => {
    const entry = mealPlan[day]?.[slot];
    if (!entry?.recipeId || entry.cooked) return;
    const recipe = RECIPES.find((r) => r.id === entry.recipeId);
    if (!recipe) return;

    setInventory((prev) =>
      prev.map((item) => {
        const usedInRecipe = recipe.ingredients.some(
          (ing) =>
            normalize(item.name).includes(normalize(ing.name)) ||
            normalize(ing.name).includes(normalize(item.name))
        );
        if (!usedInRecipe) return item;

        if (item.status === 'Abundante') return { ...item, status: 'Normal' };
        if (item.status === 'Normal') return { ...item, status: 'Queda poco' };
        return { ...item, status: 'Queda poco' };
      })
    );

    setMealPlan((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [slot]: { ...prev[day][slot], cooked: true },
      },
    }));

    show
