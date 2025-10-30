import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, Wand2, LayoutTemplate, Palette, Ruler, Phone } from "lucide-react";

// ------------------------------
// ВАЖНО: Этот компонент можно использовать как страницу Next.js
// 1) создайте проект (например, `npx create-next-app@latest`).
// 2) установите зависимости: framer-motion, lucide-react, shadcn/ui (или подключите готовую сборку), jspdf
// 3) поместите этот файл как app/page.tsx (Next 13+) или pages/index.tsx (Next 12)
// 4) Tailwind уже поддерживается в create-next-app с шаблоном Tailwind.
// ------------------------------

// Простейшие пресеты палитр по стилям
const STYLE_PALETTES: Record<string, string[]> = {
  "Современный": ["#2b2b2b", "#444", "#8a8a8a", "#d9d9d9", "#ffffff"],
  "Скандинавский": ["#2d2f31", "#596e79", "#8fb9aa", "#e4edea", "#ffffff"],
  "Классический": ["#2e2e2e", "#5b4636", "#a58b6f", "#d6c3a5", "#f1ebe1"],
  "Лофт": ["#1f1f1f", "#4a3f35", "#835c3b", "#b3a188", "#e3ddd3"],
};

// Базовые размеры мебели (в метрах) для упрощённой 2D-схемы
const FURNITURE_SPECS: Record<string, { w: number; h: number }[]> = {
  "Кровать": [
    { w: 2.0, h: 1.6 },
    { w: 1.6, h: 2.0 },
  ],
  "Диван": [{ w: 2.2, h: 0.9 }],
  "Стол": [{ w: 1.4, h: 0.8 }],
  "Шкаф": [{ w: 1.8, h: 0.6 }],
  "Рабочее место": [{ w: 1.4, h: 0.7 }],
  "ТВ-тумба": [{ w: 1.6, h: 0.45 }],
};

// Типы
type FurnitureItem = {
  name: string;
  quantity: number;
};

type PlacedRect = {
  name: string;
  x: number; // м
  y: number; // м
  w: number; // м
  h: number; // м
};

