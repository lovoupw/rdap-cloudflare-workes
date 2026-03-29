# Cloudflare Workers RDAP查询工具

一个部署在Cloudflare Workers上的单文件RDAP查询工具，支持域名、IP地址和ASN查询，提供中文结构化显示。

## 功能特点

- 支持多种查询类型：域名、IP地址、ASN
- 支持绝大部分域名后缀（通过RDAP.org自动路由）
- 中文结构化显示查询结果
- 响应式设计，支持移动端和桌面端
- 使用RDAP协议进行查询，速度快且可靠
- 显示原始RDAP JSON数据
- 无需后端服务器，完全基于Cloudflare Workers
- 免费部署，无需额外成本

## 支持的查询类型

### 域名查询 (domain)
- 支持所有通过RDAP.org路由的域名后缀
- 自动查询权威RDAP服务器
- 显示域名状态、注册商、注册日期、到期日期、更新日期、所有者信息、名称服务器

### IP地址查询 (ip)
- 查询IP地址的注册信息
- 显示IP状态、所属组织、国家信息

### ASN查询 (autnum)
- 查询自治系统号（ASN）的信息
- 显示ASN名称、组织信息

## 支持的域名后缀

工具使用RDAP.org作为引导服务器，自动路由到各个域名后缀的权威RDAP服务器，支持包括但不限于：

### 通用顶级域名 (gTLDs)
- .com, .net, .org, .info, .biz, .name, .pro, .edu, .gov, .mil, .int, .arpa

### 新通用顶级域名 (nTLDs)
- .xyz, .top, .club, .online, .site, .shop, .tech, .live, .wiki, .dev
- .app, .blog, .news, .music, .game, .art, .design, .photography, .travel, .hotel, .restaurant

### 国家代码顶级域名 (ccTLDs)
- 亚洲：.cn, .hk, .tw, .jp, .kr, .in, .sg, .my, .th, .vn, .ph, .id, .pk, .bd, .lk, .np, .ae, .sa
- 欧洲：.uk, .de, .fr, .es, .it, .ru, .nl, .se, .no, .fi, .dk, .at, .ch, .be, .lu, .ie, .pt, .gr, .tr, .pl
- 美洲：.us, .ca, .br, .mx, .ua
- 大洋洲：.au, .nz
- 非洲：.za, .ng, .ke, .gh, .tz, .eg

### 特殊域名后缀
- .io, .ly, .me, .tv, .cm, .cc, .gg, .je, .im, .as, .ms, .mu, .sh, .tc, .vg, .pw

## 部署方法

### 方法一：使用Cloudflare Dashboard

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 进入 "Workers & Pages"
3. 点击 "Create Application"
4. 选择 "Create Worker"
5. 给Worker命名，例如 "rdap-tool"
6. 点击 "Deploy"
7. 部署完成后，点击 "Edit code"
8. 将 `worker.js` 文件的内容复制粘贴到编辑器中
9. 点击 "Save and Deploy"

### 方法二：使用Wrangler CLI

1. 安装Wrangler CLI：
```bash
npm install -g wrangler
```

2. 登录Cloudflare：
```bash
wrangler login
```

3. 创建Worker项目：
```bash
wrangler init rdap-tool
```

4. 将 `worker.js` 文件内容复制到 `src/index.js`
5. 修改 `wrangler.toml` 文件：
```toml
name = "rdap-tool"
main = "src/index.js"
compatibility_date = "2024-01-01"
```

6. 部署：
```bash
wrangler deploy
```

## 使用方法

### 基本使用

1. 访问部署后的Worker URL（例如：https://rdap-tool.your-subdomain.workers.dev）
2. 在输入框中输入要查询的内容（域名、IP地址或ASN）
3. 选择查询类型（域名、IP地址或ASN）
4. 点击"查询"按钮或按回车键
5. 等待查询结果

### API调用

你也可以通过API直接调用RDAP查询功能：

#### 域名查询
```javascript
const response = await fetch('https://your-worker.workers.dev/api/rdap', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    domain: 'example.com',
    type: 'domain'
  })
})

const result = await response.json()
console.log(result)
```

#### IP地址查询
```javascript
const response = await fetch('https://your-worker.workers.dev/api/rdap', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    domain: '8.8.8.8',
    type: 'ip'
  })
})

const result = await response.json()
console.log(result)
```

