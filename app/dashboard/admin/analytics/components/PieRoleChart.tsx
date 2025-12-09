'use client'

import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'

export default function PieRoleChart({ guru, siswa }: any) {
  const data = [
    { name: 'Guru', value: guru },
    { name: 'Siswa', value: siswa },
  ]

  const COLORS = ['#007bff', '#ff4d4f']

  return (
    <PieChart width={300} height={260}>
      <Pie data={data} cx="50%" cy="50%" outerRadius={80} dataKey="value">
        {data.map((_, index) => (
          <Cell key={index} fill={COLORS[index]} />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  )
}
