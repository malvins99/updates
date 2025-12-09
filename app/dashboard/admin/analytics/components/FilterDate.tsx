'use client'

export default function FilterDate({ value, setValue }: any) {
  return (
    <div className="mb-4">
      <select
        className="border p-2 rounded-lg"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      >
        <option value="today">Today</option>
        <option value="yesterday">Yesterday</option>
        <option value="last7">Last 7 Days</option>
        <option value="last30">Last 30 Days</option>
        <option value="thisMonth">This Month</option>
        <option value="all">All</option>
      </select>
    </div>
  )
}
