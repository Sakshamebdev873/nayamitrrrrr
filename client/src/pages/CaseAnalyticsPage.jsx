import { useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import CountUp from 'react-countup';
import { ArrowUpIcon, ArrowDownIcon, CalendarIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { BarChart3, Info } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';
import { CASE_STATISTICS } from '@/data/caseStatistics';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);
ChartJS.defaults.font.family = 'Montserrat';

const PERIODS = [
  { id: '1year', label: '1 Year' },
  { id: '2year', label: '2 Years' },
  { id: '5year', label: '5 Years' },
];

/** Same series, same colour in every chart: instituted = gray, disposed = brand blue. */
const SERIES_COLORS = ['156, 163, 175', '37, 99, 235'];

const PANEL_CLASS = 'rounded-2xl bg-white p-6 shadow-[0_4px_12px_rgba(0,0,0,0.08)] ring-1 ring-gray-100';

export default function CaseAnalyticsPage() {
  const [activePeriod, setActivePeriod] = useState('1year');
  const data = CASE_STATISTICS;
  const period = data.timePeriods[activePeriod];
  const periodLabel = PERIODS.find((p) => p.id === activePeriod).label;

  return (
    <>
      <PageHeader
        eyebrow="Case Analysis"
        title="Court case dashboard"
        icon={BarChart3}
        description="Case statistics and disposal analytics, modelled on the Supreme Court of India's public dashboard."
      >
        <p className="m-0 flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm text-gray-600 shadow-sm">
          <Info className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
          Illustrative sample data
        </p>
      </PageHeader>

      <section className="px-5 py-10 md:px-[60px] md:py-14">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-8">
          <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <StatCard title="Total cases" value={data.totalCases} change={12.5} icon={<CalendarIcon className="h-6 w-6 text-blue-500" />} />
            <StatCard title="Disposed cases" value={data.disposedCases} change={15.2} icon={<ChartBarIcon className="h-6 w-6 text-blue-500" />} />
            <StatCard title="Pending cases" value={data.pendingCases} change={-8.3} lowerIsBetter icon={<ChartBarIcon className="h-6 w-6 text-gray-500" />} />
          </Stagger>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Time period">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePeriod(p.id)}
                aria-pressed={activePeriod === p.id}
                className={`rounded-xl px-4 py-2 font-medium transition-colors ${
                  activePeriod === p.id ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Reveal className={`${PANEL_CLASS} lg:col-span-2`}>
              <h2 className="m-0 mb-4 text-xl font-semibold text-gray-800">Case disposal trend ({periodLabel})</h2>
              <BarChart data={period} />
            </Reveal>
            <Reveal delay={0.1} className={PANEL_CLASS}>
              <h2 className="m-0 mb-4 text-xl font-semibold text-gray-800">Case type distribution</h2>
              <PieChart data={data.caseTypes} />
            </Reveal>
          </div>

          <Reveal className={PANEL_CLASS}>
            <h2 className="m-0 mb-6 text-xl font-semibold text-gray-800">Detailed case type statistics</h2>
            <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {Object.entries(data.caseTypes).map(([type, typeData]) => (
                <CaseTypeCard key={type} type={type} data={typeData} disposalRate={data.disposalRates[type]} />
              ))}
            </Stagger>
          </Reveal>

          <Reveal className={PANEL_CLASS}>
            <h2 className="m-0 mb-6 text-xl font-semibold text-gray-800">Recent case statistics</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-gray-200 p-4">
                <h3 className="m-0 mb-4 flex items-center font-medium text-gray-800">
                  <CalendarIcon className="mr-2 h-5 w-5 text-blue-500" />
                  Last month case flow
                </h3>
                <div className="mb-4 grid grid-cols-2 gap-4">
                  <StatBox title="Instituted" value={data.lastMonth.instituted} change={data.lastMonth.institutedChange} bgColor="bg-gray-100" textColor="text-gray-800" />
                  <StatBox title="Disposed" value={data.lastMonth.disposed} change={data.lastMonth.disposedChange} bgColor="bg-blue-50" textColor="text-blue-700" />
                </div>
                <div className="h-64">
                  <TrendChart
                    labels={['Week 1', 'Week 2', 'Week 3', 'Week 4']}
                    institutedData={data.lastMonth.weeklyInstituted}
                    disposedData={data.lastMonth.weeklyDisposed}
                    colors={SERIES_COLORS}
                  />
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 p-4">
                <h3 className="m-0 mb-4 flex items-center font-medium text-gray-800">
                  <CalendarIcon className="mr-2 h-5 w-5 text-blue-500" />
                  Last year case flow
                </h3>
                <div className="mb-4 grid grid-cols-2 gap-4">
                  <StatBox title="Instituted" value={data.lastYear.instituted} change={data.lastYear.institutedChange} bgColor="bg-gray-100" textColor="text-gray-800" />
                  <StatBox title="Disposed" value={data.lastYear.disposed} change={data.lastYear.disposedChange} bgColor="bg-blue-50" textColor="text-blue-700" />
                </div>
                <div className="h-64">
                  <TrendChart
                    labels={['Q1', 'Q2', 'Q3', 'Q4']}
                    institutedData={data.lastYear.quarterlyInstituted}
                    disposedData={data.lastYear.quarterlyDisposed}
                    colors={SERIES_COLORS}
                  />
                </div>
              </div>
            </div>
          </Reveal>

          <DisposalAnalysisPanel data={data} />
        </div>
      </section>
    </>
  );
}

/**
 * Arrow + percentage. The arrow follows the sign of the change; the colour
 * follows whether that change is good news (for pending cases, down is good).
 */
const Change = ({ value, suffix = '', lowerIsBetter = false }) => {
  const up = value >= 0;
  const good = lowerIsBetter ? !up : up;
  const Arrow = up ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className={`flex items-center gap-1 ${good ? 'text-green-600' : 'text-red-600'}`}>
      <Arrow className="h-4 w-4" aria-hidden="true" />
      <span>
        {Math.abs(value)}%{suffix}
      </span>
    </span>
  );
};

const StatBox = ({ title, value, change, bgColor, textColor }) => (
  <div className={`${bgColor} rounded-xl p-3`}>
    <p className="m-0 text-sm font-medium text-gray-500">{title}</p>
    <div className="mt-1 flex items-end justify-between">
      <p className={`m-0 text-2xl font-bold tabular-nums ${textColor}`}>{value.toLocaleString()}</p>
      <span className="text-xs">
        <Change value={change} />
      </span>
    </div>
  </div>
);

const TrendChart = ({ labels, institutedData, disposedData, colors }) => {
  const [a, b] = colors;
  const chartData = {
    labels,
    datasets: [
      { label: 'Instituted', data: institutedData, backgroundColor: `rgba(${a}, 0.75)`, borderRadius: 6 },
      { label: 'Disposed', data: disposedData, backgroundColor: `rgba(${b}, 0.75)`, borderRadius: 6 },
    ],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
    scales: { y: { beginAtZero: true } },
  };
  return <Bar data={chartData} options={options} />;
};

const StatCard = ({ title, value, change, icon, lowerIsBetter }) => (
  <StaggerItem className="rounded-2xl bg-white p-6 shadow-[0_4px_12px_rgba(0,0,0,0.08)] ring-1 ring-gray-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(30,64,175,0.12)]">
    <div className="flex items-start justify-between">
      <div>
        <p className="m-0 text-sm font-medium text-gray-500">{title}</p>
        <p className="m-0 mt-2 text-3xl font-bold text-gray-800 tabular-nums">
          <CountUp end={value} separator="," duration={1.6} enableScrollSpy scrollSpyOnce />
        </p>
      </div>
      <div className="rounded-xl bg-blue-50 p-2">{icon}</div>
    </div>
    <div className="mt-4 flex items-center text-sm">
      <Change value={change} suffix=" from last period" lowerIsBetter={lowerIsBetter} />
    </div>
  </StaggerItem>
);

// Component for Bar Chart
const BarChart = ({ data }) => {
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Cases Disposed',
        data: data.monthlyData,
        backgroundColor: 'rgba(37, 99, 235, 0.75)',
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return <Bar data={chartData} options={options} />;
};

// Component for Pie Chart
const PieChart = ({ data }) => {
  const chartData = {
    labels: Object.keys(data).map(type => type.charAt(0).toUpperCase() + type.slice(1)),
    datasets: [
      {
        data: Object.values(data).map(d => d.pending + d.disposed),
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(139, 92, 246, 0.7)',
          'rgba(20, 184, 166, 0.7)',
          'rgba(244, 63, 94, 0.7)',
          'rgba(234, 88, 12, 0.7)',
          'rgba(220, 38, 38, 0.7)',
          'rgba(101, 163, 13, 0.7)',
          'rgba(124, 58, 237, 0.7)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(139, 92, 246, 1)',
          'rgba(20, 184, 166, 1)',
          'rgba(244, 63, 94, 1)',
          'rgba(234, 88, 12, 1)',
          'rgba(220, 38, 38, 1)',
          'rgba(101, 163, 13, 1)',
          'rgba(124, 58, 237, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  return <Pie data={chartData} />;
};

// Component for Case Type Cards
const CaseTypeCard = ({ type, data, disposalRate }) => {
  return (
    <StaggerItem className="rounded-xl border border-gray-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      <h3 className="font-medium text-gray-800 capitalize">{type}</h3>
      <div className="mt-3 space-y-2">
        <div className="flex justify-between">
          <span className="text-sm text-gray-500">Pending:</span>
          <span className="font-medium">{data.pending.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-500">Disposed:</span>
          <span className="font-medium text-blue-700">{data.disposed.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-500">Disposal Rate:</span>
          <span className="font-medium">{disposalRate}%</span>
        </div>
      </div>
    </StaggerItem>
  );
};



// Enhanced Disposal Analysis Panel
const DisposalAnalysisPanel = ({ data }) => {
  return (
    <Reveal className={PANEL_CLASS}>
      <h2 className="m-0 mb-6 text-xl font-semibold text-gray-800">Disposal analysis</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Disposal Efficiency */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-medium text-gray-800 mb-3">Disposal Efficiency</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-gray-700">Overall Disposal Rate</span>
                <span className="text-sm font-medium text-blue-600">
                  {Math.round((data.disposedCases / data.totalCases) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="h-2.5 rounded-full bg-blue-600 transition-[width] duration-1000" 
                  style={{ width: `${(data.disposedCases / data.totalCases) * 100}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-gray-700">Civil Cases</span>
                <span className="text-sm font-medium text-blue-600">
                  {data.disposalRates.civil}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full" 
                  style={{ width: `${data.disposalRates.civil}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-gray-700">Criminal Cases</span>
                <span className="text-sm font-medium text-blue-600">
                  {data.disposalRates.criminal}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full" 
                  style={{ width: `${data.disposalRates.criminal}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Case Clearance Rate */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-medium text-gray-800 mb-3">Case Clearance Rate</h3>
          <div className="flex items-center justify-center h-full">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle
                  className="text-gray-200"
                  strokeWidth="10"
                  stroke="currentColor"
                  fill="transparent"
                  r="40"
                  cx="50"
                  cy="50"
                />
                <circle
                  className="text-blue-600"
                  strokeWidth="10"
                  strokeDasharray={`${(data.disposedCases / data.totalCases) * 251}, 251`}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  r="40"
                  cx="50"
                  cy="50"
                />
              </svg>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <span className="text-2xl font-bold text-gray-800">
                  {Math.round((data.disposedCases / data.totalCases) * 100)}%
                </span>
                <p className="text-xs text-gray-500">Clearance Rate</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Yearly Comparison */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="font-medium text-gray-800 mb-3">Yearly Disposal Comparison</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Period</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cases</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Disposed Cases</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pending Cases</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Disposal Rate</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Object.entries(data.timePeriods).map(([period, periodData]) => (
                <tr key={period}>
                  <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900 capitalize">
                    {period.replace('year', ' Year')}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                    {periodData.totalCases.toLocaleString()}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-blue-700">
                    {periodData.disposedCases.toLocaleString()}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                    {periodData.pendingCases.toLocaleString()}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-blue-600">
                    {Math.round((periodData.disposedCases / periodData.totalCases) * 100)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Reveal>
  );
};
