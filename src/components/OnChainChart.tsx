import React from 'react'
import { Activity, TrendingUp } from 'lucide-react'

interface OnChainData {
  timestamp: number
  price: number
  volume: number
  transactions: number
}

interface OnChainChartProps {
  data: OnChainData[]
  title?: string
}

const OnChainChart: React.FC<OnChainChartProps> = ({ data, title = "オンチェーンデータ" }) => {
  const maxPrice = Math.max(...data.map(d => d.price))
  const minPrice = Math.min(...data.map(d => d.price))
  const priceRange = maxPrice - minPrice
  
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('ja-JP', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  const formatPrice = (price: number) => {
    return `¥${price.toLocaleString()}`
  }
  
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Activity className="w-5 h-5 mr-2 text-gray-600" />
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <TrendingUp className="w-4 h-4 mr-1" />
          リアルタイム
        </div>
      </div>
      
      {data.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          データを読み込み中...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Price Chart */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">価格推移</h4>
            <div className="relative h-32 bg-gray-50 rounded-lg p-4">
              <svg className="w-full h-full" viewBox="0 0 400 100">
                <polyline
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2"
                  points={data.map((item, index) => {
                    const x = (index / (data.length - 1)) * 380 + 10
                    const y = 90 - ((item.price - minPrice) / priceRange) * 80
                    return `${x},${y}`
                  }).join(' ')}
                />
                {data.map((item, index) => {
                  const x = (index / (data.length - 1)) * 380 + 10
                  const y = 90 - ((item.price - minPrice) / priceRange) * 80
                  return (
                    <circle
                      key={index}
                      cx={x}
                      cy={y}
                      r="3"
                      fill="#3B82F6"
                      className="hover:r-4 transition-all"
                    >
                      <title>{formatPrice(item.price)} - {formatTime(item.timestamp)}</title>
                    </circle>
                  )
                })}
              </svg>
            </div>
          </div>
          
          {/* Data Table */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">詳細データ</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      時刻
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      価格
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      取引量
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      取引数
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.slice(-5).map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(item.timestamp)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatPrice(item.price)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                        {item.volume.toLocaleString()}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                        {item.transactions.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OnChainChart