import React from 'react'
import { BarChart3 } from 'lucide-react'

interface VolumeData {
  time: string
  volume: number
  value: number
}

interface VolumeChartProps {
  data: VolumeData[]
  title?: string
}

const VolumeChart: React.FC<VolumeChartProps> = ({ data, title = "取引量チャート" }) => {
  const maxVolume = Math.max(...data.map(d => d.volume))
  
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center mb-6">
        <BarChart3 className="w-5 h-5 mr-2 text-gray-600" />
        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
      </div>
      
      <div className="space-y-4">
        {data.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            データがありません
          </div>
        ) : (
          <div className="space-y-3">
            {data.map((item, index) => {
              const heightPercentage = (item.volume / maxVolume) * 100
              return (
                <div key={index} className="flex items-center space-x-4">
                  <div className="w-16 text-sm text-gray-600 font-mono">
                    {item.time}
                  </div>
                  <div className="flex-1 flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-6 relative">
                      <div
                        className="bg-blue-500 h-6 rounded-full transition-all duration-300 flex items-center justify-end pr-2"
                        style={{ width: `${heightPercentage}%` }}
                      >
                        <span className="text-white text-xs font-medium">
                          {item.volume.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="w-20 text-sm text-gray-900 font-medium text-right">
                    ¥{item.value.toLocaleString()}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      
      {data.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex justify-between text-sm text-gray-600">
            <span>総取引量: {data.reduce((sum, item) => sum + item.volume, 0).toLocaleString()}</span>
            <span>総取引額: ¥{data.reduce((sum, item) => sum + item.value, 0).toLocaleString()}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default VolumeChart