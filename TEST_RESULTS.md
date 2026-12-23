# v0.2 测试记录 / Test & Verification Results

日期：2026-12-23。验收环境为 Windows、Node.js v20.13.1 和 Chrome 159.0.8154.108。浏览器交互通过仅绑定 `127.0.0.1` 的本地静态服务器验证。

## 结果摘要

| 验证层 | 命令 / 场景 | 实际结果 |
| --- | --- | --- |
| 单文件构建 | `node build.js` | **PASS**（生成 `index.html`，退出码 0） |
| 核心计算内核测试（原 22 项 + v0.2 新增 11 项，含 UDL 采样溢出回归） | `node --test tests/core.test.js` | **33/33 通过，0 失败** |
| UI 模拟 DOM 测试（原 14 场景 + v0.2 截面传递、5 梁工况和双语） | `node --test tests/ui.test.js` | **4/4 通过，0 失败** |
| Node 自动化测试总计 | `node --test tests/core.test.js tests/ui.test.js` | **37/37 通过，0 失败**（本批实测；`test-output.txt` 为此前 36 项日志） |
| 真实浏览器基础交互验收页 | `tests/browser.html` | **14/14 通过，0 失败**，控制台 0 报错 |
| 真实浏览器桌面端（`1280×800`） | `index.html`（4 模块、5 梁工况、3 截面、参数传递、真实剪贴板、键盘和语言切换） | **通过**。英文模式主内容区无中文残留，语言选择刷新后保留，控制台 0 报错 |
| 真实浏览器窄屏模拟（`375×812`） | `index.html`（中英文截面性质和简支梁任意点 Q/M 图） | **通过**。实测视口宽度为 `375px`，无横向溢出，控制台 0 报错 |
| 单文件离线运行 | 在 Chrome 禁用网络并打开 `file://…/index.html` | **通过**。轴向内置算例正常显示 |

> 窄屏测试基于桌面 Chrome 视口模拟。图内标注在窄屏较小，关键数值也显示在图下说明与结果卡片中。实体手机尚未实测。

## 独立手算对照表（原 v0.1 算例 + v0.2 新增典型算例）

数值单元测试采用相对误差容限 `1e-10`（绝对下限 `1e-12`）；界面展示约 6 位有效数字，内部计算不按显示值舍入。