export default function RoomDesigner() {
  const [length, setLength] = useState(5); // м
  const [width, setWidth] = useState(3.5); // м
  const [height, setHeight] = useState(2.7); // м
  const [style, setStyle] = useState<string>("Современный");
  const [wallColor, setWallColor] = useState("Графитовый");
  const [floor, setFloor] = useState("Ламинат");
  const [budget, setBudget] = useState(500000);
  const [notes, setNotes] = useState("");

  const [furniture, setFurniture] = useState<FurnitureItem[]>([
    { name: "Кровать", quantity: 1 },
    { name: "Диван", quantity: 0 },
    { name: "Стол", quantity: 1 },
    { name: "Шкаф", quantity: 1 },
    { name: "Рабочее место", quantity: 0 },
    { name: "ТВ-тумба", quantity: 0 },
  ]);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const palette = useMemo(() => STYLE_PALETTES[style] || STYLE_PALETTES["Современный"], [style]);

  // Простая раскладка прямоугольников мебели по периметру комнаты, чтобы избежать наложений
  const plan: PlacedRect[] = useMemo(() => {
    const items: PlacedRect[] = [];
    const margin = 0.2; // м от стен
    let cursorX = margin;
    let cursorY = margin;
    let rowMaxH = 0;

    const all: { name: string; w: number; h: number }[] = [];
    furniture.forEach((f) => {
      for (let i = 0; i < f.quantity; i++) {
        const spec = (FURNITURE_SPECS[f.name] || [{ w: 1, h: 1 }])[0];
        all.push({ name: f.name, w: spec.w, h: spec.h });
      }
    });

    all.forEach((item) => {
      if (cursorX + item.w + margin > length) {
        // перенос на новую "линию"
        cursorX = margin;
        cursorY += rowMaxH + margin;
        rowMaxH = 0;
      }
      if (cursorY + item.h + margin <= width) {
        items.push({ name: item.name, x: cursorX, y: cursorY, w: item.w, h: item.h });
        cursorX += item.w + margin;
        rowMaxH = Math.max(rowMaxH, item.h);
      }
    });

    return items;
  }, [furniture, length, width]);

  const recommendations = useMemo(() => {
    const recs: string[] = [];
    recs.push(`Стиль: ${style}. Базовый оттенок стен: ${wallColor.toLowerCase()}. Пол: ${floor.toLowerCase()}.`);

    if (style === "Скандинавский") recs.push("Добавьте текстиль светлых тонов и натуральное дерево.");
    if (style === "Современный") recs.push("Сгладьте геометрию мягким светом и встроенными системами хранения.");
    if (style === "Классический") recs.push("Используйте молдинги и тёплые металлы (латунь/бронза).");
    if (style === "Лофт") recs.push("Акценты кирпичной кладки и чёрные детали фурнитуры.");

    const area = length * width;
    if (area < 14) recs.push("Компактная планировка: предпочитайте мебель на ножках и светлые текстуры.");
    else if (area > 20) recs.push("Простор: зонируйте коврами и светом, думайте о панельных перегородках.");

    if (budget < 300000) recs.push("Ограниченный бюджет: выбирайте модульные решения и ЛДСП премиум-класса.");
    else if (budget > 900000) recs.push("Премиум: инженерная доска, штукатурка под бетон/микроцемент, скрытые двери.");

    return recs;
  }, [style, wallColor, floor, length, width, budget]);

  const scale = 80; // 1 м = 80 px для SVG
  const roomPx = { w: Math.max(280, length * scale + 40), h: Math.max(220, width * scale + 40) };

  function handleQuantityChange(name: string, q: number) {
    setFurniture((prev) => prev.map((f) => (f.name === name ? { ...f, quantity: Math.max(0, q) } : f)));
  }

  async function downloadPDF() {
    const { jsPDF } = await import("jspdf");

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();

    // Заголовок
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Проект комнаты", 40, 40);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Стиль: ${style}. Стены: ${wallColor}. Пол: ${floor}.`, 40, 62);
    doc.text(`Размеры: ${length}м × ${width}м × ${height}м. Бюджет: ~${budget.toLocaleString("ru-RU")} ₽`, 40, 78);

    // SVG -> PNG
    const svgEl = svgRef.current;
    if (svgEl) {
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svgEl);
      const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      const yStart = 100;
      await new Promise<void>((resolve) => {
        img.onload = () => {
          const maxW = pageW - 80;
          const ratio = Math.min(1, maxW / img.width);
          const w = img.width * ratio;
          const h = img.height * ratio;
          doc.addImage(img, "PNG", 40, yStart, w, h);
          URL.revokeObjectURL(url);
          resolve();
        };
        img.src = url as any;
      });
    }

    // Рекомендации
    let y = 360;
    doc.setFont("helvetica", "bold");
    doc.text("Рекомендации:", 40, y);
    y += 12;
    doc.setFont("helvetica", "normal");
    recommendations.forEach((r) => {
      const lines = doc.splitTextToSize("• " + r, pageW - 80);
      doc.text(lines, 40, y);
      y += lines.length * 14 + 4;
    });

    // Контакты
    y += 8;
    doc.setFont("helvetica", "bold");
    doc.text("Контакты:", 40, y);
    y += 12;
    doc.setFont("helvetica", "normal");
    doc.text("Архитектор Анна — 79897291190", 40, y);

    doc.save("Проект-комнаты.pdf");
  }

  const bg = "bg-neutral-900"; // графитовый фон
  const cardBg = "bg-neutral-800/70";
  const textMuted = "text-neutral-300";

  return (
    <div className={`min-h-screen ${bg} text-white`}> 
      <header className="mx-auto max-w-6xl px-4 py-8">
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-3xl md:text-4xl font-semibold tracking-tight">
          Генератор дизайна комнаты
        </motion.h1>
        <p className={`${textMuted} mt-2`}>Сайт в графитовом стиле. Введите параметры — получите план, палитру и рекомендации. В конце скачайте PDF-проект.</p>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className={`${cardBg} border-neutral-700`}> 
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Ruler className="h-5 w-5"/> Параметры комнаты</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Длина, м</Label>
                <Input type="number" step="0.1" value={length} onChange={(e) => setLength(parseFloat(e.target.value || "0"))} className="bg-neutral-900 border-neutral-700" />
              </div>
              <div>
                <Label>Ширина, м</Label>
                <Input type="number" step="0.1" value={width} onChange={(e) => setWidth(parseFloat(e.target.value || "0"))} className="bg-neutral-900 border-neutral-700" />
              </div>
              <div>
                <Label>Высота, м</Label>
                <Input type="number" step="0.1" value={height} onChange={(e) => setHeight(parseFloat(e.target.value || "0"))} className="bg-neutral-900 border-neutral-700" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-1">
                <Label>Стиль</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger className="bg-neutral-900 border-neutral-700">
                    <SelectValue placeholder="Выберите стиль" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(STYLE_PALETTES).map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1">
                <Label>Цвет стен</Label>
                <Input value={wallColor} onChange={(e) => setWallColor(e.target.value)} className="bg-neutral-900 border-neutral-700" />
              </div>
              <div className="col-span-1">
                <Label>Пол</Label>
                <Select value={floor} onValueChange={setFloor}>
                  <SelectTrigger className="bg-neutral-900 border-neutral-700">
                    <SelectValue placeholder="Тип пола" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ламинат">Ламинат</SelectItem>
                    <SelectItem value="Паркет">Паркет</SelectItem>
                    <SelectItem value="Инженерная доска">Инженерная доска</SelectItem>
                    <SelectItem value="Плитка">Плитка</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 items-end">
              <div className="col-span-2">
                <Label>Бюджет, ₽</Label>
                <Input type="number" step="10000" value={budget} onChange={(e) => setBudget(parseInt(e.target.value || "0"))} className="bg-neutral-900 border-neutral-700" />
              </div>
              <div className="col-span-1">
                <Label className="invisible">Кнопка</Label>
                <Button className="w-full" variant="secondary"><Wand2 className="mr-2 h-4 w-4"/>Сгенерировать</Button>
              </div>
            </div>

            <div>
              <Label>Пожелания</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Например: кровать у окна, рабочее место у стены..." className="bg-neutral-900 border-neutral-700 min-h-[80px]"/>
            </div>

            <div>
              <Label className="mb-2 block">Мебель</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {furniture.map((f) => (
                  <div key={f.name} className="flex items-center justify-between rounded-xl border border-neutral-700 px-3 py-2 bg-neutral-900">
                    <div className="flex items-center gap-2">
                      <Checkbox id={f.name} checked={f.quantity > 0} onCheckedChange={(c) => handleQuantityChange(f.name, c ? Math.max(1, f.quantity) : 0)} />
                      <Label htmlFor={f.name}>{f.name}</Label>
                    </div>
                    <Input type="number" min={0} className="w-20 bg-neutral-800 border-neutral-700" value={f.quantity} onChange={(e) => handleQuantityChange(f.name, parseInt(e.target.value || "0"))} />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className={`${cardBg} border-neutral-700`}> 
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><LayoutTemplate className="h-5 w-5"/> Планировка (2D)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-auto rounded-xl border border-neutral-700 bg-neutral-900 p-3">
                <svg ref={svgRef} width={roomPx.w} height={roomPx.h} xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                      <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.25" />
                    </filter>
                  </defs>
                  {/* Комната */}
                  <rect x={20} y={20} width={length * scale} height={width * scale} rx={14} ry={14} fill="#111" stroke="#3f3f46" strokeWidth={3} />
                  {/* Размеры */}
                  <g fontSize="12" fill="#d4d4d8">
                    <text x={20 + (length * scale) / 2} y={14} textAnchor="middle">Длина: {length} м</text>
                    <text x={4} y={20 + (width * scale) / 2} transform={`rotate(-90 4 ${20 + (width * scale) / 2})`}>Ширина: {width} м</text>
                  </g>
                  {/* Мебель */}
                  {plan.map((p, i) => (
                    <g key={i} filter="url(#shadow)">
                      <rect
                        x={20 + p.x * scale}
                        y={20 + p.y * scale}
                        width={p.w * scale}
                        height={p.h * scale}
                        rx={8}
                        fill="#27272a"
                        stroke="#a3a3a3"
                        strokeWidth={1.5}
                      />
                      <text x={20 + (p.x + p.w / 2) * scale} y={20 + (p.y + p.h / 2) * scale} textAnchor="middle" dominantBaseline="middle" fill="#e5e7eb" fontSize="12">
                        {p.name}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </CardContent>
          </Card>

          <Card className={`${cardBg} border-neutral-700`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Palette className="h-5 w-5"/> Палитра и итог</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                {palette.map((c) => (
                  <div key={c} className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-xl border border-neutral-700" style={{ backgroundColor: c }} />
                    <span className="text-xs mt-1 text-neutral-400">{c}</span>
                  </div>
                ))}
              </div>

              <Tabs defaultValue="recs">
                <TabsList className="bg-neutral-900 border border-neutral-700">
                  <TabsTrigger value="recs">Рекомендации</TabsTrigger>
                  <TabsTrigger value="list">Состав проекта</TabsTrigger>
                </TabsList>
                <TabsContent value="recs" className="mt-3">
                  <ul className="list-disc pl-6 space-y-1 text-neutral-200">
                    {recommendations.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                    {notes && <li>Пожелания клиента: {notes}</li>}
                  </ul>
                </TabsContent>
                <TabsContent value="list" className="mt-3">
                  <ul className="list-disc pl-6 space-y-1 text-neutral-200">
                    <li>Планировка 2D (масштаб 1:{Math.round(100/ (1.0))})</li>
                    <li>Палитра по стилю: {style}</li>
                    <li>Отделка: стены — {wallColor}, пол — {floor}</li>
                    <li>Мебель: {furniture.filter(f=>f.quantity>0).map(f=>`${f.name} ×${f.quantity}`).join(", ") || "—"}</li>
                  </ul>
                </TabsContent>
              </Tabs>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button onClick={downloadPDF}><Download className="mr-2 h-4 w-4"/>Скачать PDF-проект</Button>
                <a href="tel:79897291190" className="inline-flex items-center gap-2 rounded-xl px-4 py-2 border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 transition">
                  <Phone className="h-4 w-4"/> Позвонить: 79897291190
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t border-neutral-800/60 py-8">
        <div className="mx-auto max-w-6xl px-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="text-lg font-medium">Архитектор Анна</div>
            <div className="text-neutral-400">Будем рады сделать для вас уют</div>
          </div>
          <div className="text-neutral-400">Тел.: 79897291190</div>
        </div>
      </footer>
    </div>
  );
}
