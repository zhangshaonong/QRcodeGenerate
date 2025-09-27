import React, { useState, useRef, useEffect } from 'react'
import QRCode from 'qrcode'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { Download, Plus, Trash2, QrCode, Upload, Palette, FileText } from 'lucide-react'

interface QRItem {
  id: string
  text: string
  dataUrl: string
  frameStyle: 'none' | 'rounded' | 'square' | 'decorative'
  qrColor: string
  frameColor: string
  backgroundColor: string
  logoFile?: File
  logoDataUrl?: string
}

interface QROptions {
  frameStyle: 'none' | 'rounded' | 'square' | 'decorative'
  qrColor: string
  frameColor: string
  backgroundColor: string
}

const QRGenerator: React.FC = () => {
  const [qrItems, setQrItems] = useState<QRItem[]>([{ 
    id: '1', 
    text: '', 
    dataUrl: '',
    frameStyle: 'rounded',
    qrColor: '#000000',
    frameColor: '#4F46E5',
    backgroundColor: '#FFFFFF'
  }])
  const [isGenerating, setIsGenerating] = useState(false)
  const [globalOptions, setGlobalOptions] = useState<QROptions>({
    frameStyle: 'rounded',
    qrColor: '#000000',
    frameColor: '#4F46E5',
    backgroundColor: '#FFFFFF'
  })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const csvInputRef = useRef<HTMLInputElement>(null)

  const addQRItem = () => {
    const newId = Date.now().toString()
    setQrItems([...qrItems, { 
      id: newId, 
      text: '', 
      dataUrl: '',
      frameStyle: globalOptions.frameStyle,
      qrColor: globalOptions.qrColor,
      frameColor: globalOptions.frameColor,
      backgroundColor: globalOptions.backgroundColor
    }])
  }

  const removeQRItem = (id: string) => {
    if (qrItems.length > 1) {
      setQrItems(qrItems.filter(item => item.id !== id))
    }
  }

  const updateQRText = (id: string, text: string) => {
    setQrItems(qrItems.map(item => 
      item.id === id ? { ...item, text } : item
    ))
  }

  const updateQROptions = (id: string, options: Partial<QRItem>) => {
    setQrItems(qrItems.map(item => 
      item.id === id ? { ...item, ...options } : item
    ))
  }

  const applyGlobalOptions = () => {
    setQrItems(qrItems.map(item => ({
      ...item,
      frameStyle: globalOptions.frameStyle,
      qrColor: globalOptions.qrColor,
      frameColor: globalOptions.frameColor,
      backgroundColor: globalOptions.backgroundColor
    })))
  }

  const handleLogoUpload = (id: string, file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const logoDataUrl = e.target?.result as string
      updateQROptions(id, { logoFile: file, logoDataUrl })
    }
    reader.readAsDataURL(file)
  }

  const handleCSVUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const csvText = e.target?.result as string
      parseCSVAndCreateQRItems(csvText)
    }
    reader.readAsText(file, 'UTF-8')
  }

  const parseCSVAndCreateQRItems = (csvText: string) => {
    const lines = csvText.split('\n').filter(line => line.trim())
    if (lines.length === 0) {
      alert('CSVファイルが空です')
      return
    }

    const newQRItems: QRItem[] = []
    
    lines.forEach((line, index) => {
      const text = line.trim()
      if (text) {
        const newId = `csv-${Date.now()}-${index}`
        newQRItems.push({
          id: newId,
          text: text,
          dataUrl: '',
          frameStyle: globalOptions.frameStyle,
          qrColor: globalOptions.qrColor,
          frameColor: globalOptions.frameColor,
          backgroundColor: globalOptions.backgroundColor
        })
      }
    })

    if (newQRItems.length > 0) {
      setQrItems(newQRItems)
      alert(`${newQRItems.length}個のQRコードを読み込みました`)
    } else {
      alert('有効なデータが見つかりませんでした')
    }
  }

  const handleCSVFileSelect = () => {
    csvInputRef.current?.click()
  }

  const generateQRCode = async (item: QRItem): Promise<string> => {
    if (!item.text.trim()) return ''
    
    try {
      // 基本のQRコードを生成
      const qrDataUrl = await QRCode.toDataURL(item.text, {
        width: 200,
        margin: 1,
        color: {
          dark: item.qrColor,
          light: item.backgroundColor
        }
      })
      
      // Canvasでフレームとロゴを追加
      const canvas = canvasRef.current
      if (!canvas) return qrDataUrl
      
      const ctx = canvas.getContext('2d')
      if (!ctx) return qrDataUrl
      
      const finalSize = 300
      canvas.width = finalSize
      canvas.height = finalSize
      
      // 背景を描画
      ctx.fillStyle = item.backgroundColor
      ctx.fillRect(0, 0, finalSize, finalSize)
      
      // フレームを描画
      if (item.frameStyle !== 'none') {
        ctx.fillStyle = item.frameColor
        const frameWidth = 20
        
        if (item.frameStyle === 'rounded') {
          ctx.beginPath()
          ctx.roundRect(0, 0, finalSize, finalSize, 15)
          ctx.fill()
          
          ctx.fillStyle = item.backgroundColor
          ctx.beginPath()
          ctx.roundRect(frameWidth, frameWidth, finalSize - frameWidth * 2, finalSize - frameWidth * 2, 10)
          ctx.fill()
        } else if (item.frameStyle === 'square') {
          ctx.fillRect(0, 0, finalSize, finalSize)
          ctx.fillStyle = item.backgroundColor
          ctx.fillRect(frameWidth, frameWidth, finalSize - frameWidth * 2, finalSize - frameWidth * 2)
        } else if (item.frameStyle === 'decorative') {
          // 装飾的なフレーム
          ctx.fillRect(0, 0, finalSize, finalSize)
          
          // 内側の装飾
          ctx.fillStyle = item.backgroundColor
          ctx.fillRect(frameWidth, frameWidth, finalSize - frameWidth * 2, finalSize - frameWidth * 2)
          
          // 角の装飾
          ctx.fillStyle = item.frameColor
          const cornerSize = 30
          // 左上
          ctx.fillRect(frameWidth, frameWidth, cornerSize, 5)
          ctx.fillRect(frameWidth, frameWidth, 5, cornerSize)
          // 右上
          ctx.fillRect(finalSize - frameWidth - cornerSize, frameWidth, cornerSize, 5)
          ctx.fillRect(finalSize - frameWidth - 5, frameWidth, 5, cornerSize)
          // 左下
          ctx.fillRect(frameWidth, finalSize - frameWidth - 5, cornerSize, 5)
          ctx.fillRect(frameWidth, finalSize - frameWidth - cornerSize, 5, cornerSize)
          // 右下
          ctx.fillRect(finalSize - frameWidth - cornerSize, finalSize - frameWidth - 5, cornerSize, 5)
          ctx.fillRect(finalSize - frameWidth - 5, finalSize - frameWidth - cornerSize, 5, cornerSize)
        }
      }
      
      // QRコードを描画
      const qrImg = new Image()
      await new Promise((resolve) => {
        qrImg.onload = resolve
        qrImg.src = qrDataUrl
      })
      
      const qrSize = item.frameStyle !== 'none' ? 200 : 250
      const qrOffset = (finalSize - qrSize) / 2
      ctx.drawImage(qrImg, qrOffset, qrOffset, qrSize, qrSize)
      
      // ロゴを描画
      if (item.logoDataUrl) {
        const logoImg = new Image()
        await new Promise((resolve) => {
          logoImg.onload = resolve
          logoImg.src = item.logoDataUrl!
        })
        
        const logoSize = 40
        const logoOffset = (finalSize - logoSize) / 2
        
        // ロゴの背景（白い円）
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(finalSize / 2, finalSize / 2, logoSize / 2 + 5, 0, 2 * Math.PI)
        ctx.fill()
        
        // ロゴを円形にクリップ
        ctx.save()
        ctx.beginPath()
        ctx.arc(finalSize / 2, finalSize / 2, logoSize / 2, 0, 2 * Math.PI)
        ctx.clip()
        ctx.drawImage(logoImg, logoOffset, logoOffset, logoSize, logoSize)
        ctx.restore()
      }
      
      return canvas.toDataURL('image/png')
    } catch (error) {
      console.error('QRコード生成エラー:', error)
      return ''
    }
  }

  const generateAllQRCodes = async () => {
    setIsGenerating(true)
    
    const updatedItems = await Promise.all(
      qrItems.map(async (item) => {
        const dataUrl = await generateQRCode(item)
        return { ...item, dataUrl }
      })
    )
    
    setQrItems(updatedItems)
    setIsGenerating(false)
  }

  const downloadSingle = (item: QRItem) => {
    if (!item.dataUrl) return
    
    const link = document.createElement('a')
    link.download = `qr-${item.text.slice(0, 20) || 'code'}.png`
    link.href = item.dataUrl
    link.click()
  }

  const downloadAll = async () => {
    const validItems = qrItems.filter(item => item.dataUrl && item.text.trim())
    
    if (validItems.length === 0) {
      alert('ダウンロードするQRコードがありません')
      return
    }

    if (validItems.length === 1) {
      downloadSingle(validItems[0])
      return
    }

    const zip = new JSZip()
    
    validItems.forEach((item, index) => {
      const base64Data = item.dataUrl.split(',')[1]
      const fileName = `qr-${item.text.slice(0, 20) || `code-${index + 1}`}.png`
      zip.file(fileName, base64Data, { base64: true })
    })
    
    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, 'qr-codes.zip')
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <QrCode className="w-8 h-8 text-indigo-600" />
            個性的QRコード生成システム
          </h2>
          <div className="flex gap-4">
            <button
              onClick={addQRItem}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              QRコード追加
            </button>
            <button
              onClick={handleCSVFileSelect}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <FileText className="w-5 h-5" />
              CSV一括読込
            </button>
            <button
              onClick={generateAllQRCodes}
              disabled={isGenerating}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50"
            >
              {isGenerating ? '生成中...' : 'すべて生成'}
            </button>
            <button
              onClick={downloadAll}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Download className="w-5 h-5" />
              一括ダウンロード
            </button>
          </div>
        </div>

        {/* グローバル設定パネル */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 mb-6 border border-indigo-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Palette className="w-5 h-5 text-indigo-600" />
            グローバル設定
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">フレームスタイル</label>
              <select
                value={globalOptions.frameStyle}
                onChange={(e) => setGlobalOptions({...globalOptions, frameStyle: e.target.value as any})}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="none">なし</option>
                <option value="rounded">角丸</option>
                <option value="square">四角</option>
                <option value="decorative">装飾的</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">QRコード色</label>
              <input
                type="color"
                value={globalOptions.qrColor}
                onChange={(e) => setGlobalOptions({...globalOptions, qrColor: e.target.value})}
                className="w-full h-10 border border-gray-300 rounded-md cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">フレーム色</label>
              <input
                type="color"
                value={globalOptions.frameColor}
                onChange={(e) => setGlobalOptions({...globalOptions, frameColor: e.target.value})}
                className="w-full h-10 border border-gray-300 rounded-md cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">背景色</label>
              <input
                type="color"
                value={globalOptions.backgroundColor}
                onChange={(e) => setGlobalOptions({...globalOptions, backgroundColor: e.target.value})}
                className="w-full h-10 border border-gray-300 rounded-md cursor-pointer"
              />
            </div>
          </div>
          <div className="mt-4">
            <button
              onClick={applyGlobalOptions}
              className="px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 transition-colors shadow-md"
            >
              すべてのQRコードに適用
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {qrItems.map((item, index) => (
            <div key={item.id} className="border-2 border-gray-200 rounded-xl p-6 bg-gradient-to-br from-white to-gray-50 shadow-lg">
              <div className="flex items-start gap-6">
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-lg font-semibold text-gray-800 mb-2">
                      QRコード {index + 1}
                    </label>
                    <textarea
                      value={item.text}
                      onChange={(e) => updateQRText(item.id, e.target.value)}
                      placeholder="QRコードにしたいテキストを入力してください（URL、テキスト、連絡先など）"
                      className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none shadow-sm"
                      rows={3}
                    />
                  </div>
                  
                  {/* 個別設定 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">フレーム</label>
                      <select
                        value={item.frameStyle}
                        onChange={(e) => updateQROptions(item.id, {frameStyle: e.target.value as any})}
                        className="w-full p-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        <option value="none">なし</option>
                        <option value="rounded">角丸</option>
                        <option value="square">四角</option>
                        <option value="decorative">装飾的</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">QR色</label>
                      <input
                        type="color"
                        value={item.qrColor}
                        onChange={(e) => updateQROptions(item.id, {qrColor: e.target.value})}
                        className="w-full h-8 border border-gray-300 rounded-md cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">フレーム色</label>
                      <input
                        type="color"
                        value={item.frameColor}
                        onChange={(e) => updateQROptions(item.id, {frameColor: e.target.value})}
                        className="w-full h-8 border border-gray-300 rounded-md cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">背景色</label>
                      <input
                        type="color"
                        value={item.backgroundColor}
                        onChange={(e) => updateQROptions(item.id, {backgroundColor: e.target.value})}
                        className="w-full h-8 border border-gray-300 rounded-md cursor-pointer"
                      />
                    </div>
                  </div>
                  
                  {/* ロゴアップロード */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">ロゴ画像（オプション）</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleLogoUpload(item.id, file)
                        }}
                        className="hidden"
                        id={`logo-${item.id}`}
                      />
                      <label
                        htmlFor={`logo-${item.id}`}
                        className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors cursor-pointer border border-gray-300"
                      >
                        <Upload className="w-4 h-4" />
                        ロゴを選択
                      </label>
                      {item.logoFile && (
                        <span className="text-sm text-gray-600">{item.logoFile.name}</span>
                      )}
                      {item.logoDataUrl && (
                        <button
                          onClick={() => updateQROptions(item.id, {logoFile: undefined, logoDataUrl: undefined})}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          削除
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-center gap-3">
                  {item.dataUrl && (
                    <div className="border-2 border-indigo-200 rounded-lg p-3 bg-white shadow-md">
                      <img 
                        src={item.dataUrl} 
                        alt={`QR Code ${index + 1}`}
                        className="w-32 h-32"
                      />
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    {item.dataUrl && (
                      <button
                        onClick={() => downloadSingle(item)}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-md transition-colors shadow-sm border border-blue-200"
                        title="ダウンロード"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    
                    {qrItems.length > 1 && (
                      <button
                        onClick={() => removeQRItem(item.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors shadow-sm border border-red-200"
                        title="削除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <canvas ref={canvasRef} style={{ display: 'none' }} />
        
        {/* CSV ファイル入力（非表示） */}
        <input
          ref={csvInputRef}
          type="file"
          accept=".csv,.txt"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) {
              handleCSVUpload(file)
              e.target.value = '' // ファイル選択をリセット
            }
          }}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  )
}

export default QRGenerator