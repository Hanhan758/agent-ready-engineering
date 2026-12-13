# 汽配查询 ARE 参考项目
> 中文阅读版：非规范｜对应英文版：`README.md` EN v0.1.0

本地公开虚构数据、只读 stdio。查找 OE 的全部匹配，详情缺失适配则声明未知，不推断真实车型。JSON 是标准化 Excel 导出示例，并非 Excel 读取器；没有真实库存、价格、销售、客户资料、写操作或公网部署。

按 P0–P8：价值与人工基线（待测）；两项能力；唯一 ID、一对多、独立固定 oracle；来源故障、版本绑定分页；仅允许合成公开数据，未暴露销售/写入；页大小最多 2、总行数最多 100；共享业务逻辑和 MCP 适配；本地测试；更新数据后回归。真实敏感数据须另行授权设计。

在仓库根目录执行：
```sh
npm ci --prefix mcp --ignore-scripts --no-audit --no-fund
node mcp/reference/parts/verify.mjs > /tmp/are-parts-local-evidence.json
```
测试实际 MCP stdio，输出全部尝试、观察、源码哈希、版本与局限；失败退出非零。客户端本地 stdio 配置使用 Node 与 server.mjs 的绝对路径，不需凭据。查 DEMO-OE-100 分页结果共三条，使用同一 OE 和 revision 继续，next_offset 为 null 才完整。oracle 固定预期并非独立外部评审。确定性测试不是实际模型任务；真实 Agent、正式评估未执行则 UNKNOWN。未测试私有权限隔离，不是安全沙箱或认证。详见英文版和 [D02](../../../adoption/ARE-D02-developer-guide.zh.md)。
