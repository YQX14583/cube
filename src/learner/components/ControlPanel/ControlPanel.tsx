"use client";

export function ControlPanel() {
  return (
    <section className="control-panel" aria-labelledby="control-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">PLAYGROUND</p>
          <h2 id="control-title">控制台</h2>
        </div>
        <span className="status-pill">
          <span />
          已复原
        </span>
      </div>

      <div className="control-actions" aria-label="魔方操作">
        <button className="primary-action" type="button" disabled>
          自动打乱
        </button>
        <button className="secondary-action" type="button" disabled>
          自动还原
        </button>
      </div>

      <div className="learning-note">
        <span className="note-index">01</span>
        <div>
          <strong>你的第一个练习区</strong>
          <p>
            按钮暂时禁用。下一步由你为它们接入 Props、点击事件和 Mock
            状态。
          </p>
        </div>
      </div>

      <div className="move-preview">
        <div className="move-preview-heading">
          <span>最近步骤</span>
          <span>0 步</span>
        </div>
        <div className="empty-moves">动作会显示在这里</div>
      </div>
    </section>
  );
}
