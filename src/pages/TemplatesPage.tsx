import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Download, Star, Heart, Zap, Crown, Gift, Shield } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  category: 'business' | 'event' | 'personal' | 'premium';
  preview: string;
  style: {
    borderStyle: 'none' | 'rounded' | 'square' | 'decorative';
    borderColor: string;
    foregroundColor: string;
    backgroundColor: string;
    borderWidth: number;
  };
  isPremium: boolean;
  rating: number;
  downloads: number;
}

const TemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const handleUseTemplate = (template: Template) => {
    // Navigate to generate page with template data
    navigate('/generate', { state: { template } });
  };

  const handlePreviewTemplate = (template: Template) => {
    setSelectedTemplate(template);
  };

  const templates: Template[] = [
    {
      id: '1',
      name: 'ビジネスクラシック',
      category: 'business',
      preview: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzI1NjNFQiIgcng9IjEwIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTgwIiBoZWlnaHQ9IjE4MCIgZmlsbD0iI0ZGRkZGRiIgcng9IjUiLz48L3N2Zz4=',
      style: {
        borderStyle: 'rounded',
        borderColor: '#2563EB',
        foregroundColor: '#000000',
        backgroundColor: '#FFFFFF',
        borderWidth: 10
      },
      isPremium: false,
      rating: 4.8,
      downloads: 1250
    },
    {
      id: '2',
      name: 'モダングラデーション',
      category: 'business',
      preview: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2MzY2RjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4QjVDRjYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0idXJsKCNncmFkKSIgcng9IjE1Ii8+PHJlY3QgeD0iMTUiIHk9IjE1IiB3aWR0aD0iMTcwIiBoZWlnaHQ9IjE3MCIgZmlsbD0iI0ZGRkZGRiIgcng9IjgiLz48L3N2Zz4=',
      style: {
        borderStyle: 'rounded',
        borderColor: '#6366F1',
        foregroundColor: '#000000',
        backgroundColor: '#FFFFFF',
        borderWidth: 15
      },
      isPremium: true,
      rating: 4.9,
      downloads: 890
    },
    {
      id: '3',
      name: 'イベントスペシャル',
      category: 'event',
      preview: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI0VGNDQ0NCIgcng9IjIwIi8+PHJlY3QgeD0iMjAiIHk9IjIwIiB3aWR0aD0iMTYwIiBoZWlnaHQ9IjE2MCIgZmlsbD0iI0ZGRkZGRiIgcng9IjEwIi8+PC9zdmc+',
      style: {
        borderStyle: 'decorative',
        borderColor: '#EF4444',
        foregroundColor: '#FFFFFF',
        backgroundColor: '#EF4444',
        borderWidth: 20
      },
      isPremium: false,
      rating: 4.7,
      downloads: 650
    }
  ];

  const categories = [
    { id: 'all', name: 'すべて', icon: Star },
    { id: 'business', name: 'ビジネス', icon: Shield },
    { id: 'event', name: 'イベント', icon: Gift },
    { id: 'personal', name: 'パーソナル', icon: Heart },
    { id: 'premium', name: 'プレミアム', icon: Crown }
  ];

  const filteredTemplates = selectedCategory === 'all' 
    ? templates 
    : templates.filter(template => template.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">QRコードテンプレート</h1>
          <p className="text-gray-600">プロフェッショナルなデザインテンプレートを選択してQRコードをカスタマイズ</p>
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedTemplate(template)}
            >
              <div className="p-4">
                <div className="aspect-square mb-4 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  <img
                    src={template.preview}
                    alt={template.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{template.name}</h3>
                    {template.isPremium && (
                      <Crown className="w-4 h-4 text-yellow-500" />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span>{template.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Download className="w-4 h-4" />
                      <span>{template.downloads}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUseTemplate(template);
                      }}
                      className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      使用する
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreviewTemplate(template);
                      }}
                      className="p-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      <Eye className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplatesPage;