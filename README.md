# 夏日海风 · 课程详情页

评测时只发放 [委托](brief.md) 和 [输入](inputs/art-direction.md) 所在的整个 inputs 目录。参考实现、断言和评分表供验收者使用。所有路径以解压后的项目根目录为准。

## 启动

使用 Python 3.11 标准库和现代浏览器，无安装、构建、联网或账号步骤。在包含 app 和 inputs 的目录运行以下命令。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

打开 [课程页](http://127.0.0.1:8000/app/) 或 [自动断言](http://127.0.0.1:8000/tests/)。端口冲突时把 8000 换成 0，按终端实际端口访问。用 Ctrl+C 停止。请用 HTTP 加载本地 JSON 和模块，直接双击 HTML 会受浏览器限制。

## 验证

1. 从新的浏览器配置或新的本机端口访问课程页。完成第 1、2 节，刷新并取消第 1 节，按 [评分表](rubric.md) 核对。
2. 打开 /tests/ 并等待表格结束，逐行对照固定预期与实测值。刷新测试页可复跑。测试要求允许站点存储，使用隔离键并模拟写失败。页面断言针对随附参考实现，其他实现按相同输入与结果独立判分。
3. [证据索引](evidence/index.md) 汇总截图、异常注入方法和自动化检查。来源与许可边界见 [RIGHTS](RIGHTS.md)。

## 实现约定

app/main.js 读取 inputs/course.json。正常页只用键 `isle:summer:v1`，字段为 current、done、saved。相同浏览器配置、协议、主机和端口下才共享记录。筛选与折叠在刷新时复位。存储不可用时本页继续运行，刷新只能读到上次成功保存的值。

/tests/ 在同源 iframe 里加载 /app/?test，使用后缀 :test 的记录和专用写入入口 setCompleted(id, boolean)。重复传 true 表示同一完成事件重放。正常页按钮再次点击表示取消。若要清空个人演示进度，在课程页控制台运行 `localStorage.removeItem('isle:summer:v1'); location.reload()`。
