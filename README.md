# Cube Lab

这是一个以原生 HTML、CSS、JavaScript 为主的三阶魔方网页。

## 你需要学习和修改的文件

```text
cube/
├── index.html      网页内容
├── style.css       网页样式
└── main.js         按钮、上传和 HTTP 交互
```

这三个文件就是传统的 HTML、CSS、JavaScript 三件套。

## 我负责的文件

```text
cube/
└── cube/
    └── cube.js     Three.js 3D 魔方
```

复杂的 3D、转层动画、魔方状态、自动打乱、标准算法还原和照片颜色识别都会封装在 `cube/` 目录中。你不需要为了编写页面交互而理解其中的数学和 3D 实现。

当功能增加到一个文件不便维护时，才会把 `cube.js` 拆成少量、职责明确的文件，不提前创建空目录。

## 当前进度

- 已完成 3D 三阶魔方模型。
- 已完成自由拖动观察，并按要求禁用缩放。
- 已完成 U、D、L、R、F、B 六个外层的状态转动和 90° 动画。
- 可以从贴纸上拖动来选择并转动外层。
- 可以用 Q、W、E、A、S、D 键测试，依次对应 U、D、L、R、F、B；按住 Shift 表示反方向。
- 自动打乱、自动还原和照片上传还未接入真实功能。
- 下一步实现自动打乱，并由你继续学习图片选择和预览。

## 最终功能目标

- 鼠标或触屏改变观察角度。
- 手势选择并转动魔方的一层。
- 手动或自动打乱魔方。
- 根据当前状态运行标准求解算法，不逆放打乱历史。
- 上传六个面的照片并识别魔方状态。
- 自动播放还原步骤。

## 其他保留文件

```text
package.json          只记录 Three.js 和 Vite
package-lock.json     npm 自动记录准确依赖版本
vite.config.js        最小本地构建配置
worker/index.js       在线站点转发入口
scripts/              发布前复制必要文件
.openai/hosting.json  在线站点编号
.gitignore            告诉 Git 忽略自动生成文件
public/favicon.svg    浏览器标签页图标
```

这些文件用于安装、运行或发布，不属于页面学习内容，通常不需要修改。

## 运行项目

安装依赖后执行：

```bash
npm run dev
```

浏览器打开终端显示的本地地址。

生产构建：

```bash
npm run build
```
