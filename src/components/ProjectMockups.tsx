import { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  LineChart,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DATALENS_DATASETS,
  FOCUSFLOW_CARDS,
  FOCUSFLOW_INITIAL_TASKS,
  type FocusFlowTask,
  type ProjectMockupType,
} from '../data/portfolioData';
import { computeDatasetSummary } from '../utils/portfolioLogic';

interface ProjectMockupProps {
  type: ProjectMockupType;
}

function DataLensMockup() {
  const [datasetId, setDatasetId] = useState(DATALENS_DATASETS[0].id);
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [extraRowsById, setExtraRowsById] = useState<Record<string, { label: string; value: number; secondary: number }[]>>({});

  const dataset =
    DATALENS_DATASETS.find((item) => item.id === datasetId) ?? DATALENS_DATASETS[0];
  const rows = [...dataset.rows, ...(extraRowsById[dataset.id] ?? [])];
  const summary = computeDatasetSummary(rows);
  const maxChartVal = Math.max(...rows.map((r) => r.value), 100);
  const activeRow =
    hoveredIdx !== null && rows[hoveredIdx]
      ? rows[hoveredIdx]
      : rows[rows.length - 1];

  const handleAddRow = () => {
    const existingExtra = extraRowsById[dataset.id] ?? [];
    if (existingExtra.length >= 3) return;
    const nextIdx = existingExtra.length + 1;
    const nextLabel = dataset.id === 'wellbeing' ? `Sun+${nextIdx}` : `Z-G${nextIdx}`;
    const nextValue = Math.min(98, 78 + nextIdx * 5);
    const nextSecondary = Math.min(90, 70 + nextIdx * 4);
    setExtraRowsById((prev) => ({
      ...prev,
      [dataset.id]: [...existingExtra, { label: nextLabel, value: nextValue, secondary: nextSecondary }],
    }));
    setHoveredIdx(rows.length);
  };

  const handleResetRows = () => {
    setExtraRowsById((prev) => ({ ...prev, [dataset.id]: [] }));
    setHoveredIdx(null);
  };

  const linePoints = rows
    .map((row, index) => {
      const x = (index / Math.max(rows.length - 1, 1)) * 240 + 14;
      const y = 66 - (row.value / maxChartVal) * 52;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE1DD] pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-[#52525B]">
            {dataset.fileName}
          </span>
          <button
            type="button"
            onClick={handleAddRow}
            disabled={(extraRowsById[dataset.id] ?? []).length >= 3}
            className="rounded border border-[#DFC7CE] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#C83762] transition-colors hover:bg-[#FDF2F5] disabled:opacity-40"
          >
            + Add row
          </button>
          {(extraRowsById[dataset.id] ?? []).length > 0 && (
            <button
              type="button"
              onClick={handleResetRows}
              className="text-[10px] font-medium text-[#71717A] hover:text-[#18181B]"
            >
              Reset
            </button>
          )}
        </div>
        <div
          role="tablist"
          aria-label="DataLens sample CSV datasets"
          className="inline-flex items-center gap-1 rounded-lg bg-[#EFE7E3] p-0.5"
        >
          {DATALENS_DATASETS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={dataset.id === item.id}
              onClick={() => {
                setDatasetId(item.id);
                setHoveredIdx(null);
              }}
              className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                dataset.id === item.id
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      {/* Computed summary row */}
      <div className="mt-3 grid grid-cols-4 gap-2">
        <div className="rounded-xl border border-[#EAE1DD] bg-white p-2">
          <p className="text-[10px] text-[#71717A]">Rows</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-[#18181B] tabular-nums">
            {summary.count}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAE1DD] bg-white p-2">
          <p className="text-[10px] text-[#71717A]">Mean</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-[#18181B] tabular-nums">
            {summary.mean}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAE1DD] bg-white p-2">
          <p className="text-[10px] text-[#71717A]">Peak</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-[#18181B] tabular-nums">
            {summary.max}
            {dataset.unit}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAE1DD] bg-white p-2">
          <p className="text-[10px] text-[#71717A]">Trend</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-[#C83762] tabular-nums">
            +{summary.deltaPercent}%
          </p>
        </div>
      </div>

      {/* Interactive Chart visualization */}
      <div className="mt-3 rounded-xl border border-[#EAE1DD] bg-white p-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-[#52525B]">
          <span>
            {dataset.metricLabel}:{' '}
            <strong className="font-mono text-[#18181B] tabular-nums">
              {activeRow.label} ({activeRow.value}
              {dataset.unit})
            </strong>
          </span>
          <div className="inline-flex items-center gap-1 rounded-md bg-[#F5EEEC] p-0.5">
            <button
              type="button"
              aria-label="Bar chart view"
              aria-pressed={chartType === 'bar'}
              onClick={() => setChartType('bar')}
              className={`rounded p-1 transition-colors ${
                chartType === 'bar'
                  ? 'bg-white text-[#C83762] shadow-xs'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <BarChart3 className="h-3 w-3" />
            </button>
            <button
              type="button"
              aria-label="Curve chart view"
              aria-pressed={chartType === 'line'}
              onClick={() => setChartType('line')}
              className={`rounded p-1 transition-colors ${
                chartType === 'line'
                  ? 'bg-white text-[#C83762] shadow-xs'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <LineChart className="h-3 w-3" />
            </button>
          </div>
        </div>

        {chartType === 'bar' ? (
          <div className="flex h-24 items-end gap-2 pt-2">
            {rows.map((row, idx) => {
              const heightPct = Math.round((row.value / maxChartVal) * 100);
              const isHovered = hoveredIdx === idx;
              return (
                <button
                  key={row.label}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                  aria-label={`${row.label}: ${row.value}${dataset.unit}`}
                  className="flex flex-1 flex-col items-center gap-1 focus:outline-none"
                >
                  <div className="flex h-16 w-full items-end gap-0.5">
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.35, delay: idx * 0.04 }}
                      style={{ height: `${heightPct}%`, originY: 1 }}
                      className={`w-full rounded-t transition-colors ${
                        isHovered ? 'bg-[#18181B]' : 'bg-[#C83762]'
                      }`}
                    />
                    <div
                      className="w-1/2 rounded-t bg-[#FADCE4]"
                      style={{
                        height: `${Math.round((row.secondary / maxChartVal) * 100)}%`,
                      }}
                    />
                  </div>
                  <span
                    className={`font-mono text-[10px] ${
                      isHovered ? 'font-semibold text-[#18181B]' : 'text-[#71717A]'
                    }`}
                  >
                    {row.label}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="h-24 pt-1">
            <svg viewBox="0 0 268 78" className="h-full w-full">
              <motion.polyline
                key={`${dataset.id}-${rows.length}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                fill="none"
                stroke="#C83762"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={linePoints}
              />
              {rows.map((row, index) => {
                const x = (index / Math.max(rows.length - 1, 1)) * 240 + 14;
                const y = 66 - (row.value / maxChartVal) * 52;
                return (
                  <g
                    key={row.label}
                    onMouseEnter={() => setHoveredIdx(index)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={hoveredIdx === index ? 5 : 3.5}
                      fill={hoveredIdx === index ? '#18181B' : '#FFFFFF'}
                      stroke="#C83762"
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y={76}
                      textAnchor="middle"
                      fill="#71717A"
                      fontSize="8"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {row.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* Natural-language query preview */}
      <AnimatePresence mode="wait">
        <motion.div
          key={dataset.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="mt-2.5 rounded-xl bg-[#FDF2F5] p-2.5 text-[11px]"
        >
          <p className="font-medium text-[#18181B]">
            Q: {dataset.sampleQuestion}
          </p>
          <p className="mt-1 text-[#52525B]">{dataset.sampleAnswer}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function FocusFlowMockup() {
  const [view, setView] = useState<'timetable' | 'flashcards'>('timetable');
  const [tasks, setTasks] = useState<FocusFlowTask[]>(FOCUSFLOW_INITIAL_TASKS);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPct = Math.round((completedCount / tasks.length) * 100);
  const activeCard = FOCUSFLOW_CARDS[cardIndex];

  return (
    <div className="rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE1DD] pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
            {completedCount}/{tasks.length} study blocks complete
          </span>
          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-[#EFE7E3]">
            <motion.div
              className="h-full bg-[#C83762]"
              animate={{ width: `${progressPct}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            />
          </div>
        </div>
        <div
          role="tablist"
          aria-label="FocusFlow workspace preview"
          className="inline-flex items-center gap-1 rounded-lg bg-[#EFE7E3] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'timetable'}
            onClick={() => setView('timetable')}
            className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              view === 'timetable'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Timetable
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'flashcards'}
            onClick={() => setView('flashcards')}
            className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              view === 'flashcards'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Flashcards
          </button>
        </div>
      </div>

      {view === 'timetable' ? (
        <div className="mt-3 space-y-2">
          {tasks.map((task) => (
            <motion.button
              key={task.id}
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => toggleTask(task.id)}
              aria-pressed={task.completed}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#EAE1DD] bg-white px-3 py-2 text-left transition-colors hover:border-[#D9A7B6]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    task.completed
                      ? 'border-[#C83762] bg-[#C83762] text-white'
                      : 'border-[#D4C9C5] bg-white'
                  }`}
                >
                  {task.completed && <Check className="h-3 w-3" aria-hidden="true" />}
                </span>
                <div className="min-w-0">
                  <p
                    className={`truncate text-xs font-medium ${
                      task.completed ? 'text-[#71717A] line-through' : 'text-[#18181B]'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-[10px] text-[#71717A]">{task.subject}</p>
                </div>
              </div>
              <span className="font-mono text-[11px] text-[#52525B] tabular-nums shrink-0">
                {task.slot}
              </span>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="mt-3">
          {/* 3D Flip Flashcard */}
          <div className="perspective-1000">
            <div
              className={`relative h-32 w-full transition-transform duration-500 preserve-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-xl border border-[#EAE1DD] bg-white p-3.5">
                <div className="flex items-center justify-between text-[11px] text-[#71717A]">
                  <span>{activeCard.subject}</span>
                  <span className="font-mono tabular-nums">
                    Card {cardIndex + 1}/{FOCUSFLOW_CARDS.length}
                  </span>
                </div>
                <p className="text-xs font-semibold leading-relaxed text-[#18181B]">
                  {activeCard.prompt}
                </p>
                <span className="text-[10px] text-[#C83762]">
                  Question side
                </span>
              </div>

              {/* Back */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-xl border border-[#DFB9C5] bg-[#FDF2F5] p-3.5">
                <div className="flex items-center justify-between text-[11px] text-[#C83762]">
                  <span>Answer · {activeCard.subject}</span>
                  <span className="font-mono tabular-nums">
                    {cardIndex + 1}/{FOCUSFLOW_CARDS.length}
                  </span>
                </div>
                <p className="text-xs leading-relaxed font-medium text-[#18181B]">
                  {activeCard.answer}
                </p>
                <span className="text-[10px] text-[#71717A]">
                  Active recall complete
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFlipped((prev) => !prev)}
              className="rounded-lg bg-[#C83762] px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#AD2951]"
            >
              {flipped ? 'Hide answer' : 'Reveal answer'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIndex((prev) => (prev + 1) % FOCUSFLOW_CARDS.length);
                setFlipped(false);
              }}
              className="rounded-lg border border-[#EAE1DD] bg-white px-3 py-1.5 text-[11px] font-medium text-[#18181B] transition-colors hover:bg-[#F7F1EC]"
            >
              Next card
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function VenueValetMockup() {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  return (
    <div className="rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9] p-4">
      <div className="flex items-center justify-between border-b border-[#EAE1DD] pb-2.5 text-[11px] text-[#71717A]">
        <span className="font-medium text-[#18181B]">Venue Valet UI</span>
        <div className="inline-flex items-center gap-1 rounded-md bg-[#EFE7E3] p-0.5">
          <button
            type="button"
            aria-label="Desktop layout preview"
            aria-pressed={viewport === 'desktop'}
            onClick={() => setViewport('desktop')}
            className={`rounded p-1 transition-colors ${
              viewport === 'desktop'
                ? 'bg-white text-[#C83762] shadow-xs'
                : 'text-[#71717A]'
            }`}
          >
            <Monitor className="h-3 w-3" />
          </button>
          <button
            type="button"
            aria-label="Mobile layout preview"
            aria-pressed={viewport === 'mobile'}
            onClick={() => setViewport('mobile')}
            className={`rounded p-1 transition-colors ${
              viewport === 'mobile'
                ? 'bg-white text-[#C83762] shadow-xs'
                : 'text-[#71717A]'
            }`}
          >
            <Smartphone className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex justify-center">
        <div
          className={`space-y-2 transition-all duration-300 ${
            viewport === 'mobile' ? 'w-44' : 'w-full'
          }`}
        >
          <div className="rounded-xl bg-[#18181B] p-3 text-white">
            <p className="text-[10px] text-[#F9C6D5]">Hospitality &amp; Arrival</p>
            <p className="mt-1 font-display text-xs font-semibold">
              Seamless guest arrival &amp; bookings
            </p>
          </div>
          <div
            className={`grid gap-2 ${
              viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            <div className="rounded-lg border border-[#EAE1DD] bg-white p-2">
              <p className="text-[11px] font-semibold text-[#18181B]">Responsive</p>
              <p className="text-[10px] text-[#71717A]">Clear booking flow</p>
            </div>
            <div className="rounded-lg border border-[#EAE1DD] bg-white p-2">
              <p className="text-[11px] font-semibold text-[#18181B]">Clean UI</p>
              <p className="text-[10px] text-[#71717A]">HTML, CSS &amp; JS</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudyRoomMockup() {
  const [sessionMins, setSessionMins] = useState<25 | 5>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const totalSeconds = sessionMins * 60;
  const progress = secondsLeft / totalSeconds;
  const circumference = 2 * Math.PI * 18;
  const dashOffset = circumference * (1 - progress);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const switchMode = (newMins: 25 | 5) => {
    setRunning(false);
    setSessionMins(newMins);
    setSecondsLeft(newMins * 60);
  };

  return (
    <div className="rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9] p-4">
      <div className="flex items-center justify-between border-b border-[#EAE1DD] pb-2.5 text-[11px] text-[#71717A]">
        <span className="font-medium text-[#18181B]">Focus Block Timer</span>
        <div className="inline-flex items-center gap-1 rounded-md bg-[#EFE7E3] p-0.5">
          <button
            type="button"
            onClick={() => switchMode(25)}
            className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
              sessionMins === 25 ? 'bg-white text-[#18181B]' : 'text-[#71717A]'
            }`}
          >
            25m Focus
          </button>
          <button
            type="button"
            onClick={() => switchMode(5)}
            className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
              sessionMins === 5 ? 'bg-white text-[#18181B]' : 'text-[#71717A]'
            }`}
          >
            5m Break
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl border border-[#EAE1DD] bg-white px-3.5 py-3">
        <div className="flex items-center gap-3">
          <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
            <circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              stroke="#FADCE4"
              strokeWidth="3.5"
            />
            <circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              stroke="#C83762"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-300"
            />
          </svg>
          <div>
            <p className="font-mono text-xl font-semibold text-[#18181B] tabular-nums">
              {mins}:{secs}
            </p>
            <p className="text-[10px] text-[#71717A]">
              {sessionMins === 25 ? 'Deep study block' : 'Short recharge'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRunning((prev) => !prev)}
            aria-label={running ? 'Pause Pomodoro timer' : 'Start Pomodoro timer'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#C83762] text-white transition-colors hover:bg-[#AD2951]"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(sessionMins * 60);
            }}
            aria-label="Reset Pomodoro timer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAE1DD] bg-[#FCFBF9] text-[#52525B] transition-colors hover:text-[#18181B]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

const AGRISMART_ZONES = [
  {
    id: 'zone-a',
    label: 'Zone A · Wheat',
    moisture: '64%',
    waterSaved: '14%',
    recommendation: 'Optimal moisture — hold irrigation until evening temperature drop.',
  },
  {
    id: 'zone-b',
    label: 'Zone B · Greens',
    moisture: '48%',
    waterSaved: '21%',
    recommendation: 'Targeted drip cycle scheduled (12 min) before peak evaporation.',
  },
  {
    id: 'zone-c',
    label: 'Zone C · Orchard',
    moisture: '81%',
    waterSaved: '26%',
    recommendation: 'High retention detected — skip next irrigation cycle to prevent runoff.',
  },
];

function AgriSmartMockup() {
  const [activeZone, setActiveZone] = useState(AGRISMART_ZONES[1].id);
  const current =
    AGRISMART_ZONES.find((z) => z.id === activeZone) ?? AGRISMART_ZONES[0];

  return (
    <div className="rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9] p-4">
      <div className="flex items-center justify-between border-b border-[#EAE1DD] pb-2.5 text-[11px] text-[#71717A]">
        <span className="font-medium text-[#18181B]">AgriSmart AI Decision View</span>
        <span className="font-mono text-[10px] text-[#C83762] tabular-nums">
          -{current.waterSaved} waste
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 items-center gap-1.5">
        {AGRISMART_ZONES.map((zone) => {
          const isSelected = zone.id === activeZone;
          return (
            <button
              key={zone.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveZone(zone.id)}
              className={`rounded-lg border px-2 py-2 text-center text-[11px] font-semibold transition-colors ${
                isSelected
                  ? 'border-[#18181B] bg-[#18181B] text-[#F4A6BC]'
                  : 'border-[#EAE1DD] bg-white text-[#18181B] hover:border-[#C83762]'
              }`}
            >
              {zone.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-[#EAE1DD] bg-white p-2.5">
          <p className="text-[10px] text-[#71717A]">Soil Moisture</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-[#18181B] tabular-nums">
            {current.moisture}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAE1DD] bg-white p-2.5">
          <p className="text-[10px] text-[#71717A]">Estimated Savings</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-[#C83762] tabular-nums">
            {current.waterSaved} water
          </p>
        </div>
      </div>

      <div className="mt-2.5 rounded-xl bg-[#FDF2F5] px-3 py-2">
        <p className="font-mono text-[10px] font-semibold text-[#C83762]">
          AI Advisory
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[#52525B]">
          {current.recommendation}
        </p>
      </div>
    </div>
  );
}

export function ProjectMockup({ type }: ProjectMockupProps) {
  switch (type) {
    case 'datalens':
      return <DataLensMockup />;
    case 'focusflow':
      return <FocusFlowMockup />;
    case 'venue-valet':
      return <VenueValetMockup />;
    case 'study-room':
      return <StudyRoomMockup />;
    case 'agrismart':
      return <AgriSmartMockup />;
  }
}
