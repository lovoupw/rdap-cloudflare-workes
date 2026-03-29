// Cloudflare Worker RDAP Client
// 符合Cloudflare Workers免费计划技术规范
// 实现类似client.rdap.org的功能

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)
  
  if (request.method === 'GET' && url.pathname === '/') {
    return new Response(getHTML(), {
      headers: { 'content-type': 'text/html;charset=UTF-8' }
    })
  }
  
  if (request.method === 'POST' && url.pathname === '/api/rdap') {
    try {
      const data = await request.json()
      const result = await queryRDAP(data.domain, data.type || 'domain')
      return new Response(JSON.stringify(result), {
        headers: { 'content-type': 'application/json;charset=UTF-8' }
      })
    } catch (error) {
      return new Response(JSON.stringify({ error: '请求处理失败: ' + error.message }), {
        status: 400,
        headers: { 'content-type': 'application/json;charset=UTF-8' }
      })
    }
  }
  
  return new Response('Not Found', { status: 404 })
}

function getHTML() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>RDAP查询工具</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', 'Microsoft YaHei', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 20px;
    }
    
    .container {
      max-width: 900px;
      margin: 0 auto;
      background: white;
      border-radius: 15px;
      padding: 30px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }
    
    h1 {
      text-align: center;
      color: #667eea;
      margin-bottom: 30px;
      font-size: 2.5rem;
    }
    
    .search-box {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
      flex-wrap: wrap;
    }
    
    input[type="text"] {
      flex: 1;
      min-width: 300px;
      padding: 15px 20px;
      border: 2px solid #e0e0e0;
      border-radius: 10px;
      font-size: 16px;
      outline: none;
      transition: all 0.3s ease;
    }
    
    input[type="text"]:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    select {
      padding: 15px 20px;
      border: 2px solid #e0e0e0;
      border-radius: 10px;
      font-size: 16px;
      outline: none;
      background: white;
      transition: all 0.3s ease;
    }
    
    select:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    button {
      padding: 15px 30px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.3s ease;
      white-space: nowrap;
    }
    
    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
    }
    
    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }
    
    .loading {
      text-align: center;
      padding: 40px;
      color: #667eea;
      font-size: 18px;
    }
    
    .result {
      display: none;
      animation: fadeIn 0.5s ease;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .result-section {
      margin-bottom: 25px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 10px;
      border-left: 4px solid #667eea;
    }
    
    .result-section h3 {
      color: #667eea;
      margin-bottom: 15px;
      font-size: 1.3rem;
    }
    
    .result-item {
      display: flex;
      padding: 8px 0;
      border-bottom: 1px solid #e0e0e0;
    }
    
    .result-item:last-child {
      border-bottom: none;
    }
    
    .result-label {
      font-weight: bold;
      color: #555;
      min-width: 120px;
    }
    
    .result-value {
      color: #333;
      flex: 1;
    }
    
    .error {
      background: #fee;
      border-left-color: #f44;
      color: #c33;
    }
    
    .error h3 {
      color: #c33;
    }
    
    .nameservers {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    
    .nameserver-tag {
      background: #667eea;
      color: white;
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 14px;
    }
    
    .json-viewer {
      background: #f0f0f0;
      padding: 15px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 14px;
      white-space: pre-wrap;
      word-wrap: break-word;
      max-height: 400px;
      overflow-y: auto;
    }
    
    .footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      color: #666;
      font-size: 14px;
    }
    
    .footer a {
      color: #667eea;
      text-decoration: none;
      font-weight: bold;
    }
    
    .footer a:hover {
      text-decoration: underline;
    }
    
    @media (max-width: 768px) {
      .container {
        padding: 20px;
      }
      
      h1 {
        font-size: 2rem;
      }
      
      .search-box {
        flex-direction: column;
      }
      
      input[type="text"], select, button {
        width: 100%;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>RDAP查询工具</h1>
    
    <div class="search-box">
      <input type="text" id="domainInput" placeholder="请输入域名、IP或ASN，例如：example.com" />
      <select id="queryType">
        <option value="domain">域名</option>
        <option value="ip">IP地址</option>
        <option value="autnum">ASN</option>
      </select>
      <button onclick="queryRDAP()" id="queryBtn">查询</button>
    </div>
    
    <div id="loading" class="loading" style="display: none;">
      正在查询中，请稍候...
    </div>
    
    <div id="result" class="result"></div>
    
    <div class="footer">
      <p>&copy; 2026  RDAP查询工具 | 网站设计：<a href="https://www.lovou.pw" target="_blank">枫铃网</a></p>
    </div>
  </div>
  
  <script>
    async function queryRDAP() {
      const domain = document.getElementById('domainInput').value.trim()
      const type = document.getElementById('queryType').value
      
      if (!domain) {
        alert('请输入查询内容')
        return
      }
      
      const loading = document.getElementById('loading')
      const result = document.getElementById('result')
      const queryBtn = document.getElementById('queryBtn')
      
      loading.style.display = 'block'
      result.style.display = 'none'
      queryBtn.disabled = true
      
      try {
        const response = await fetch('/api/rdap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain, type })
        })
        
        const data = await response.json()
        displayResult(data)
      } catch (error) {
        displayError('查询失败：' + error.message)
      } finally {
        loading.style.display = 'none'
        queryBtn.disabled = false
      }
    }
    
    function displayResult(data) {
      const result = document.getElementById('result')
      
      if (data.error) {
        displayError(data.error)
        return
      }
      
      let html = '<div class="result-section">'
      html += '<h3>查询结果</h3>'
      
      if (data.domain) {
        html += '<div class="result-item"><span class="result-label">域名：</span><span class="result-value">' + escapeHtml(data.domain) + '</span></div>'
        html += '<div class="result-item"><span class="result-label">状态：</span><span class="result-value">' + escapeHtml(data.status || '未找到') + '</span></div>'
        html += '<div class="result-item"><span class="result-label">注册商：</span><span class="result-value">' + escapeHtml(data.registrar || '未找到') + '</span></div>'
        html += '<div class="result-item"><span class="result-label">注册日期：</span><span class="result-value">' + escapeHtml(data.creationDate || '未找到') + '</span></div>'
        html += '<div class="result-item"><span class="result-label">到期日期：</span><span class="result-value">' + escapeHtml(data.expirationDate || '未找到') + '</span></div>'
        html += '<div class="result-item"><span class="result-label">更新日期：</span><span class="result-value">' + escapeHtml(data.updatedDate || '未找到') + '</span></div>'
        html += '<div class="result-item"><span class="result-label">所有者：</span><span class="result-value">' + escapeHtml(data.ownerName || data.ownerOrg || '未找到') + '</span></div>'
        
        if (data.nameservers && data.nameservers.length > 0) {
          html += '<div class="result-item"><span class="result-label">名称服务器：</span><span class="result-value"><div class="nameservers">'
          data.nameservers.forEach(ns => {
            html += '<span class="nameserver-tag">' + escapeHtml(ns) + '</span>'
          })
          html += '</div></span></div>'
        }
      } else if (data.ip) {
        html += '<div class="result-item"><span class="result-label">IP地址：</span><span class="result-value">' + escapeHtml(data.ip) + '</span></div>'
        html += '<div class="result-item"><span class="result-label">状态：</span><span class="result-value">' + escapeHtml(data.status || '未找到') + '</span></div>'
        html += '<div class="result-item"><span class="result-label">所属组织：</span><span class="result-value">' + escapeHtml(data.organization || '未找到') + '</span></div>'
        html += '<div class="result-item"><span class="result-label">国家：</span><span class="result-value">' + escapeHtml(data.country || '未找到') + '</span></div>'
      } else if (data.autnum) {
        html += '<div class="result-item"><span class="result-label">ASN：</span><span class="result-value">' + escapeHtml(data.autnum) + '</span></div>'
        html += '<div class="result-item"><span class="result-label">名称：</span><span class="result-value">' + escapeHtml(data.name || '未找到') + '</span></div>'
        html += '<div class="result-item"><span class="result-label">组织：</span><span class="result-value">' + escapeHtml(data.organization || '未找到') + '</span></div>'
      }
      
      html += '</div>'
      
      if (data.raw) {
        html += '<div class="result-section">'
        html += '<h3>原始RDAP数据</h3>'
        html += '<div class="json-viewer">' + escapeHtml(JSON.stringify(data.raw, null, 2)) + '</div>'
        html += '</div>'
      }
      
      result.innerHTML = html
      result.style.display = 'block'
    }
    
    function displayError(message) {
      const result = document.getElementById('result')
      result.innerHTML = '<div class="result-section error"><h3>错误</h3><div class="result-value">' + escapeHtml(message) + '</div></div>'
      result.style.display = 'block'
    }
    
    function escapeHtml(text) {
      if (!text) return ''
      const div = document.createElement('div')
      div.textContent = text
      return div.innerHTML
    }
    
    document.getElementById('domainInput').addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        queryRDAP()
      }
    })
  </script>