#### ASN查询
```javascript
const response = await fetch('https://your-worker.workers.dev/api/rdap', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    domain: '15169',
    type: 'autnum'
  })
})

const result = await response.json()
console.log(result)
```

### API响应格式

#### 域名查询响应
```json
{
  "domain": "example.com",
  "status": "clientDeleteProhibited",
  "registrar": "RESERVED-Internet Assigned Numbers Authority",
  "creationDate": "1995-08-14 04:00:00",
  "expirationDate": "2026-08-13 04:00:00",
  "updatedDate": "2026-01-16 18:26:50",
  "ownerOrg": "",
  "ownerName": "EXAMPLE.COM",
  "nameservers": [
    "ELLIOTT.NS.CLOUDFLARE.COM",
    "HERA.NS.CLOUDFLARE.COM"
  ],
  "raw": {
    // 原始RDAP JSON数据
  }
}
```

#### IP地址查询响应
```json
{
  "ip": "8.8.8.8",
  "status": "active",
  "organization": "Cloudflare, Inc.",
  "country": "US",
  "raw": {
    // 原始RDAP JSON数据
  }
}
```

#### ASN查询响应
```json
{
  "autnum": "15169",
  "name": "GOOGLE-CLOUD",
  "organization": "Google LLC",
  "raw": {
    // 原始RDAP JSON数据
  }
}
```

## 查询结果说明

### 域名信息
- **域名**：查询的域名
- **状态**：域名的当前状态
- **注册商**：域名注册的注册商
- **注册日期**：域名首次注册的日期
- **到期日期**：域名到期的日期
- **更新日期**：域名最后更新的日期
- **所有者**：域名所有者的联系人信息
- **名称服务器**：该域名使用的所有名称服务器

### IP地址信息
- **IP地址**：查询的IP地址
- **状态**：IP地址的状态
- **所属组织**：IP地址所属的组织
- **国家**：IP地址所在的国家

### ASN信息
- **ASN**：自治系统号
- **名称**：ASN的名称
- **组织**：ASN所属的组织

## 技术实现

### RDAP协议

工具使用RDAP（Registration Data Access Protocol）协议进行查询，这是WHOIS协议的现代替代方案，具有以下优势：

- 支持JSON格式输出
- 更好的结构化数据
- 更快的查询速度
- 更好的国际化支持
- 支持多种查询类型（域名、IP、ASN）

### 查询流程

1. 根据查询类型构建RDAP URL
2. 向RDAP.org引导服务器发送查询请求
3. 自动跟随重定向到权威RDAP服务器
4. 解析返回的JSON数据
5. 结构化显示查询结果

### 数据解析

工具支持RDAP JSON格式的解析：
- 提取域名状态信息
- 解析注册商和所有者信息（从entities和vcardArray）
- 提取事件日期（注册、到期、更新）
- 提取名称服务器信息
- 支持IP地址和ASN查询

### 缓存机制

- RDAP查询结果缓存5分钟
- 减少重复查询，提高响应速度
- 符合Cloudflare Workers缓存策略

## 自定义配置

### 修改样式

可以通过修改 `getHTML()` 函数中的CSS样式来自定义界面外观。

### 添加新的查询类型

如果需要添加新的查询类型，可以在 `getRDAPUrl()` 和 `parseRDAPResult()` 函数中添加相应的处理逻辑。

## 注意事项

1. **查询限制**：Cloudflare Workers有免费使用限制，但足够个人和小规模使用
2. **数据准确性**：查询结果来自各个域名注册商，准确性取决于注册商的数据更新
3. **隐私保护**：部分域名可能启用了隐私保护，所有者信息可能被隐藏
4. **查询频率**：建议不要过于频繁地查询，避免被注册商限制
5. **RDAP限制**：某些RDAP服务器可能有查询频率限制（429状态码）

## 故障排除

### 查询失败

如果遇到查询失败，可能的原因：

1. 查询对象不存在
2. 网络连接问题
3. RDAP服务器暂时不可用
4. 查询类型不正确
5. 查询频率过高（429错误）

### 结果不完整

某些域名可能因为隐私保护或注册商政策导致信息不完整，这是正常现象。可以查看原始RDAP数据获取更多信息。

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request来改进这个工具。

## 联系方式

如有问题或建议，请通过以下方式联系：

- 提交Issue
- 发送邮件

---

**注意**：本工具仅供学习和研究使用，请遵守相关法律法规和域名注册商的使用条款。

## 网站设计

网站设计：[枫铃网](https://www.lovou.pw)
