# 实测与复验索引

[逐项日志](report.json) 中 browserAssertions 每行依次为操作、固定预期、实际、判定。checks 内列出视口、异常与浏览器检查，布局的空数组表示没有检出越界或碰撞。测试页通过状态也计入外层检查，两个计数不可相加当作独立用例数。

Python 3.11.18 标准库在随机回环端口服务。无头 Edge 159.0.4402.78，桌面 1440×960，触控模拟 390×844，另测宽度 320、375、768、901、1024。截图为整页，超出首屏部分需滚动。移动端为浏览器模拟。页面断言 36/36，自动化检查 36/36。控制台报错与警告、未捕获异常、HTTP 400 以上响应及出站请求均未检出。

|编号|操作与核对位置|
|---|---|
|D1、D2|按 [启动说明](../README.md) 打开 /app/ 和 /tests/，检查日志末项、[输入](../inputs/course.json) 与 [来源清单](../RIGHTS.md)|
|V1、V2、C1|新记录对照 [桌面](desktop.png) 与 [手机](mobile.png)。首屏页头点目录，检查跳转和列表标签。日志查 initial layout 和 jump|
|C2、C3|依次选择 [构图](desktop.png)、[积云](resume1440.png)、[车头](train.png)、[落日](sunset.png)。比对标题、画面、练习与色值。点击图右上角放大，Esc 或关闭按钮退出|
|P1、P2|标记 1、2 完成。在 /tests/ 查“再次写入”与“存储唯一 ID”，刷新普通页比对 [桌面恢复](resume1440.png) 和 [手机恢复](resume390.png)。回第 1 节取消，见 [12.5%](locked.png)|
|L1、P3|接上步点第 5 节查看 [行内提示](locked.png)。第 5–8 节逐个检查拒绝写入，重新选 3 检查提示消失，再标齐四节看 50%。详见 L1、P3|
|F1|从空筛选开始，在 25% 状态折叠、收展、切换三种筛选，取消 1 后核对剩余 ID。详见 F1、P2 与 filter|
|S1、S2|查 S1 对三组坏数据的实际值。S2 写入异常与独立的 denied、quota 读写异常检查对应 [禁止读取](storage.png)|

## 手动重放

建议另开临时端口，用 /app/?test 和控制台验证，不与 /tests/ 同时操作。以下示例只针对独立测试键。每组单独执行。

完成 1 和 2 后重放，再尝试越权。完成数量应保持为 2。

```js
setCompleted(2, true)
setCompleted(5, true)
JSON.parse(localStorage.getItem('isle:summer:v1:test')).done
```

注入异常，再刷新。将第二个参数分别换成字符串 `'{bad'` 和 `'{"current":4,"done":"1,2,3"}'` 可覆盖其余输入。

```js
localStorage.setItem('isle:summer:v1:test','{"current":7,"done":[2,2,6,77,"1",null]}')
location.reload()
```

写失败复验可在空记录页面控制台运行以下语句，再标记和切课。刷新会恢复原型。

```js
Storage.prototype.setItem = () => { throw new DOMException('quota','QuotaExceededError') }
```

读失败复验可在浏览器对该临时站点禁止存储后重新加载，完成后恢复设置。自动化在文档启动前覆盖 window.localStorage 的 getter 抛出 SecurityError，另开上下文让 setItem 抛出 QuotaExceededError。两种场景均从空记录开始。
