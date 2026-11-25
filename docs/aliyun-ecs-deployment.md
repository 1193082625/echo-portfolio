# Echo Site 部署到阿里云 ECS

本文记录 Echo Site 在阿里云 ECS 上的可复用部署流程。站点已由原「单文件 Node 服务」重构为 **Next.js 全栈应用**：同一个服务同时托管页面与留言 API，Nginx 负责域名、HTTPS 和反向代理。

> 本文不包含服务器密码、SSH 私钥、后台管理口令或证书私钥。不要把它们提交到仓库或发送给他人。

## 1. 本次部署基线

| 项目 | 值 |
| --- | --- |
| 站点域名 | `echo.echocanoe.com` |
| 服务器目录 | `/srv/www/echo-site` |
| Node 服务端口 | `127.0.0.1:8787`（保持不变） |
| 进程名称 | `echo-site` |
| Nginx 配置 | `/etc/nginx/conf.d/echo.echocanoe.com.conf` |
| Node.js | `v22.10.0` |
| Nginx | `1.20.1` |
| PM2 | `6.0.14` |

应用为 Next.js（App Router + TypeScript）。发布前需在服务器执行 `npm run build`，再用 PM2 启动 `npm run start`。它会：

- 托管首页、`/articles/[slug]` 文章页、`/admin` 后台；
- 提供 `/api/messages`、`/api/messages/public`、`/api/admin/messages` 等 Route Handlers；
- 将留言数据与首次生成的后台口令继续写入 `server/data/`（路径与原服务一致，线上数据零迁移）。

因此不能只上传 `index.html`；否则页面看似能打开，留言与后台审核功能会失效。

## 2. 架构与端口边界

```text
浏览器
  └─ HTTPS :443
      └─ Nginx（echo.echocanoe.com）
          └─ 127.0.0.1:8787
              └─ Next.js：页面 + Route Handlers API + JSON 数据
```

`8787` 只监听本机，不需要在阿里云安全组开放。公网只应开放网站所需的 `80` 和 `443`。

> 端口、进程名、Nginx 配置与原零依赖服务完全相同。切换时只需停掉旧进程、用 Next.js 接管同一端口即可，无需改动反向代理。

## 3. 部署前检查

登录服务器后执行：

```bash
node -v
nginx -v
pm2 -v
sudo ss -lntp | grep -E ':(80|443|8787)\b' || true
```

要求：

- 已安装 Node.js、Nginx、PM2；
- `80/443` 可以已由 Nginx 占用；
- `8787` 要么空闲，要么正被旧的 `echo-site` 进程占用（切换时会被新服务替换）。

查看已有 Nginx 虚拟主机，避免覆盖其他子域名：

```bash
sudo nginx -T 2>&1 | grep -nE 'configuration file|^[[:space:]]*(listen|server_name|root|proxy_pass|ssl_certificate)'
```

## 4. DNS

在阿里云 DNS 控制台为主域名添加记录：

| 字段 | 值 |
| --- | --- |
| 主机记录 | `echo` |
| 记录类型 | `A` |
| 记录值 | ECS 公网 IPv4 |
| TTL | 默认值即可 |

等待解析生效后，在服务器确认：

```bash
getent ahostsv4 echo.echocanoe.com | awk 'NR==1{print $1}'
```

输出必须与 ECS 公网 IPv4 一致。必须先完成此步骤，Certbot 才能通过域名校验签发证书。

## 5. 上传站点文件

在本机构建并上传源码（排除数据目录、依赖与构建产物，由服务器重新安装与构建）：

```bash
cd /Users/wangyue/Desktop/work/echo-site
rsync -avz --exclude '.DS_Store' --exclude 'server/data/' \
  --exclude 'node_modules/' --exclude '.next/' --exclude '.git/' \
  ./ root@echo.echocanoe.com:/srv/www/echo-site/
```

必须排除 `server/data/`：线上该目录保存实际留言和后台管理口令。日后发布页面时覆盖它会丢失线上数据或改变后台口令。

上传后在服务器安装依赖并构建：

```bash
cd /srv/www/echo-site
npm ci --omit=dev=false
npm run build
```

> 若服务器网络较慢，`npm ci` 可能耗时数分钟。构建完成后会在 `.next/` 生成产物。

上传后可检查：

```bash
ssh root@echo.echocanoe.com 'find /srv/www/echo-site -maxdepth 2 -type f -not -path "*/node_modules/*" -not -path "*/.next/*" | sort'
```

## 6. 启动并托管 Next.js 服务

先停掉旧服务（若仍在运行），再用 PM2 启动 Next.js：

```bash
cd /srv/www/echo-site
pm2 delete echo-site 2>/dev/null || true
pm2 start npm --name echo-site -- run start --time
pm2 status echo-site
curl -i http://127.0.0.1:8787/api/messages/public
```

预期：PM2 中 `echo-site` 为 `online`，接口返回 `HTTP/1.1 200 OK` 和类似 `{"ok":true,"list":[]}` 的 JSON。

