import { LineChart, Line, ResponsiveContainer } from 'recharts'

const StatCard = ({ title, value, trend, icon, chart }) => {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-gray-700 text-sm mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-primary">{value}</h3>
        </div>
        <div className={`bg-white w-12 h-12 rounded-lg flex items-center justify-center ${icon.bgColor}`}>
          {icon.element}
        </div>
      </div>
      
      {trend && (
        <div className={`text-sm font-medium ${trend.positive ? 'text-black' : 'text-white'}`}>
          {trend.positive ? '↑' : '↓'} {trend.value}% from last month
        </div>
      )}
      
      {/* {chart && (
        <div className="mt-4">
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={chart}>
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#1E88E5" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )} */}
    </div>
  )
}

export default StatCard
