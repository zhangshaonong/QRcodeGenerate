# QR码批量生成网站 - 技术架构文档

## 1. 架构设计

```mermaid
graph TD
  A[用户浏览器] --> B[React前端应用]
  B --> C[Supabase SDK]
  C --> D[Supabase服务]

  subgraph "前端层"
    B
  end

  subgraph "服务层 (Supabase提供)"
    D
  end
```

## 2. 技术描述

- 前端：React@18 + TypeScript@5 + Vite@5 + TailwindCSS@3
- 后端：Supabase (认证、数据库、存储)
- QR码生成：qrcode.js + canvas-api
- 文件处理：file-saver + jszip

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页，展示产品介绍和快速生成入口 |
| /generate | QR码生成页面，核心功能页面 |
| /templates | 模板库页面，浏览和选择预设模板 |
| /profile | 个人中心，用户信息和历史记录管理 |
| /login | 登录页面，用户身份验证 |
| /register | 注册页面，新用户账户创建 |

## 4. API定义

### 4.1 核心API

用户认证相关（由Supabase处理）
```
POST /auth/v1/signup
POST /auth/v1/token
```

QR码生成相关
```
POST /api/qr/generate
```

请求参数：
| 参数名称 | 参数类型 | 是否必需 | 描述 |
|----------|----------|----------|------|
| content | string[] | true | QR码内容数组，支持批量 |
| style | QRStyle | true | QR码样式配置 |
| template | string | false | 模板ID |

响应参数：
| 参数名称 | 参数类型 | 描述 |
|----------|----------|------|
| success | boolean | 生成状态 |
| qrCodes | QRResult[] | 生成的QR码数据 |

请求示例：
```json
{
  "content": ["https://example.com", "https://test.com"],
  "style": {
    "size": 256,
    "borderWidth": 10,
    "borderColor": "#2563EB",
    "backgroundColor": "#FFFFFF",
    "foregroundColor": "#000000",
    "logo": "base64_image_data"
  },
  "template": "modern-blue"
}
```

模板管理相关
```
GET /api/templates
POST /api/templates
```

用户历史记录
```
GET /api/user/history
DELETE /api/user/history/:id
```

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
  USERS ||--o{ QR_GENERATIONS : creates
  USERS ||--o{ TEMPLATES : owns
  TEMPLATES ||--o{ QR_GENERATIONS : uses

  USERS {
    uuid id PK
    string email
    string name
    string plan
    int usage_count
    timestamp created_at
  }
  
  QR_GENERATIONS {
    uuid id PK
    uuid user_id FK
    uuid template_id FK
    jsonb content
    jsonb style_config
    string download_url
    timestamp created_at
  }
  
  TEMPLATES {
    uuid id PK
    uuid user_id FK
    string name
    jsonb style_config
    boolean is_public
    timestamp created_at
  }
```

### 5.2 数据定义语言

用户表 (users)
```sql
-- 创建用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- QR码生成记录表
CREATE TABLE qr_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    template_id UUID REFERENCES templates(id),
    content JSONB NOT NULL,
    style_config JSONB NOT NULL,
    download_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 模板表
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    name VARCHAR(100) NOT NULL,
    style_config JSONB NOT NULL,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_qr_generations_user_id ON qr_generations(user_id);
CREATE INDEX idx_qr_generations_created_at ON qr_generations(created_at DESC);
CREATE INDEX idx_templates_user_id ON templates(user_id);
CREATE INDEX idx_templates_public ON templates(is_public) WHERE is_public = true;

-- 设置权限
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT SELECT ON templates TO anon;
GRANT ALL PRIVILEGES ON templates TO authenticated;
GRANT SELECT ON qr_generations TO anon;
GRANT ALL PRIVILEGES ON qr_generations TO authenticated;

-- 初始化数据
INSERT INTO templates (name, style_config, is_public) VALUES
('经典黑白', '{"size": 256, "borderWidth": 8, "borderColor": "#000000", "backgroundColor": "#FFFFFF", "foregroundColor": "#000000"}', true),
('现代蓝色', '{"size": 256, "borderWidth": 10, "borderColor": "#2563EB", "backgroundColor": "#FFFFFF", "foregroundColor": "#1E40AF"}', true),
('优雅金色', '{"size": 256, "borderWidth": 12, "borderColor": "#F59E0B", "backgroundColor": "#FFFBEB", "foregroundColor": "#92400E"}', true);
```