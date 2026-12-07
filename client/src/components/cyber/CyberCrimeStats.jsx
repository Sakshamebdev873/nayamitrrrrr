import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';

// Notes now describe the same categories the chart shows (they previously didn't match).
const CATEGORIES = [
  { name: 'Phishing', value: 5255, color: '#2563eb', note: 'Leading threat, growing about 20% a year.' },
  { name: 'Online Harassment', value: 4410, color: '#7c3aed', note: 'Social-media abuse and cyberbullying keep rising.' },
  { name: 'Identity Theft', value: 3462, color: '#60a5fa', note: 'Rising with data leaks, about 15% a year.' },
  { name: 'Credit Card Fraud', value: 2233, color: '#1e40af', note: 'Card-not-present and UPI frauds are surging.' },
  { name: 'Ransomware', value: 1748, color: '#a78bfa', note: 'Fewer cases but the most costly per incident.' },
];

const total = CATEGORIES.reduce((sum, c) => sum + c.value, 0);

export function CyberCrimeStats() {
  return (
    <div className="grid grid-cols-1 items-center gap-8 rounded-2xl bg-white p-6 shadow-[0_4px_12px_rgba(0,0,0,0.08)] md:p-8 lg:grid-cols-2">
      <Reveal className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={CATEGORIES}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="52%"
              outerRadius="88%"
              paddingAngle={2}
              animationDuration={1100}
            >
              {CATEGORIES.map((c) => (
                <Cell key={c.name} fill={c.color} stroke="#fff" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [`${value.toLocaleString()} cases`, '']}
              contentStyle={{ borderRadius: 10, border: '1px solid #e5e7eb', fontFamily: 'Montserrat' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </Reveal>
      <Stagger as="ul" className="m-0 flex list-none flex-col gap-3 p-0">
        {CATEGORIES.map((c) => (
          <StaggerItem as="li" key={c.name} className="flex items-start gap-3">
            <span className="mt-1.5 h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: c.color }} aria-hidden="true" />
            <div className="flex flex-1 flex-col">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-gray-800">{c.name}</span>
                <span className="text-sm font-medium text-gray-500 tabular-nums">
                  {Math.round((c.value / total) * 100)}%
                </span>
              </span>
              <span className="text-sm text-gray-600">{c.note}</span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}
