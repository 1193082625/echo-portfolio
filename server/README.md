# Echo 留言服务 — 部署说明

一个零依赖的 Node.js 单文件服务，负责接收留言、保存到你服务器上的一个 JSON 文件，
并托管整个站点（静态文件 + 留言 API 同一个进程）。

## 1. 上传

把整个 `echo-site` 目录上传到服务器，比如 `/var/www/echo-site`。

## 2. 启动

```bash
cd /var/www/echo-site
node server/server.js          # 默认监听 8787
```

首次启动会在控制台打印**管理口令**，并写入 `server/data/admin-token.txt`。
以后想查看口令：`cat server/data/admin-token.txt`

## 3. 常驻运行（pm2）

```bash
npm install -g pm2             # 已装过可跳过
pm2 start server/server.js --name echo-site
pm2 save && pm2 startup        # 开机自启
```

## 4. nginx 反向代理（示例）

站点域名 server 块里：

```nginx
location / {
    proxy_pass http://127.0.0.1:8787;
    proxy_set_header X-Forwarded-For $remote_addr;   # 限速靠它识别访客 IP
    proxy_set_header Host $host;
}
```

改完 `nginx -s reload`。这样浏览器访问 `https://你的域名/` 就是站点，
留言提交走同域的 `/api/messages`，前端代码不用做任何改动。

## 5. 日常使用

- 访客留言 → 存入 `server/data/messages.json`（待审状态，前台不可见）
- 你打开 `https://你的域名/admin.html`，输入口令登录
- 每条待审留言可以：**上墙**（可附带一段回信，会一起展示）/ 忽略 / 删除
- 已上墙的也可以补写回信或撤回

## 6. 备份

所有留言都在 `server/data/messages.json` 一个文件里，定期 `cp` 一份即可。

## 其他

- 换端口：`PORT=9000 node server/server.js`
- 自定义口令：`ADMIN_TOKEN=你的口令 pm2 restart echo-site --update-env`
- 防刷：同一 IP 10 分钟内最多 3 条；另有蜜罐字段挡机器人
