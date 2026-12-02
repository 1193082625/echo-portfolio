# Echo Site 切换清单：旧服务 → Next.js

本文只做一件事：把线上 `echo-site` 从旧的零依赖 Node 服务切换为 Next.js。域名、端口、后台口令、留言数据全部不变。

- **预计停机窗口**：30 秒内（一次进程重启的时间）
- **建议执行时间**：访问低谷时段
- **不包含任何真实口令或密钥**——后台口令只在服务器上读取

## 0. 为什么可以放心切

| 项目 | 切换前 | 切换后 | 变化 |
| --- | --- | --- | --- |
| 端口 | `127.0.0.1:8787` | `127.0.0.1:8787` | 无 |
| Nginx 配置 | 反代 8787 | 反代 8787 | **一行都不用改** |
| 留言数据 | `server/data/messages.json` | 同一文件 | 无 |
| 后台口令 | `server/data/admin-token.txt` | 同一文件（逻辑一致：`ADMIN_TOKEN` 优先） | 无 |
| API 路径与格式 | `/api/messages` 等 | 完全相同 | 无 |
| 后台地址 | `/admin.html` | `/admin` | **唯一变化** |

最关键的回滚保障：旧的 `index.html`、`admin.html`、`articles/`、`assets/`、`server/server.js` **都还在项目里，没有删除**。所以回滚不需要恢复任何文件，只需换一条启动命令。

## 1. 切换前快照（必须做）

在服务器上记录当前状态，并备份数据。命令里的 `STAMP` 在同一次执行中保持一致。

```bash
STAMP=$(date +%Y%m%d-%H%M)
cd /srv/www/echo-site

echo "=== 当前进程 ==="
pm2 status echo-site
echo "=== 当前监听 ==="
sudo ss -lntp | grep 8787
echo "=== 数据文件 ==="
ls -l server/data/
wc -l server/data/messages.json
(md5sum server/data/messages.json || md5 -q server/data/messages.json)
echo "=== Node 版本 ==="
node -v

echo "=== 备份数据 ==="
mkdir -p /root/echo-site-backup/$STAMP
cp -a server/data /root/echo-site-backup/$STAMP/
ls -l /root/echo-site-backup/$STAMP/data/
echo "备份目录：/root/echo-site-backup/$STAMP"
```

- [ ] 已记录当前进程状态与数据校验值
- [ ] 数据已备份到 `/root/echo-site-backup/<STAMP>/data/`
- [ ] Node 版本 ≥ 20.9（Next.js 16 要求；基线为 v22.10.0）
- [ ] 确认 pm2 进程名确实是 `echo-site`

> 记下上面的 md5 值。切换完成后再算一次，两者必须一致——这是"留言数据没被破坏"的硬证据。

## 2. 上传新代码

在本机执行。**排除数据目录、依赖和构建产物**，由服务器重新安装和构建。

```bash
cd /Users/wangyue/Desktop/work/echo-site
rsync -avz --exclude '.DS_Store' --exclude 'server/data/' \
  --exclude 'node_modules/' --exclude '.next/' --exclude '.git/' \
  ./ root@echo.echocanoe.com:/srv/www/echo-site/
```

- [ ] 上传完成，且没有覆盖 `server/data/`

在服务器确认新旧文件共存（这是回滚可行性的前提）：

```bash
cd /srv/www/echo-site
ls -ld index.html admin.html articles assets server/server.js
ls -l package.json next.config.mjs app components lib content public
```

- [ ] 旧文件仍在（`index.html`、`admin.html`、`server/server.js`）
- [ ] 新文件已到位（`app/`、`lib/`、`content/`、`public/`、`package.json`）

## 3. 安装依赖并构建

在服务器执行：

```bash
cd /srv/www/echo-site
npm ci
npm run build
```

- [ ] `npm ci` 成功
- [ ] `npm run build` 成功，输出中能看到首页与 3 篇文章页被静态生成

> 若构建因内存不足失败（小内存 ECS 常见），可用 `NODE_OPTIONS=--max-old-space-size=2048 npm run build` 重试。构建产物在 `.next/`，失败不会动到旧服务的运行。

**此刻旧服务仍在 8787 上正常运行**——构建是独立进程，不影响线上。这是本清单把构建和切换分开的原因：把风险最大的动作压缩到最后一秒。

## 4. 切换进程（核心步骤）

先停旧、再启新，顺序不能反，否则会因端口占用启动失败。

```bash
cd /srv/www/echo-site
pm2 delete echo-site
sleep 2
sudo ss -lntp | grep 8787 || echo "端口已空闲，可以启动"

pm2 start npm --name echo-site --time -- run start
pm2 status echo-site
```

