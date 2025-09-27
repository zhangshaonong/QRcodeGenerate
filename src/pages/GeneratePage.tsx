import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Upload, Download, Plus, Trash2, Eye, Settings, Palette, Image as ImageIcon, QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface QRItem {
  id: string;
  text: string;
  qrDataUrl: string;
}

interface QRStyle {
  foregroundColor: string;
  backgroundColor: string;
  borderStyle: 'none' | 'rounded' | 'square' | 'decorative';
  borderColor: string;
  borderWidth: number;
  logo?: string;
  size: number;
}

const GeneratePage: React.FC = () => {
  const location = useLocation();
  const [qrItems, setQrItems] = useState<QRItem[]>([{ id: '1', text: '', qrDataUrl: '' }]);
  const [batchMode, setBatchMode] = useState(false);
  const [batchText, setBatchText] = useState('');
  const [qrStyle, setQrStyle] = useState<QRStyle>({
    foregroundColor: '#000000',
    backgroundColor: '#FFFFFF',
    borderStyle: 'rounded',
    borderColor: '#2563EB',
    borderWidth: 8,
    size: 256
  });
  const [showStylePanel, setShowStylePanel] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Apply template settings if coming from templates page
  useEffect(() => {
    if (location.state?.template) {
      const template = location.state.template;
      setQrStyle({
        foregroundColor: template.style.foregroundColor,
        backgroundColor: template.style.backgroundColor,
        borderStyle: template.style.borderStyle,
        borderColor: template.style.borderColor,
        borderWidth: template.style.borderWidth,
        size: 256
      });
    }
  }, [location.state]);

  const addQRItem = () => {
    const newId = Date.now().toString();
    setQrItems([...qrItems, { id: newId, text: '', qrDataUrl: '' }]);
  };

  const removeQRItem = (id: string) => {
    if (qrItems.length > 1) {
      setQrItems(qrItems.filter(item => item.id !== id));
    }
  };

  const updateQRText = (id: string, text: string) => {
    setQrItems(qrItems.map(item => 
      item.id === id ? { ...item, text } : item
    ));
  };

  const generateQRCode = async (text: string): Promise<string> => {
    if (!text.trim()) return '';
    
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      // Generate base QR code
      const qrDataUrl = await QRCode.toDataURL(text, {
        width: qrStyle.size,
        margin: 2,
        color: {
          dark: qrStyle.foregroundColor,
          light: qrStyle.backgroundColor
        }
      });
      
      // Create image from QR code
      const qrImg = new Image();
      await new Promise((resolve) => {
        qrImg.onload = resolve;
        qrImg.src = qrDataUrl;
      });
      
      // Calculate canvas size with border
      const borderSize = qrStyle.borderWidth;
      const canvasSize = qrStyle.size + (borderSize * 2);
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      
      // Draw border
      if (qrStyle.borderStyle !== 'none') {
        ctx.fillStyle = qrStyle.borderColor;
        
        if (qrStyle.borderStyle === 'rounded') {
          // Rounded border
          const radius = 20;
          ctx.beginPath();
          ctx.roundRect(0, 0, canvasSize, canvasSize, radius);
          ctx.fill();
        } else if (qrStyle.borderStyle === 'decorative') {
          // Decorative border with gradient
          const gradient = ctx.createLinearGradient(0, 0, canvasSize, canvasSize);
          gradient.addColorStop(0, qrStyle.borderColor);
          gradient.addColorStop(1, qrStyle.borderColor + '80');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, canvasSize, canvasSize);
          
          // Add decorative corners
          ctx.fillStyle = '#FFD700';
          const cornerSize = 15;
          ctx.fillRect(0, 0, cornerSize, cornerSize);
          ctx.fillRect(canvasSize - cornerSize, 0, cornerSize, cornerSize);
          ctx.fillRect(0, canvasSize - cornerSize, cornerSize, cornerSize);
          ctx.fillRect(canvasSize - cornerSize, canvasSize - cornerSize, cornerSize, cornerSize);
        } else {
          // Square border
          ctx.fillRect(0, 0, canvasSize, canvasSize);
        }
      }
      
      // Draw QR code
      ctx.drawImage(qrImg, borderSize, borderSize, qrStyle.size, qrStyle.size);
      
      // Add logo if present
      if (qrStyle.logo) {
        const logoImg = new Image();
        await new Promise((resolve, reject) => {
          logoImg.onload = resolve;
          logoImg.onerror = reject;
          logoImg.src = qrStyle.logo!;
        });
        
        const logoSize = qrStyle.size * 0.2;
        const logoX = borderSize + (qrStyle.size - logoSize) / 2;
        const logoY = borderSize + (qrStyle.size - logoSize) / 2;
        
        // Draw white background for logo
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
        
        ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
      }
      
      return canvas.toDataURL();
    } catch (error) {
      console.error('QR code generation failed:', error);
      return '';
    }
  };

  const generateSingleQR = async (id: string) => {
    const item = qrItems.find(item => item.id === id);
    if (!item || !item.text.trim()) return;
    
    const qrDataUrl = await generateQRCode(item.text);
    setQrItems(qrItems.map(qrItem => 
      qrItem.id === id ? { ...qrItem, qrDataUrl } : qrItem
    ));
  };

  const generateAllQR = async () => {
    const updatedItems = await Promise.all(
      qrItems.map(async (item) => {
        if (item.text.trim()) {
          const qrDataUrl = await generateQRCode(item.text);
          return { ...item, qrDataUrl };
        }
        return item;
      })
    );
    setQrItems(updatedItems);
  };

  const processBatchText = () => {
    const lines = batchText.split('\n').filter(line => line.trim());
    const newItems = lines.map((line, index) => ({
      id: `batch-${Date.now()}-${index}`,
      text: line.trim(),
      qrDataUrl: ''
    }));
    setQrItems(newItems);
    setBatchText('');
  };

  const downloadSingle = (item: QRItem) => {
    if (!item.qrDataUrl) return;
    
    const link = document.createElement('a');
    link.download = `qr-${item.text.substring(0, 20)}.png`;
    link.href = item.qrDataUrl;
    link.click();
  };

  const downloadAll = async () => {
    const zip = new JSZip();
    const validItems = qrItems.filter(item => item.qrDataUrl);
    
    if (validItems.length === 0) {
      alert('生成されたQRコードがありません');
      return;
    }
    
    validItems.forEach((item, index) => {
      const base64Data = item.qrDataUrl.split(',')[1];
      const fileName = `qr-${index + 1}-${item.text.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_')}.png`;
      zip.file(fileName, base64Data, { base64: true });
    });
    
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'qr-codes.zip');
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setQrStyle({ ...qrStyle, logo: e.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">QRコード生成 📱</h1>
          <p className="text-lg text-gray-600">個性化ボーダーとロゴでプロフェッショナルなQRコードを作成</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Mode Toggle */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold text-gray-900">入力モード</h2>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setBatchMode(false)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      !batchMode 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    個別入力
                  </button>
                  <button
                    onClick={() => setBatchMode(true)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      batchMode 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    一括入力
                  </button>
                </div>
              </div>

              {batchMode ? (
                <div>
                  <textarea
                    value={batchText}
                    onChange={(e) => setBatchText(e.target.value)}
                    placeholder="各行に1つのURL/テキストを入力してください...\nhttps://example1.com\nhttps://example2.com\nテキスト1\nテキスト2"
                    className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                  <button
                    onClick={processBatchText}
                    className="mt-4 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    一括処理
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {qrItems.map((item, index) => (
                    <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <span className="text-sm font-medium text-gray-500 w-8">#{index + 1}</span>
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => updateQRText(item.id, e.target.value)}
                        placeholder="URL またはテキストを入力..."
                        className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={() => generateSingleQR(item.id)}
                        className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        title="生成"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => removeQRItem(item.id)}
                        className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        disabled={qrItems.length === 1}
                        title="削除"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addQRItem}
                    className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center space-x-2 text-gray-600 hover:text-blue-600"
                  >
                    <Plus className="h-5 w-5" />
                    <span>QRコードを追加</span>
                  </button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={generateAllQR}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center space-x-2"
                >
                  <Eye className="h-5 w-5" />
                  <span>すべて生成</span>
                </button>
                <button
                  onClick={downloadAll}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center space-x-2"
                >
                  <Download className="h-5 w-5" />
                  <span>ZIPダウンロード</span>
                </button>
              </div>
            </div>
          </div>

          {/* Style Panel */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">スタイル設定 🎨</h2>
                <button
                  onClick={() => setShowStylePanel(!showStylePanel)}
                  className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Settings className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Colors */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">QRコード色</label>
                  <div className="flex space-x-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">前景色</label>
                      <input
                        type="color"
                        value={qrStyle.foregroundColor}
                        onChange={(e) => setQrStyle({ ...qrStyle, foregroundColor: e.target.value })}
                        className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">背景色</label>
                      <input
                        type="color"
                        value={qrStyle.backgroundColor}
                        onChange={(e) => setQrStyle({ ...qrStyle, backgroundColor: e.target.value })}
                        className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Border Style */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ボーダースタイル</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'none', label: 'なし' },
                      { value: 'rounded', label: '角丸' },
                      { value: 'square', label: '四角' },
                      { value: 'decorative', label: '装飾' }
                    ].map((style) => (
                      <button
                        key={style.value}
                        onClick={() => setQrStyle({ ...qrStyle, borderStyle: style.value as any })}
                        className={`p-3 text-sm rounded-lg border transition-all ${
                          qrStyle.borderStyle === style.value
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                        }`}
                      >
                        {style.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Border Color & Width */}
                {qrStyle.borderStyle !== 'none' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">ボーダー色</label>
                      <input
                        type="color"
                        value={qrStyle.borderColor}
                        onChange={(e) => setQrStyle({ ...qrStyle, borderColor: e.target.value })}
                        className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">ボーダー幅: {qrStyle.borderWidth}px</label>
                      <input
                        type="range"
                        min="0"
                        max="20"
                        value={qrStyle.borderWidth}
                        onChange={(e) => setQrStyle({ ...qrStyle, borderWidth: parseInt(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                  </div>
                )}

                {/* Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">サイズ: {qrStyle.size}px</label>
                  <input
                    type="range"
                    min="128"
                    max="512"
                    step="32"
                    value={qrStyle.size}
                    onChange={(e) => setQrStyle({ ...qrStyle, size: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>

                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ロゴ</label>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => logoInputRef.current?.click()}
                    className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center space-x-2 text-gray-600 hover:text-blue-600"
                  >
                    <ImageIcon className="h-5 w-5" />
                    <span>ロゴをアップロード</span>
                  </button>
                  {qrStyle.logo && (
                    <div className="mt-2 flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <img src={qrStyle.logo} alt="Logo" className="w-8 h-8 object-contain" />
                      <button
                        onClick={() => setQrStyle({ ...qrStyle, logo: undefined })}
                        className="text-red-600 hover:text-red-700"
                      >
                        削除
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Section */}
        <div className="mt-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">プレビュー ⚡</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {qrItems.map((item, index) => (
                <div key={item.id} className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="mb-3">
                    <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                  </div>
                  {item.qrDataUrl ? (
                    <div className="space-y-3">
                      <img 
                        src={item.qrDataUrl} 
                        alt={`QR Code ${index + 1}`}
                        className="mx-auto rounded-lg shadow-md"
                        style={{ maxWidth: '150px', height: 'auto' }}
                      />
                      <p className="text-xs text-gray-600 truncate" title={item.text}>
                        {item.text}
                      </p>
                      <button
                        onClick={() => downloadSingle(item)}
                        className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                      >
                        <Download className="h-4 w-4" />
                        <span>ダウンロード</span>
                      </button>
                    </div>
                  ) : (
                    <div className="h-32 flex items-center justify-center text-gray-400">
                      <div className="text-center">
                        <QrCode className="h-8 w-8 mx-auto mb-2" />
                        <p className="text-xs">未生成</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneratePage;