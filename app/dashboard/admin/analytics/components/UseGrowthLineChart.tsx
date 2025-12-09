'use client'

import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts'

export default function UserGrowthLineChart({ data }: any) {
  return (
    <LineChart width={500} height={260} data={data}>
      <Line type="monotone" dataKey="count" stroke="#2563eb" />
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="month" />
      <YAxis />
      <Tooltip />
    </LineChart>
  )
}
