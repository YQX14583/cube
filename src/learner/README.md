# Learner 区域

这里是你的独立学习区域。复杂的 3D、魔方数学、求解算法和图片识别实现都不会放进这里。

## 第一个任务：让控制按钮使用 Props

当前组件：

```text
components/ControlPanel/ControlPanel.tsx
```

建议按以下小步骤练习：

1. 为组件增加 `onScramble` 和 `onSolve` 两个 Props。
2. 删除两个按钮的 `disabled` 属性。
3. 把 Props 分别连接到按钮的 `onClick`。
4. 在 `app/page.tsx` 外再增加一个客户端整合组件，调用 Mock API。
5. 请求期间禁用按钮，并把文字改成“打乱中…”或“计算中…”。

可以使用已经提供的模拟实现：

```ts
import { mockCubeApi } from "@/src/mocks";

const result = await mockCubeApi.scramble();

if (result.ok) {
  console.log(result.moves);
}
```

Mock 与以后真实引擎的接口相同，所以真实功能完成后无需重写控制面板。

## 约束

- 只从 `@/src/contracts` 导入类型。
- 只从 `@/src/mocks` 导入模拟服务。
- 不从 `cube-engine` 内部导入实现。
- 不需要修改 `CubeViewport.tsx`。
- 遇到接口不清楚时先提出问题，不需要猜内部数据结构。
