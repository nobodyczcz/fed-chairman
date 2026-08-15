import { Overlay } from './MeetingModal'

export default function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <Overlay>
      <div className="panel modal-in max-h-[85vh] w-[640px] overflow-y-auto p-5 text-[11px] leading-5">
        <div className="mb-3 text-[10px] tracking-[0.25em] text-term-amber">HOW TO PLAY · 游戏说明</div>

        <H>你的任务 / Your mandate</H>
        <P>
          你是美联储主席。每月召开一次 FOMC 会议，设定联邦基金利率（±25/50bp）、资产负债表（QE/QT）和声明措辞（前瞻指引）。
          目标：<b>物价稳定（核心 PCE ≈ 2%）、最大就业、可持续增长、金融稳定</b>。你无法同时完美实现所有目标。
        </P>

        <H>核心机制 1：政策滞后 / Policy lags</H>
        <P>
          你的政策通过一个 <b>24 个月的滞后核</b>（峰值约 10 个月）作用于需求。今天的数据反映的是你一两年前的政策。
          如果你等到 CPI 回落才停止加息，你几乎肯定加过头了。必须基于对未来 6–18 个月的预测行动。
        </P>

        <H>核心机制 2：数据不可靠 / Noisy, revised data</H>
        <P>
          所有数据延迟一个月发布。非农就业的首次公布带有较大误差，之后两个月才修正到位（左栏标 * 的数字）。GDP 按季度发布。
          不要对单月数据过度反应。
        </P>

        <H>核心机制 3：市场交易预期 / Markets trade expectations</H>
        <P>
          收益率、股市、美元反映的是市场对<b>未来政策路径</b>的定价，不是当前利率。加息 25bp 但被解读为"最后一次加息"时，
          收益率反而可能下跌、股市上涨——金融条件被动放松，抵消你的紧缩。声明措辞和记者会回答会直接移动预期。
        </P>

        <H>核心机制 4：通胀来源 / Where inflation comes from</H>
        <P>
          通胀 = 服务（工资驱动，最顽固）+ 住房（滞后房价约 14 个月）+ 商品（供应链和美元）+ 能源（波动大）。
          <b>供给冲击造成的通胀不能靠加息解决</b>——加息只能压需求。用 DEBUG 面板查看通胀分解，判断当前通胀的性质。
        </P>

        <H>核心机制 5：金融稳定 / Financial stability</H>
        <P>
          快速加息使银行债券资产产生久期亏损，银行压力指数（右栏）升高。压力超过 ~70 可能触发银行倒闭 → 信贷紧缩 → 衰退。
          危机时降息 + QE 可以止血，但可能让通胀死灰复燃。
        </P>

        <H>界面 / UI</H>
        <P>
          左栏 = 你桌上的经济数据（滞后、含修正）。中间 = 图表（▲红=加息 ▼绿=降息标记）。右栏 = 实时市场。
          底部 = FOMC 决策台（COMMITTEE 按钮查看委员们的意见）。INTEL = 深度数据。DEBUG = 模型真实状态（作弊视角，用于学习）。
        </P>

        <H>关键问题 / The questions that matter</H>
        <P>
          每次会议前问自己：经济现在在哪里（不是数据说它在哪里）？当前利率相对 r* 是紧还是松（r* 你永远不知道确切值）？
          管道里还有多少未生效的紧缩？市场已经替你定价了多少？最大的风险是通胀、失业还是金融体系？
        </P>

        <button className="btn active mt-3 w-full py-2 font-bold tracking-widest" onClick={onClose}>
          CLOSE
        </button>
      </div>
    </Overlay>
  )
}

function H({ children }: { children: React.ReactNode }) {
  return <div className="mb-1 mt-3 font-bold text-term-cyan">{children}</div>
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 text-term-text">{children}</p>
}
