import { memo } from 'react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts'
import { rate, type SpeedPoint } from '../api'

export default memo(function SpeedChart({ sp }: { sp: SpeedPoint[] }): React.JSX.Element {
  const max = Math.max(1024 * 64, ...sp.map((p) => Math.max(p.up, p.down)))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={sp} margin={{ top: 6, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gDown" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.45} />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gUp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--up)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--up)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <YAxis hide domain={[0, max * 1.15]} />
        <Tooltip
          cursor={{ stroke: 'var(--line-strong)' }}
          contentStyle={{ background: 'var(--panel-2)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 12 }}
          labelFormatter={() => ''}
          formatter={(v, n) => [rate(Number(v)), n === 'down' ? 'Загрузка' : 'Отдача']}
        />
        <Area type="monotone" dataKey="down" stroke="var(--accent)" strokeWidth={2} fill="url(#gDown)" isAnimationActive={false} />
        <Area type="monotone" dataKey="up" stroke="var(--up)" strokeWidth={1.6} fill="url(#gUp)" isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
})
