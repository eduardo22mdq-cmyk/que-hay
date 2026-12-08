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

    showToast(`¡Listo! Descontados ingredientes de "${recipe.title}"`);
  };

  const shoppingList = useMemo(() => {
    const neededMap = new Map();

    for (const day of DAYS) {
      for (const slot of ['almuerzo', 'cena']) {
        const entry = mealPlan[day]?.[slot];
        if (!entry?.recipeId || entry.cooked) continue;
        const recipe = RECIPES.find((r) => r.id === entry.recipeId);
        if (!recipe) continue;

        for (const ing of recipe.ingredients) {
          const key = normalize(ing.name);
          const invMatch = inventory.find(
            (item) => normalize(item.name).includes(key) || key.includes(normalize(item.name))
          );

          const isMissingOrLow = !invMatch || invMatch.status === 'Queda poco';
          if (isMissingOrLow) {
            if (!neededMap.has(key)) {
              neededMap.set(key, {
                id: key,
                name: ing.name,
                aisle: ing.aisle || 'Almacén',
                reason: !invMatch ? 'Falta en stock' : 'Queda poco',
                mealsCount: 1,
              });
            } else {
              const prevItem = neededMap.get(key);
              neededMap.set(key, { ...prevItem, mealsCount: prevItem.mealsCount + 1 });
            }
          }
        }
      }
    }

    return Array.from(neededMap.values());
  }, [mealPlan, inventory]);

  const toggleBought = (id) => {
    setBoughtIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const savePurchaseToInventory = () => {
    const itemsToSave = shoppingList.filter((item) => boughtIds.includes(item.id));
    if (itemsToSave.length === 0) {
      showToast('Tilda al menos un producto comprado');
      return;
    }

    setInventory((prev) => {
      const updated = [...prev];
      for (const bought of itemsToSave) {
        const idx = updated.findIndex((i) => normalize(i.name) === bought.id);
        const category =
          bought.aisle === 'Carnicería/Lácteos'
            ? 'Heladera'
            : bought.aisle === 'Verdulería'
            ? 'Heladera'
            : 'Alacena';

        if (idx >= 0) {
          updated[idx] = {
            ...updated[idx],
            status: 'Abundante',
            expiresAt: updated[idx].expiresAt || getRelativeDate(7),
          };
        } else {
          updated.unshift({
            id: `${Date.now()}-${bought.id}`,
            name: bought.name,
            category,
            aisle: bought.aisle,
            status: 'Abundante',
            expiresAt: getRelativeDate(7),
          });
        }
      }
      return updated;
    });

    setBoughtIds([]);
    showToast(`${itemsToSave.length} producto(s) sumados a tu inventario`);
  };

  const groupedShopping = useMemo(() => {
    const aisles = ['Verdulería', 'Carnicería/Lácteos', 'Almacén'];
    const result = {};
    for (const aisle of aisles) {
      result[aisle] = shoppingList.filter((item) => item.aisle === aisle);
    }
    const others = shoppingList.filter((item) => !aisles.includes(item.aisle));
    if (others.length > 0) result['Almacén'] = [...result['Almacén'], ...others];
    return result;
  }, [shoppingList]);

  const currentDayName = DAYS[selectedDayIdx];

  const renderMealCard = (day, slot) => {
    const label = slot === 'almuerzo' ? 'Almuerzo' : 'Cena';
    const entry = mealPlan[day]?.[slot];
    const recipe = entry?.recipeId ? RECIPES.find((r) => r.id === entry.recipeId) : null;

    if (!recipe) {
      return (
        <div className="bg-white border border-stone-200/80 rounded-2xl p-3.5 flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              {label}
            </span>
            <p className="text-sm text-stone-500 mt-0.5">Sin asignar aún</p>
          </div>
          <button
            onClick={() => swapMeal(day, slot)}
            className="px-3 py-1.5 rounded-xl bg-[#52796F]/10 text-[#354F52] text-xs font-semibold hover:bg-[#52796F]/20 transition cursor-pointer"
          >
            Elegir plato
          </button>
        </div>
      );
    }

    return (
      <div
        className={`rounded-2xl p-3.5 border transition ${
          entry.cooked
            ? 'bg-emerald-50/60 border-emerald-200/80'
            : 'bg-white border-stone-200/80 shadow-2xs'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <button
            onClick={() => setActiveRecipeModal({ recipe, day, slot, cooked: entry.cooked })}
            className="text-left flex-1 group cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52796F]">
                {label}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                <Clock className="w-3 h-3" />
                {recipe.time}
              </span>
            </div>
            <h4
              className={`text-sm font-semibold mt-1 group-hover:text-[#52796F] transition ${
                entry.cooked ? 'line-through text-stone-500' : 'text-stone-800'
              }`}
            >
              {recipe.title}
            </h4>
          </button>

          <button
            onClick={() => swapMeal(day, slot)}
            title="Cambiar plato"
            className="p-2 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1">
          {recipe.ingredients.map((ing) => (
            <span
              key={ing.name}
              className="text-[11px] bg-[#FAF9F6] border border-stone-200/70 text-stone-600 px-2 py-0.5 rounded-full"
            >
              {ing.name}
            </span>
          ))}
        </div>

        <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between">
          <button
            onClick={() => setActiveRecipeModal({ recipe, day, slot, cooked: entry.cooked })}
            className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-2 cursor-pointer"
          >
            Ver preparación
          </button>

          {entry.cooked ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
              <Check className="w-3.5 h-3.5" />
              Cocinado
            </span>
          ) : (
            <button
              onClick={() => markAsCooked(day, slot)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#52796F] text-white px-3 py-1.5 rounded-xl hover:bg-[#42635B] active:scale-[0.98] transition cursor-pointer"
            >
              <ChefHat className="w-3.5 h-3.5" />
              ¡Ya lo cociné!
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-dvh bg-[#ECEAE4] sm:py-6 flex items-center justify-center font-sans text-stone-800">
      {/* Marco tipo Smartphone en escritorio / Pantalla completa en móvil */}
      <div className="relative w-full h-dvh sm:h-[844px] sm:w-[390px] sm:rounded-[44px] bg-[#FAF9F6] sm:border-[8px] sm:border-stone-900 sm:shadow-2xl flex flex-col overflow-hidden">
        {/* Barra de estado móvil */}
        <div className="bg-[#FAF9F6] px-6 pt-3 pb-1.5 flex items-center justify-between text-[11px] font-semibold text-stone-700 select-none shrink-0">
          <span>{clockText}</span>
          <div className="hidden sm:block w-20 h-4 bg-stone-900 rounded-full" />
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5" />
            <BatteryCharging className="w-4 h-4 text-[#52796F]" />
          </div>
        </div>

        {/* Encabezado de la App */}
        <header className="px-5 pt-2 pb-3 bg-[#FAF9F6] border-b border-stone-200/70 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#52796F]" />
              <h1 className="text-xl font-bold tracking-tight text-stone-900">Qué Hay</h1>
            </div>
            <p className="text-xs text-stone-500">
              {activeTab === 'inventory' && `${inventory.length} productos · ${urgentCount} por atender`}
              {activeTab === 'planner' && 'Menú inteligente Lunes a Domingo'}
              {activeTab === 'shopping' && `${shoppingList.length} faltantes estimados`}
            </p>
          </div>

          <button
            onClick={loadSampleData}
            title="Cargar datos de ejemplo"
            className="inline-flex items-center gap-1 text-xs font-medium bg-white border border-stone-200 text-stone-700 px-2.5 py-1.5 rounded-xl hover:bg-stone-100 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#52796F]" />
            Ejemplo
          </button>
        </header>

        {/* Toast flotante */}
        {toast && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 w-[88%] max-w-xs bg-stone-900 text-white text-xs font-medium px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="truncate">{toast}</span>
          </div>
        )}

        {/* Contenido principal desplazable */}
        <main className="flex-1 overflow-y-auto px-4 pt-3 pb-24 space-y-3.5">
          {/* PESTAÑA 1: MI HELADERA */}
          {activeTab === 'inventory' && (
            <>
              {/* Filtro por categorías */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {['Todos', ...CATEGORIES].map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                        active
                          ? 'bg-[#52796F] text-white shadow-2xs'
                          : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Resumen de alertas */}
              {urgentCount > 0 && (
                <div className="bg-amber-50/90 border border-amber-200/80 rounded-2xl p-3 flex items-center gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Tienes <strong>{urgentCount}</strong> producto(s) marcados como <em>Queda poco</em> o próximos a vencer. ¡El planificador los priorizará!
                  </span>
                </div>
              )}

              {/* Lista de productos */}
              {filteredInventory.length === 0 ? (
                <div className="bg-white border border-dashed border-stone-300 rounded-3xl p-8 text-center space-y-2">
                  <Refrigerator className="w-8 h-8 mx-auto text-stone-400" />
                  <p className="text-sm font-semibold text-stone-700">No hay productos en esta vista</p>
                  <p className="text-xs text-stone-500">
                    Toca el botón <strong>+</strong> para sumar ingredientes rápidamente.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredInventory.map((item) => {
                    const alert = getItemAlert(item);
                    return (
                      <div
                        key={item.id}
                        className="bg-white border border-stone-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-2 shadow-2xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${alert.dotClass}`} />
                            <h3 className="text-sm font-semibold text-stone-800 truncate">
                              {item.name}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-500">
                            <span>{item.category}</span>
                            {item.expiresAt && <span>· Vence: {item.expiresAt}</span>}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => cycleItemStatus(item.id)}
                            title="Cambiar estado"
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition cursor-pointer ${alert.badgeClass}`}
                          >
                            {alert.label}
                          </button>

                          <button
                            onClick={() => deleteItem(item.id, item.name)}
                            title="Eliminar"
                            className="p-1.5 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* PESTAÑA 2: PLANIFICADOR SEMANAL */}
          {activeTab === 'planner' && (
            <>
              {/* Botón principal Armar mi semana */}
              <button
                onClick={generateWeeklyPlan}
                className="w-full bg-[#52796F] hover:bg-[#42635B] active:scale-[0.99] text-white font-semibold text-sm py-3.5 px-4 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Armar mi semana
              </button>

              {/* Selector de vista día / semana */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                  {weekViewMode === 'day' ? `Día: ${currentDayName}` : 'Semana completa'}
                </span>
                <div className="inline-flex bg-white border border-stone-200 rounded-xl p-0.5">
                  <button
                    onClick={() => setWeekViewMode('day')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      weekViewMode === 'day' ? 'bg-[#52796F] text-white' : 'text-stone-600'
                    }`}
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    Día
                  </button>
                  <button
                    onClick={() => setWeekViewMode('week')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      weekViewMode === 'week' ? 'bg-[#52796F] text-white' : 'text-stone-600'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Semana
                  </button>
                </div>
              </div>

              {weekViewMode === 'day' ? (
                <>
                  {/* Carrusel horizontal de días */}
                  <div className="flex items-center justify-between gap-1 bg-white border border-stone-200/80 rounded-2xl p-1.5">
                    <button
                      onClick={() => setSelectedDayIdx((i) => (i === 0 ? DAYS.length - 1 : i - 1))}
                      className="p-1.5 rounded-xl text-stone-500 hover:bg-stone-100 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <div className="flex-1 grid grid-cols-7 gap-1">
                      {SHORT_DAYS.map((shortDay, idx) => {
                        const active = idx === selectedDayIdx;
                        return (
                          <button
                            key={shortDay}
                            onClick={() => setSelectedDayIdx(idx)}
                            className={`py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                              active
                                ? 'bg-[#52796F] text-white shadow-2xs'
                                : 'text-stone-600 hover:bg-stone-100'
                            }`}
                          >
                            {shortDay}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setSelectedDayIdx((i) => (i === DAYS.length - 1 ? 0 : i + 1))}
                      className="p-1.5 rounded-xl text-stone-500 hover:bg-stone-100 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {renderMealCard(currentDayName, 'almuerzo')}
                    {renderMealCard(currentDayName, 'cena')}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  {DAYS.map((day) => (
                    <div key={day} className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 px-1">
                        {day}
                      </h3>
                      {renderMealCard(day, 'almuerzo')}
                      {renderMealCard(day, 'cena')}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* PESTAÑA 3: LISTA DE COMPRAS */}
          {activeTab === 'shopping' && (
            <>
              {/* Barra de progreso de compra */}
              <div className="bg-white border border-stone-200/80 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-700 flex items-center gap-1.5">
                    <ListChecks className="w-4 h-4 text-[#52796F]" />
                    Progreso de compra
                  </span>
                  <span className="font-bold text-[#52796F]">
                    {boughtIds.length} / {shoppingList.length}
                  </span>
                </div>
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#52796F] transition-all duration-300"
                    style={{
                      width: `${
                        shoppingList.length > 0
                          ? Math.round((boughtIds.length / shoppingList.length) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {shoppingList.length === 0 ? (
                <div className="bg-white border border-stone-200/80 rounded-3xl p-7 text-center space-y-2">
                  <ShoppingCart className="w-8 h-8 mx-auto text-[#52796F]" />
                  <p className="text-sm font-semibold text-stone-800">
                    ¡No te falta nada por ahora!
                  </p>
                  <p className="text-xs text-stone-500">
                    Arma tu menú semanal en la pestaña <strong>Semana</strong> para calcular qué ingredientes faltan o están bajos.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(groupedShopping).map(([aisle, items]) => {
                    if (!items || items.length === 0) return null;
                    return (
                      <div key={aisle} className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 px-1">
                          {aisle}
                        </h3>
                        <div className="space-y-2">
                          {items.map((item) => {
                            const checked = boughtIds.includes(item.id);
                            return (
                              <button
                                key={item.id}
                                onClick={() => toggleBought(item.id)}
                                className={`w-full text-left rounded-2xl p-3.5 border flex items-center justify-between gap-3 transition cursor-pointer ${
                                  checked
                                    ? 'bg-stone-100/80 border-stone-200 text-stone-400'
                                    : 'bg-white border-stone-200/80 text-stone-800 shadow-2xs'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 transition ${
                                      checked
                                        ? 'bg-[#52796F] border-[#52796F] text-white'
                                        : 'border-stone-300 bg-white'
                                    }`}
                                  >
                                    {checked && <Check className="w-3.5 h-3.5" />}
                                  </span>
                                  <div className="min-w-0">
                                    <p
                                      className={`text-sm font-semibold truncate ${
                                        checked ? 'line-through' : ''
                                      }`}
                                    >
                                      {item.name}
                                    </p>
                                    <p className="text-[11px] text-stone-500">
                                      {item.reason} · {item.mealsCount} comida(s)
                                    </p>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    onClick={savePurchaseToInventory}
                    disabled={boughtIds.length === 0}
                    className={`w-full py-3.5 px-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition ${
                      boughtIds.length > 0
                        ? 'bg-[#52796F] hover:bg-[#42635B] text-white shadow-sm cursor-pointer'
                        : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    Guardar compra en la Heladera ({boughtIds.length})
                  </button>
                </div>
              )}
            </>
          )}
        </main>

        {/* Botón flotante (FAB) en Mi Heladera */}
        {activeTab === 'inventory' && (
          <button
            onClick={() => setIsAddSheetOpen(true)}
            aria-label="Agregar producto"
            className="absolute bottom-20 right-5 z-20 w-14 h-14 rounded-2xl bg-[#52796F] hover:bg-[#42635B] active:scale-95 text-white shadow-lg flex items-center justify-center transition cursor-pointer"
          >
            <Plus className="w-6 h-6" />
          </button>
        )}

        {/* Navegación inferior fija tipo app móvil */}
        <nav className="bg-white/95 backdrop-blur border-t border-stone-200/80 px-2 py-2 grid grid-cols-3 gap-1 shrink-0">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[11px] font-semibold transition cursor-pointer ${
              activeTab === 'inventory'
                ? 'text-[#52796F] bg-[#52796F]/10'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Refrigerator className="w-5 h-5 mb-0.5" />
            Mi Heladera
          </button>

          <button
            onClick={() => setActiveTab('planner')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[11px] font-semibold transition cursor-pointer ${
              activeTab === 'planner'
                ? 'text-[#52796F] bg-[#52796F]/10'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <CalendarDays className="w-5 h-5 mb-0.5" />
            Semana
          </button>

          <button
            onClick={() => setActiveTab('shopping')}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-2xl text-[11px] font-semibold transition cursor-pointer ${
              activeTab === 'shopping'
                ? 'text-[#52796F] bg-[#52796F]/10'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Refrigerator className="hidden" />
            <ShoppingCart className="w-5 h-5 mb-0.5" />
            Compras
            {shoppingList.length > 0 && (
              <span className="absolute top-1 right-5 bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                {shoppingList.length}
              </span>
            )}
          </button>
        </nav>

        {/* Bottom Sheet para agregar producto rápido */}
        {isAddSheetOpen && (
          <div className="fixed sm:absolute inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-end justify-center">
            <div className="w-full bg-[#FAF9F6] rounded-t-3xl p-5 shadow-2xl border-t border-stone-200 max-h-[88%] overflow-y-auto space-y-4">
              <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto" />
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-stone-900">Agregar a tu inventario</h2>
                <button
                  onClick={() => setIsAddSheetOpen(false)}
                  className="p-1.5 rounded-xl text-stone-500 hover:bg-stone-200/60 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Píldoras rápidas */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  Carga rápida de básicos
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_STAPLES.map((staple) => (
                    <button
                      key={staple.name}
                      type="button"
                      onClick={() => {
                        addInventoryItem({
                          ...staple,
                          expiresAt: getRelativeDate(staple.daysToExpire),
                        });
                        setIsAddSheetOpen(false);
                      }}
                      className="text-xs font-medium bg-white border border-stone-200 hover:border-[#52796F] text-stone-700 px-3 py-1.5 rounded-full transition cursor-pointer"
                    >
                      + {staple.name}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAddFormSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Producto
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej. Morrón rojo, Yogur, Pan..."
                    required
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#52796F]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Ubicación
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#52796F]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Cantidad / Estado
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#52796F]"
                    >
                      {STATUS_LEVELS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Vencimiento (opcional)
                  </label>
                  <input
                    type="date"
                    value={newExpiresAt}
                    onChange={(e) => setNewExpiresAt(e.target.value)}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#52796F]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#52796F] hover:bg-[#42635B] text-white font-semibold text-sm py-3 rounded-2xl transition cursor-pointer"
                >
                  Guardar producto
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Modal de preparación de receta */}
        {activeRecipeModal && (
          <div className="fixed sm:absolute inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-end justify-center">
            <div className="w-full bg-[#FAF9F6] rounded-t-3xl p-5 shadow-2xl border-t border-stone-200 max-h-[85%] overflow-y-auto space-y-4">
              <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto" />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#52796F]">
                    {activeRecipeModal.day} · {activeRecipeModal.slot} · {activeRecipeModal.recipe.time}
                  </span>
                  <h2 className="text-lg font-bold text-stone-900 mt-0.5">
                    {activeRecipeModal.recipe.title}
                  </h2>
                </div>
                <button
                  onClick={() => setActiveRecipeModal(null)}
                  className="p-1.5 rounded-xl text-stone-500 hover:bg-stone-200/60 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Ingredientes
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {activeRecipeModal.recipe.ingredients.map((ing) => (
                    <span
                      key={ing.name}
                      className="text-xs bg-white border border-stone-200 text-stone-700 px-3 py-1 rounded-full"
                    >
                      {ing.name}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Preparación
                </h3>
                <ol className="space-y-2 text-sm text-stone-700 list-decimal list-inside">
                  {activeRecipeModal.recipe.steps.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {!activeRecipeModal.cooked && (
                <button
                  onClick={() => {
                    markAsCooked(activeRecipeModal.day, activeRecipeModal.slot);
                    setActiveRecipeModal(null);
                  }}
                  className="w-full bg-[#52796F] hover:bg-[#42635B] text-white font-semibold text-sm py-3 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <ChefHat className="w-4 h-4" />
                  ¡Ya lo cociné! (Descontar stock)
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