</body>
</html>`
}

async function queryRDAP(query, type = 'domain') {
  try {
    const rdapUrl = getRDAPUrl(query, type)
    const data = await fetchRDAPData(rdapUrl)
    const parsed = parseRDAPResult(query, type, data)
    return parsed
  } catch (error) {
    return { error: '查询失败：' + error.message }
  }
}

function getRDAPUrl(query, type) {
  switch (type) {
    case 'domain':
      return 'https://rdap.org/domain/' + query
    case 'ip':
      return 'https://rdap.org/ip/' + query
    case 'autnum':
      return 'https://rdap.org/autnum/' + query
    default:
      return 'https://rdap.org/domain/' + query
  }
}

async function fetchRDAPData(url) {
  const response = await fetch(url, {
    headers: {
      'Accept': 'application/rdap+json',
      'User-Agent': 'Cloudflare-Worker-RDAP/1.0'
    },
    redirect: 'follow',
    cf: {
      cacheTtl: 300
    }
  })
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('查询对象不存在或未找到')
    }
    if (response.status === 429) {
      throw new Error('查询频率过高，请稍后重试')
    }
    throw new Error('RDAP查询失败: ' + response.status)
  }
  
  return await response.json()
}

function parseRDAPResult(query, type, data) {
  const result = {
    raw: data
  }
  
  switch (type) {
    case 'domain':
      result.domain = query
      result.status = data.status ? data.status.join(', ') : ''
      result.registrar = extractRegistrar(data)
      result.creationDate = extractEventDate(data, 'registration')
      result.expirationDate = extractEventDate(data, 'expiration')
      result.updatedDate = extractEventDate(data, 'last changed')
      result.ownerName = extractEntityName(data, 'registrant')
      result.ownerOrg = extractEntityOrg(data, 'registrant')
      result.nameservers = extractNameservers(data)
      break
      
    case 'ip':
      result.ip = query
      result.status = data.status ? data.status.join(', ') : ''
      result.organization = extractEntityOrg(data, 'registrant')
      result.country = data.country || ''
      break
      
    case 'autnum':
      result.autnum = query
      result.name = data.name || ''
      result.organization = extractEntityOrg(data, 'registrant')
      break
  }
  
  return result
}

function extractRegistrar(data) {
  if (data.entities) {
    for (const entity of data.entities) {
      if (entity.roles && entity.roles.includes('registrar')) {
        return extractVcardValue(entity.vcardArray, 'fn') || ''
      }
    }
  }
  return ''
}

function extractEventDate(data, action) {
  if (data.events) {
    for (const event of data.events) {
      if (event.eventAction === action) {
        return formatDate(event.eventDate) || ''
      }
    }
  }
  return ''
}

function extractEntityName(data, role) {
  if (data.entities) {
    for (const entity of data.entities) {
      if (entity.roles && entity.roles.includes(role)) {
        return extractVcardValue(entity.vcardArray, 'fn') || ''
      }
    }
  }
  return ''
}

function extractEntityOrg(data, role) {
  if (data.entities) {
    for (const entity of data.entities) {
      if (entity.roles && entity.roles.includes(role)) {
        return extractVcardValue(entity.vcardArray, 'org') || ''
      }
    }
  }
  return ''
}

function extractNameservers(data) {
  const nameservers = []
  if (data.nameservers) {
    for (const ns of data.nameservers) {
      if (ns.ldhName) {
        nameservers.push(ns.ldhName)
      }
    }
  }
  return nameservers
}

function extractVcardValue(vcardArray, field) {
  if (!vcardArray || !vcardArray[1]) return ''
  
  for (const item of vcardArray[1]) {
    if (item[0] === field && item[3]) {
      return item[3]
    }
  }
  
  return ''
}

function formatDate(dateString) {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    return date.toISOString().replace('T', ' ').split('.')[0]
  } catch (e) {
    return dateString
  }
}