> `package.json` 的 `start` 脚本已绑定 `-p 8787`，所以新服务监听的端口与原服务完全相同，Nginx 反代无需改动。

- [ ] 旧进程已删除，8787 端口空闲
- [ ] 新进程状态为 `online`
- [ ] 期间公网会有几秒 502，属正常

## 5. 分层验证

从内到外逐层确认，任一层失败就走第 6 节回滚。

### 5.1 本机直连（绕过 Nginx）

```bash
echo "=== 首页（应包含 /_next/ 资源路径）==="
curl -s http://127.0.0.1:8787/ | grep -o '/_next/[^"]*' | head -3
echo "=== 文章页 ==="
curl -s -o /dev/null -w "status=%{http_code}\n" http://127.0.0.1:8787/articles/writing-notes
echo "=== 后台新地址 ==="
curl -s -o /dev/null -w "status=%{http_code}\n" http://127.0.0.1:8787/admin
echo "=== 公开留言 API ==="
curl -s http://127.0.0.1:8787/api/messages/public | head -c 300
```

- [ ] 首页 HTML 含 `/_next/` 路径（**这是"新服务确实在跑"的决定性证据**）
- [ ] 文章页返回 200
- [ ] `/admin` 返回 200
- [ ] 留言 API 返回合法 JSON

### 5.2 数据完整性

```bash
echo "=== 切换后的数据校验值 ==="
(md5sum /srv/www/echo-site/server/data/messages.json || md5 -q /srv/www/echo-site/server/data/messages.json)
echo "=== 后台读取（用服务器上的口令）==="
TOKEN=$(cat /srv/www/echo-site/server/data/admin-token.txt)
curl -s http://127.0.0.1:8787/api/admin/messages -H "Authorization: Bearer $TOKEN" | \
  python3 -c "import json,sys; d=json.load(sys.stdin); print('留言条数:', len(d['list']))"
```

- [ ] md5 与切换前**完全一致** → 数据零损坏
- [ ] 后台能读到历史留言 → 口令与数据链路正常

### 5.3 经 Nginx 与公网

```bash
echo "=== 强制域名解析走本机 Nginx ==="
curl -sSI --resolve echo.echocanoe.com:80:127.0.0.1 http://echo.echocanoe.com/ | head -5
echo "=== 公网 HTTPS ==="
curl -sSI https://echo.echocanoe.com/ | head -5
curl -sS https://echo.echocanoe.com/api/messages/public | head -c 200
```

- [ ] 经 Nginx 返回 200（或 30x 跳 HTTPS）
- [ ] 公网 HTTPS 首页返回 200
- [ ] 公网留言 API 正常

### 5.4 浏览器最终验收

1. 打开 `https://echo.echocanoe.com`，确认首页视觉与交互正常（视差、跑马灯、留言墙）
2. 打开 `https://echo.echocanoe.com/admin`，用服务器上的口令登录，确认历史留言都在
3. 打开 `https://echo.echocanoe.com/articles/writing-notes`，确认正文与前后篇导航正常
4. 提交一条测试留言 → 后台审核上墙 → 刷新首页可见 → 再取下并删除

- [ ] 四项全部通过

## 6. 回滚预案

### 触发条件（任一即回滚）

- 首页 500 或白屏
- 留言 API 持续报错
- 后台无法登录或数据条数不对
- 首页视觉/交互明显异常（如动画全丢）
- 10 分钟内无法定位问题

### 回滚步骤

```bash
cd /srv/www/echo-site
pm2 delete echo-site
sleep 2
sudo ss -lntp | grep 8787 || echo "端口已空闲"

pm2 start server/server.js --name echo-site --time
pm2 status echo-site
curl -i http://127.0.0.1:8787/api/messages/public
```

然后重复 5.1 和 5.3 的验证。**因为旧文件从未删除，回滚后立即恢复原状**——不需要重新上传、不需要恢复备份数据。

- [ ] 回滚后旧站正常

### 回滚后的处理

不要把失败当作终点。保留现场信息供排查：

```bash
pm2 logs echo-site --lines 100 --nostream > /root/echo-site-cutover-failed.log
```

然后对比：是构建问题、Node 版本问题、还是代码本身的问题？修好后重新走第 3~5 节即可，第 1~2 节不必重做。

## 7. 切换成功后

```bash
pm2 save
systemctl is-enabled pm2-root
```

- [ ] PM2 已保存进程列表，服务器重启后会自动拉起

接下来才轮到那些不紧急的事：旧文件清理、CSS Modules 拆分、文章编辑器。它们都可以在线上稳定运行后再做，不必挤在同一次变更里。

## 附：一句话总结切换顺序

**备份数据 → 上传 → 构建 → 停旧 → 启新 → 分层验证 → 保存 PM2**。任一步出问题，倒数第三步原地可逆。