> `package.json` 的 `start` 脚本已绑定 `-p 8787`，所以 Next.js 会监听与原服务相同的端口，Nginx 反代无需改动。

首次启动（或环境变量 `ADMIN_TOKEN` 未设置时）会生成 `server/data/admin-token.txt`。只能在服务器上自行查看：

```bash
cat /srv/www/echo-site/server/data/admin-token.txt
```

不要把该口令写进文档、仓库或聊天记录。

启用开机自动恢复：

```bash
pm2 save
pm2 startup systemd -u root --hp /root
pm2 save
systemctl is-enabled pm2-root
```

最后一条预期返回 `enabled`。

## 7. Nginx HTTP 反向代理

创建 `/etc/nginx/conf.d/echo.echocanoe.com.conf`：

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name echo.echocanoe.com;

    location / {
        proxy_pass http://127.0.0.1:8787;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

`X-Forwarded-For` 不可省略。留言 API 依赖它识别真实访客 IP 来做限流；缺少它时，所有请求会被识别为 Nginx 本机。

检查并加载配置：

```bash
sudo nginx -t
sudo nginx -s reload
```

`nginx -t` 只检查语法；`nginx -s reload` 才会让 Nginx 读取新配置。

用本机强制域名解析验证命中正确虚拟主机：

```bash
curl -i --resolve echo.echocanoe.com:80:127.0.0.1 \
  http://echo.echocanoe.com/api/messages/public
```

预期响应包含 `Server: nginx` 且状态为 `200`。

## 8. HTTPS 证书

HTTP 路由验证成功后，执行：

```bash
sudo certbot --nginx -d echo.echocanoe.com
```

按提示填写用于证书续期通知的邮箱、接受条款，并选择将 HTTP 重定向到 HTTPS（`Redirect`）。成功后 Certbot 会修改该域名的 Nginx 配置并部署证书。

可定期手动验证续期链路（不会真正替换证书）：

```bash
sudo certbot renew --dry-run
```

## 9. 发布验收

执行：

```bash
curl -sSI http://echo.echocanoe.com
curl -sSI https://echo.echocanoe.com
curl -sS https://echo.echocanoe.com/api/messages/public
pm2 status echo-site
systemctl is-enabled pm2-root
```

验收标准：

- HTTP 返回 `301` 或 `308`，并跳转 HTTPS；
- HTTPS 首页返回 `200`；
- 留言 API 返回 `{"ok":true,"list":[]}` 或已有公开留言；
- `echo-site` 状态为 `online`；
- `pm2-root` 状态为 `enabled`。

最后还需要浏览器行为验收：

1. 打开 `https://echo.echocanoe.com` 并提交一条测试留言；
2. 打开 `https://echo.echocanoe.com/admin`（注意：后台地址已从 `/admin.html` 改为 `/admin`），使用服务器上的管理口令登录；
3. 将测试留言上墙，可附回复；
4. 刷新首页，确认留言和回复出现；
5. 打开任一文章页（如 `/articles/writing-notes`），确认正文与前后篇导航正常。

只有以上浏览器流程通过，才代表“页面、API、反向代理、HTTPS、管理员审核”完整可用。

## 10. 日常更新与备份

### 更新页面或服务代码

在本机重复第 5 节的 `rsync` 命令（仍然排除 `server/data/`、`node_modules/`、`.next/`），再在服务器执行：

```bash
cd /srv/www/echo-site
npm ci
npm run build
pm2 restart echo-site
pm2 status echo-site
```

> 只改文章正文时，也可直接编辑 `content/articles/*.mdx` 后重新 `npm run build`。文章通过 MDX 文件管理，新增文章只需添加 `.mdx` 并在 `lib/data.ts` 登记列表项。

若改动了 Nginx 配置，始终先运行 `sudo nginx -t`，成功后才执行 `sudo nginx -s reload`。

### 备份留言数据

留言数据是：

```text
/srv/www/echo-site/server/data/messages.json
```

至少定期将它复制到服务器外的可靠位置。不要只依赖同一台 ECS 磁盘。

## 11. 常见问题

| 现象 | 优先检查 |
| --- | --- |
| 域名打不开 | DNS A 记录、阿里云安全组的 80/443、Nginx 是否运行 |
| 502 Bad Gateway | `pm2 status echo-site`、`curl http://127.0.0.1:8787/api/messages/public`、Nginx 的 `proxy_pass` |
| 页面能打开但无法留言 | 浏览器请求 `/api/messages`、PM2 日志、`X-Forwarded-For` 是否保留 |
| 后台 404 | 访问地址应为 `/admin` 而非旧的 `/admin.html` |
| 改了代码但页面没变 | 是否重新执行了 `npm run build` 并 `pm2 restart echo-site` |
| HTTPS 证书签发失败 | DNS 是否已指向当前 ECS、80 是否可从公网访问、域名是否拼写正确 |
| 服务器重启后站点失效 | `systemctl is-enabled pm2-root`、`pm2 save` 是否执行、Nginx 是否已开机启动 |

查看应用日志：

```bash
pm2 logs echo-site
```
