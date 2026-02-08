export default function StatCard({ title, value, subtitle }) {
  return (
    <div className="bg-white p-4 rounded shadow">
      <h4 className="text-gray-500 text-sm">{title}</h4>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-gray-400">{subtitle}</p>
    </div>
  )
}