| 模块 / 工况及输入 | 独立手算参考值 | 程序实际值（适当舍入） | 判定 |
| --- | --- | --- | --- |
| 轴向 $F=20000\text{ N}, A=200\text{ mm}^2, L=1000\text{ mm}, E=200\text{ GPa}$ | $\sigma=100\text{ MPa}; \varepsilon=0.0005; \Delta L=0.5\text{ mm}; 500\text{ }\mu\varepsilon$ | `100; 0.0005; 0.5; 500` | 通过 |
| 实心圆轴 $T=500\text{ N}\cdot\text{m}, D=40\text{ mm}, d=0, L=1000\text{ mm}, G=80\text{ GPa}$ | $J=80000\pi; W_p=4000\pi; \tau_{\max}=125/\pi; \varphi=0.078125/\pi\text{ rad}$ | `251327; 12566.4; 39.7887; 0.024868` | 通过 |
| 空心圆轴同上且 $d=20\text{ mm}$ | $J=75000\pi; W_p=3750\pi; \tau_{\max}=400/(3\pi); \varphi=1/(12\pi)\text{ rad}$ | `235619; 11781; 42.4413; 0.0265258` | 通过 |
| 矩形截面 $b=60\text{ mm}, h=100\text{ mm}$ | $A=6000; I_x=5\times 10^6; I_y=1.8\times 10^6; W_x=10^5; W_y=60000; J/W_p=\text{null}$ | `6000; 5000000; 1800000; 100000; 60000; 不适用` | 通过 |
| 实心圆截面 $D=40\text{ mm}$ | $A=400\pi; I_x=I_y=40000\pi; W_x=2000\pi; J=80000\pi; W_p=4000\pi$ | `1256.64; 125664; 6283.19; 251327; 12566.4` | 通过 |
| 空心圆截面 $D=40\text{ mm}, d=20\text{ mm}$ | $A=300\pi; I_x=37500\pi; W_x=1875\pi; J=75000\pi; W_p=3750\pi$ | `942.478; 117810; 5890.49; 235619; 11781` | 通过 |
| 简支梁跨中 $P=10000\text{ N}, L=2000\text{ mm}, E=200\text{ GPa}, I=8\times 10^6, W=160000$ | $R_A=R_B=5000\text{ N}; M=5000\text{ N}\cdot\text{m}; v=25/24\text{ mm}; \lvert\sigma\rvert=31.25\text{ MPa}$ | `5000; 5000; 5000; 1.04167; 31.25` | 通过 |
| 简支梁任意点 $P=12000\text{ N}, L=3000\text{ mm}, a=1000\text{ mm}, E=200\text{ GPa}, I=8\times 10^6, W=160000$ | $R_A=8000\text{ N}; R_B=4000\text{ N}; M(a)=8\times 10^6\text{ N}\cdot\text{mm}; \lvert\sigma\rvert=50\text{ MPa}; v(a)=10/3\text{ mm}; v(L/2)=3.59375\text{ mm}; x_v\approx 1367.01\text{ mm}, v_{\max}\approx 3.62887\text{ mm}$ | `8000; 4000; 8000 N·m; 50; 3.33333; 3.59375; 3.62887` | 通过 |
| 简支梁满跨均布 $q=5\text{ N/mm}, L=2000\text{ mm}, E=200\text{ GPa}, I=8\times 10^6$ | $R_A=R_B=5000\text{ N}; M_{\max}=2.5\times 10^6\text{ N}\cdot\text{mm}; v_{\text{mid}}=125/192\approx 0.6510417\text{ mm}$ | `5000; 2500 N·m; 0.651042` | 通过 |
| 悬臂梁端部集中 $P=10000\text{ N}, L=2000\text{ mm}, E=200\text{ GPa}, I=8\times 10^6, W=160000$ | $R_A=10000\text{ N}; M(0)=-2\times 10^7\text{ N}\cdot\text{mm}; v(L)=50/3\approx 16.6666667\text{ mm}; \lvert\sigma\rvert=125\text{ MPa}$ | `10000; -20000 N·m; 16.6667; 125` | 通过 |
| 悬臂梁满跨均布 $q=5\text{ N/mm}, L=2000\text{ mm}, E=200\text{ GPa}, I=8\times 10^6, W=160000$ | $R_A=10000\text{ N}; M(0)=-10^7\text{ N}\cdot\text{mm}; v(L)=6.25\text{ mm}; \lvert\sigma\rvert=62.5\text{ MPa}$ | `10000; -10000 N·m; 6.25; 62.5` | 通过 |

## 关键边界、图形跳变与双语核验覆盖

- **非圆截面扭转保护**：矩形截面 `J === null`、`Wp === null`、`transfer.torsion === null`，界面「传至圆轴扭转」按钮保持禁用。
- **退化与镜像对称性**：`ss_point` 在 $a = L/2$ 时严格退化为 `ss_center` 与原 `Mechanics.beam`；$a=1000$ 与 $a=2000$（$L=3000$）互为镜像，$R_A \leftrightarrow R_B$ 且 $x_{v1} + x_{v2} = L$。
- **剪力跳变不伪装斜线**：`ss_point` 与 `ss_center` 均输出两段独立 `shearSegments` 并在 $x=a$ 处记录显式 `shearJumps`；Canvas 绘制测试断言存在严格竖直跳变线段（`x1 === x2` 且 `|y2 - y1| > 10`）。
- **零载荷、正负载荷与非法输入**：全部 5 种梁工况覆盖零载荷全零、反号载荷精确变号、$a \le 0$ / $a \ge L$ / 空心圆 $d \le 0$ 或 $d \ge D$ 拒绝、防 `NaN`/`Infinity` 溢出与下溢。
- **均布载荷超大跨长采样溢出回归**：`ss_udl` 与 `cant_udl` 在 `L = 1e308, q = 0` 时改用 `L * (i / steps)` 采样，断言 41 个弯矩采样点坐标全部有限、端点精确为 `0` 与 `1e308` 且弯矩恒为 `0`。
- **完整中英文切换**：验证 `zh-CN` / `en-US` 自动语言检测、`localStorage` 持久化与异常降级、切换保留用户输入与数值一致，以及英文模式下 DOM、报错信息、Canvas 图注与复制计算书 **0 中文残留**（修复了真实浏览器巡检发现的 `<nav>` 与 `#sub-modes` 英文 `aria-label` 细节并重新构建通过全套测试）。
