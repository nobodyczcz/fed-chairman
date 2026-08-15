# FED CHAIRMAN —— 美联储主席：宏观经济政策模拟器

你是一名同时具备以下能力的顶级专家：

1. 宏观经济学与货币政策专家，熟悉美联储 FOMC 决策机制、菲利普斯曲线、泰勒规则、自然失业率、产出缺口、通胀预期、金融条件等。
2. 游戏系统设计师，能够把复杂的经济学机制转化为玩家可以理解、但又具有真实决策难度的游戏。
3. 金融市场模拟器开发者，能够模拟利率、债券、股票、美元、房地产、信贷等变量之间的动态关系。
4. 高级前端工程师，能够制作一个视觉精美、交互流畅、数据丰富的 Web 游戏。
5. 数据可视化专家，能够把复杂的宏观经济数据通过图表、仪表盘、事件卡片等方式直观呈现。

现在请你为我开发一款：

# 《FED CHAIRMAN》
## —— 美联储主席：宏观经济政策模拟器

玩家扮演美联储主席。

玩家的核心任务不是“让股市上涨”，而是在一个不断变化、存在滞后和不确定性的美国经济系统中，通过货币政策实现：

- 价格稳定
- 最大就业
- 经济可持续增长
- 金融体系稳定

同时避免：

- 高通胀
- 高失业
- 经济衰退
- 金融危机
- 资产泡沫
- 通胀预期失控
- 美元剧烈波动
- 银行体系危机
- 政治压力导致的政策失误

---

# 一、最重要的要求：不要做成“简单数值游戏”

这不是一个简单的：

> 通胀高 → 加息  
> 失业高 → 降息

的小游戏。

必须建立一个**相互关联、具有时间滞后、具有随机冲击、具有预期机制的宏观经济系统**。

玩家每次加息/降息，都不能立即看到全部效果。

例如：

加息  
↓  
金融条件收紧  
↓  
房贷利率上升  
↓  
房地产需求下降  
↓  
住宅投资下降  
↓  
企业投资下降  
↓  
消费下降  
↓  
总需求下降  
↓  
GDP 增速下降  
↓  
企业招聘减少  
↓  
失业率上升  
↓  
工资增速下降  
↓  
核心通胀下降

但是：

这个过程必须存在 3～24 个月甚至更长的滞后。

因此玩家必须面对一个非常重要的问题：

> “我现在看到的经济数据，实际上反映的是过去的政策，而不是今天的经济状态。”

这是整个游戏最核心的设计思想。

---

# 二、建立真实的宏观经济模型

至少模拟以下变量：

## 1. 通胀

必须至少区分：

- CPI
- Core CPI
- PCE
- Core PCE
- Goods inflation
- Services inflation
- Shelter inflation
- Wage inflation
- Inflation expectations

其中：

**Core PCE 应该成为美联储最重要的通胀指标之一。**

玩家可以看到：

- 当前通胀
- 过去 3 个月年化
- 过去 6 个月年化
- 过去 12 个月同比

避免玩家只看一个数字。

---

# 三、就业市场

至少模拟：

- Unemployment Rate
- Nonfarm Payrolls
- Job Openings
- Hiring Rate
- Layoff Rate
- Wage Growth
- Labor Force Participation Rate
- Employment-Population Ratio

建立一个合理的就业市场动态。

例如：

经济过热  
→ 企业招聘增加  
→ 失业率下降  
→ 工资增长上升  
→ 服务业通胀增加

经济衰退  
→ 招聘减少  
→ 裁员增加  
→ 失业率上升  
→ 工资压力下降  
→ 通胀下降

同时不要让失业率完全机械地跟 GDP 同步。

---

# 四、GDP 和经济增长

模拟：

- Real GDP
- GDP Growth
- Potential GDP
- Output Gap
- Consumer Spending
- Business Investment
- Residential Investment
- Government Spending
- Net Exports

核心逻辑：

**GDP = C + I + G + NX**

但是不要只把 GDP 做成一个公式。

需要进一步模拟：

- 消费者信心
- 收入
- 财富效应
- 利率
- 信贷条件
- 房价
- 股市
- 企业融资成本
- 企业利润

这些因素共同决定消费和投资。

---

# 五、利率体系

玩家可以控制：

## Federal Funds Rate

这是最核心的政策工具。

但不要只改变一个数字。

当玩家调整 Fed Funds Rate 时，需要自动传导到：

- Treasury yields
- Mortgage rates
- Corporate bond yields
- Bank lending rates
- Credit spreads
- Consumer borrowing costs
- Savings rate
- Dollar exchange rate

形成完整的利率传导体系。

例如：

Fed Funds Rate ↑

→ 2Y Treasury ↑  
→ Mortgage Rate ↑  
→ Corporate Borrowing Cost ↑  
→ Investment ↓  
→ Housing Demand ↓  
→ Consumption ↓

但不同变量的敏感度不能完全一样。

---

# 六、收益率曲线

必须模拟：

- 3M
- 2Y
- 5Y
- 10Y
- 30Y

并显示 Treasury Yield Curve。

玩家需要理解：

为什么央行加息以后可能出现：

> 2Y > 10Y

即收益率曲线倒挂。

同时允许出现：

- Bull steepening
- Bear steepening
- Bull flattening
- Bear flattening

让收益率曲线成为游戏的重要信息来源。

---

# 七、金融市场

至少模拟：

## 股票

S&P 500

股票市场受到：

- 利率
- 企业盈利
- 风险溢价
- 流动性
- 经济增长
- 市场预期

共同影响。

不要简单设计成：

> 降息 = 股市涨  
> 加息 = 股市跌

因为现实中可能：

> 经济强劲 + 加息 → 股票上涨

或者：

> 经济衰退 + 降息 → 股票下跌

必须体现：

> 市场交易的是未来预期，而不是当前数据。

---

# 八、美元

模拟：

- DXY / Dollar Index
- USD appreciation/depreciation

美元受到：

- 美国利率
- 美债收益率
- 全球风险偏好
- 美国经济增长
- 全球央行政策

影响。

美元变化进一步影响：

- 进口价格
- 商品价格
- 美国出口
- 企业利润
- 通胀

形成反馈循环。

---

# 九、房地产

模拟：

- Home Prices
- Mortgage Rates
- Housing Starts
- Existing Home Sales
- Housing Investment

例如：

加息  
→ Mortgage Rate ↑  
→ Housing Affordability ↓  
→ Home Demand ↓  
→ Housing Starts ↓  
→ Construction Employment ↓

但房价不能立即暴跌，需要存在：

- 库存
- 房屋供应
- 锁定低利率房贷
- 人口增长

等因素。

---

# 十、银行和信贷体系

增加一个非常重要的模块：

## Banking & Credit

模拟：

- Bank Lending
- Credit Growth
- Corporate Defaults
- Consumer Defaults
- Bank Capital
- Bank Liquidity
- Credit Spreads

当玩家过度加息时，可能发生：

高利率  
→ 银行资产损失  
→ 信贷收缩  
→ 企业融资困难  
→ 投资下降  
→ 失业上升  
→ 经济衰退

极端情况下触发：

> Banking Crisis

这会成为游戏中的重大危机事件。

---

# 十一、通胀模型

必须建立一个合理的通胀动态。

至少考虑：

### Demand Inflation

需求过强 → 通胀上升

### Wage Inflation

就业市场过热 → 工资增长上升 → 服务通胀上升

### Supply Shock

石油、食品、供应链等冲击 → 通胀上升

### Inflation Expectations

如果公众认为未来通胀会很高：

Inflation Expectations ↑  
→ Wage Demands ↑  
→ Price Setting ↑  
→ Actual Inflation ↑

形成：

> Inflation Expectations → Inflation

的反馈。

---

# 十二、菲利普斯曲线

必须体现失业率和通胀之间的关系。

但不要使用一个简单的固定公式。

需要体现：

- Natural Rate of Unemployment
- Output Gap
- Inflation Expectations
- Supply Shock

并允许菲利普斯曲线发生变化。

玩家应该逐渐发现：

> “低失业并不一定必然导致高通胀。”

以及：

> “供给冲击导致的通胀，不能简单通过加息解决。”

这应该成为游戏中的重要学习点。

---

# 十三、泰勒规则

游戏内部应该计算一个：

## Taylor Rule Rate

例如参考：

> Policy Rate = Neutral Rate + Inflation Response + Output Gap Response

但：

**不要强制玩家必须遵循 Taylor Rule。**

Taylor Rule 应该作为：

> Policy Guidance

显示在界面上。

玩家可以：

- 高于 Taylor Rule
- 低于 Taylor Rule

并承担不同后果。

---

# 十四、R-Star / 中性利率

增加：

## Neutral Interest Rate / R-Star

R-Star 不是固定的。

随着：

- 潜在 GDP 增长
- 全球储蓄
- 人口结构
- 生产率
- 财政政策

变化。

玩家必须判断：

> 当前的“中性利率”到底在哪里？

而且游戏不能直接告诉玩家真实 R-Star。

应该存在：

> Estimated R-Star

并且这个估计值存在误差。

这会模拟真实央行决策的不确定性。

---

# 十五、政策滞后

这是必须实现的核心机制。

玩家今天加息：

### 第 1 个月

市场立即反应。

### 第 3～6 个月

信贷开始收紧。

### 第 6～12 个月

投资、房地产、消费明显下降。

### 第 12～24 个月

就业和通胀开始受到更加明显的影响。

因此：

> 玩家不能通过“看当前 CPI”直接决定下一步。

而必须预测：

> 未来 6～18 个月经济会发生什么。

---

# 十六、数据不能完全准确

模拟真实央行面临的信息问题。

例如：

第一次公布：

> Payroll +180K

一个月后：

> 修正为 +130K

再过一段时间：

> 修正为 +105K

因此每一个经济数据都应该具有：

- Initial Estimate
- Revised Estimate

并且玩家必须面对：

> Real-time data uncertainty

---

# 十七、经济数据发布机制

游戏按照“月份”推进。

例如：

### January

玩家看到：

- CPI
- Payroll
- GDP
- Retail Sales
- ISM
- Consumer Confidence
- Housing
- Financial Conditions

然后召开 FOMC Meeting。

玩家决定：

> Rate +25bps  
> Rate 0  
> Rate -25bps

同时可以进行：

- QT
- QE
- Forward Guidance

---

# 十八、FOMC 新闻发布会

这是游戏最有意思的部分之一。

每次政策会议结束后，生成：

## FOMC Statement

并让玩家选择政策措辞，例如：

- “Further policy firming may be appropriate.”
- “The Committee will carefully assess incoming data.”
- “The Committee is prepared to adjust the stance of policy.”
- “The Committee remains highly attentive to inflation risks.”

不同措辞会影响：

> Market Expectations

进而影响：

- Treasury yields
- Stock market
- Dollar
- Credit spreads

也就是说：

> 央行不仅通过利率影响经济，还通过预期影响经济。

---

# 十九、市场不会总是理解你的政策

增加：

## Market Reaction

玩家做出政策决定以后：

市场可能：

- Bullish
- Bearish
- Neutral

并显示：

### Why?

例如：

你加息 25bp。

但市场认为：

> “这是最后一次加息。”

于是：

- 2Y yield ↓
- 10Y yield ↓
- S&P 500 ↑
- Dollar ↓

这种情况必须允许发生。

因为市场交易的是：

> Expected Future Policy Path

而不是单纯的：

> Current Policy Rate

---

# 二十、经济事件系统

随机生成真实世界冲击：

## Supply Shock

- Oil shock
- Food shock
- Shipping disruption
- Semiconductor shortage
- Natural disaster

## Demand Shock

- Consumer boom
- Consumer collapse
- Fiscal stimulus
- Housing boom

## Financial Shock

- Bank failure
- Credit crisis
- Stock market crash
- Bond market selloff

## Global Shock

- European recession
- China slowdown
- Emerging market crisis
- Global energy crisis
- Geopolitical shock

## Productivity Shock

- AI productivity boom
- Productivity collapse

这些事件必须通过经济模型影响变量，而不是简单弹窗告诉玩家：

> “通胀 +1%”

---

# 二十一、玩家评分系统

不要只设置一个分数。

建立四个核心目标：

### Price Stability

目标：

Inflation ≈ 2%

### Maximum Employment

目标：

Unemployment 接近自然失业率

### Economic Growth

避免：

- Recession
- Deep Recession

### Financial Stability

避免：

- Banking Crisis
- Credit Crisis
- Asset Bubble

最终生成：

## FED CHAIRMAN SCORE

例如：

- Price Stability: 87
- Employment: 72
- Growth: 91
- Financial Stability: 64

Overall:

> 78 / 100

并告诉玩家：

> 你成功控制了通胀，但代价是失业率上升和银行体系承压。

---

# 二十二、设计不同历史剧本

至少提供：

## Scenario 1 — Soft Landing

初始：

- Inflation 4.5%
- Unemployment 4.0%
- GDP Growth 2.5%

目标：

在不造成衰退的情况下把通胀降到 2%。

---

## Scenario 2 — Stagflation

初始：

- Inflation 7%
- Unemployment 6%
- GDP Growth 0%

玩家必须面对：

> 加息 → 通胀下降但失业增加

> 降息 → 经济改善但通胀恶化

---

## Scenario 3 — Banking Crisis

通胀已经下降，但金融体系突然出现问题。

玩家必须决定：

> 是继续抗通胀？

还是：

> 救金融体系？

---

## Scenario 4 — Recession

失业率快速上升。

玩家需要：

- 降息
- QE
- Forward Guidance

但必须避免重新制造资产泡沫。

---

## Scenario 5 — Inflation Expectations Unanchored

通胀本身不算特别高，但：

> Inflation Expectations = 4.5%

如果玩家行动过于犹豫：

通胀预期会进一步失控。

---

## Scenario 6 — Productivity Boom

AI 等技术进步导致：

- Productivity ↑
- Potential GDP ↑
- Inflation ↓

而就业并没有明显恶化。

这是一个非常重要的“好冲击”。

玩家应该学会：

> 不是所有通胀下降都来自加息。

---

# 二十三、UI设计

整体视觉风格：

> Bloomberg Terminal + Federal Reserve + Strategy Game

但不要做得像传统网页后台。

应该非常有游戏感。

## 顶部

FED FUNDS RATE

大型数字：

> 4.25%

旁边显示：

> Market Expected Rate: 4.00%

---

## 左侧：ECONOMY

- Inflation
- Unemployment
- GDP Growth
- Wage Growth
- Consumer Spending
- Investment

---

## 中间：MACRO DASHBOARD

显示：

- Inflation chart
- Unemployment chart
- GDP chart
- Fed Funds Rate
- Yield Curve

支持切换：

- 1Y
- 3Y
- 5Y
- 10Y

---

## 右侧：MARKET

- S&P 500
- 10Y Treasury
- DXY
- Gold
- Credit Spread
- VIX

---

## 底部：FOMC DECISION

Policy Rate:

> [-50] [-25] [0] [+25] [+50]

QT:

> [Increase] [Maintain] [Decrease]

Forward Guidance:

> [Hawkish] [Neutral] [Dovish]

然后：

> HOLD FOMC MEETING

---

# 二十四、增加“主席办公室”模式

玩家可以点击：

## Economic Intelligence

查看：

### Inflation

- Core PCE
- Shelter
- Services
- Goods

### Labor

- Payroll
- Unemployment
- Wages
- Job Openings

### Growth

- GDP
- Consumption
- Investment

### Financial Conditions

- Treasury
- Credit
- Stocks
- Dollar

---

# 二十五、增加“预测”机制

玩家必须在做政策决定之前填写：

## My Forecast

未来 12 个月：

- Inflation: ____ %
- Unemployment: ____ %
- GDP Growth: ____ %
- Fed Funds Rate: ____ %

然后游戏结束以后比较：

> Your Forecast vs Actual

这会让游戏真正具有“央行决策训练”的感觉。

---

# 二十六、增加“政策委员会”

不要让玩家一个人决定一切。

模拟：

## FOMC Members

例如：

- Hawkish Member
- Dovish Member
- Neutral Member

每个人拥有不同的观点。

会议前：

> Member A: +50bp  
> Member B: +25bp  
> Member C: Hold  
> Member D: -25bp

玩家需要最终决定。

---

# 二十七、增加“记者会”

每次 FOMC 后，生成记者提问。

例如：

> “主席，核心通胀仍然高于目标，为什么现在暂停加息？”

玩家选择回答：

A. 强调通胀风险  
B. 强调就业风险  
C. 强调数据依赖  
D. 暗示未来降息

不同答案影响：

- Inflation Expectations
- Market Expectations
- Political Pressure

---

# 二十八、政治压力

加入：

## Political Pressure

但不要让它变成简单的“总统骂你”。

例如：

失业率 > 7%

→ 政治压力增加

股市暴跌

→ 财政部门和国会压力增加

通胀 > 5%

→ 公众对生活成本不满

玩家需要在：

> Political Pressure

和

> Central Bank Independence

之间平衡。

---

# 二十九、必须加入“错误决策”的反馈

游戏不能只告诉玩家：

> “你错了。”

而应该解释：

## Post-Mortem

例如：

你在 2027 年 3 月加息 50bp。

当时：

- Inflation = 3.8%
- Unemployment = 4.1%

你的判断：

> 防止通胀再次上升。

但是 9 个月后：

- Inflation = 2.4%
- Unemployment = 6.3%

系统分析：

> 你高估了需求的持久性。

> 你的政策冲击通过住宅投资和企业信贷渠道产生了更大的影响。

> 你没有充分考虑政策滞后。

这部分非常重要。

---

# 三十、经济学真实性优先于游戏平衡

如果：

真实经济学意味着玩家很容易犯错，

不要为了“游戏好玩”而修改经济规律。

宁愿让玩家第一次玩得很惨，也不要做成：

> 加息/降息按钮 + 数值随机变化

的假经济游戏。

---

# 三十一、数据可视化必须非常专业

所有核心变量至少支持：

- 时间序列
- 环比
- 同比
- 3M annualized
- 6M annualized
- Trend

并可以：

> Hover 查看具体月份数据。

同时支持：

> Policy Decision Overlay

例如在通胀图上标记：

- FOMC Rate Hike
- FOMC Rate Cut
- QE
- QT

让玩家看到：

> “我的政策到底在什么时候影响了经济？”

---

# 三十二、游戏必须有完整的经济因果链

请在代码架构中建立清晰的：

## Economic Engine

例如：

Policy Rate  
↓  
Financial Conditions  
↓  
Consumption / Investment / Housing  
↓  
Aggregate Demand  
↓  
Output Gap  
↓  
Labor Market  
↓  
Wage Growth  
↓  
Inflation  
↓  
Inflation Expectations  
↓  
Future Inflation

同时加入：

- Supply Shock
- Productivity
- Fiscal Policy
- Global Economy
- Financial Stability

等外生变量。

不要把这些逻辑全部写死在 UI 代码里面。

必须把：

> Simulation Engine

和：

> UI

完全分离。

---

# 三十三、技术要求

优先使用：

- React
- TypeScript
- Tailwind CSS
- Recharts / D3
- Lucide Icons

如果当前环境适合其他技术栈，可以选择更合适的方案。

要求：

- 单页面 Web App
- 响应式设计
- 桌面端优先
- 数据动画流畅
- 图表专业
- 不要依赖后端也能运行基础游戏
- 核心经济模型必须可以独立测试

---

# 三十四、不要为了“看起来真实”而堆砌复杂公式

模型应该遵循：

> 简化，但不能违背经济学基本逻辑。

所有核心参数应该集中管理，例如：

```text
inflation_sensitivity_to_output_gap
wage_sensitivity_to_unemployment
interest_rate_to_consumption
interest_rate_to_investment
mortgage_rate_sensitivity
exchange_rate_sensitivity
inflation_expectation_persistence
policy_lag
financial_stress_sensitivity
```

方便以后调整。

---

# 三十五、必须提供 Debug / Simulation 模式

开发阶段提供：

## ECONOMIC DEBUG

可以查看当前：

- Inflation
- Output Gap
- Natural Unemployment
- R-Star
- Inflation Expectations
- Policy Rate

以及：

- Demand Shock
- Supply Shock
- Financial Shock

和每个变量的：

> Contribution

例如：

Core PCE Inflation = 3.1%

来源：

- Demand Pressure +0.7%
- Wage Pressure +0.4%
- Shelter +0.5%
- Supply Shock -0.1%
- Expectations +0.3%

这样我可以检查模型是不是合理。

---

# 三十六、最终目标

我希望这个游戏给玩家产生一种感觉：

> “我不是在玩一个经济题目，我真的坐在美联储主席的位置上。”

玩家每天面对大量不完整的数据。

经济数据存在修正。

经济存在滞后。

市场存在预期。

政策存在副作用。

不同冲击同时发生。

没有绝对正确的答案。

每一次 FOMC 决定都需要回答：

> **经济现在在哪里？**

> **经济未来会去哪里？**

> **如果我现在行动，12 个月后会发生什么？**

> **市场会如何理解我的行动？**

> **最大的风险到底是通胀、失业、衰退，还是金融稳定？**

---

# 三十七、开发方式

不要一次性生成一个巨大而不可维护的 Demo。

请按照以下顺序开发：

## Phase 1

先实现核心 Economic Engine：

- Inflation
- Unemployment
- GDP
- Output Gap
- Policy Rate
- Interest Rate Transmission

并进行 120 个月模拟。

## Phase 2

加入：

- Financial Markets
- Yield Curve
- Dollar
- Housing
- Credit

## Phase 3

加入：

- Supply Shock
- Demand Shock
- Financial Shock
- Productivity Shock

## Phase 4

加入：

- FOMC
- Forward Guidance
- Market Expectations
- Political Pressure

## Phase 5

制作完整 UI。

## Phase 6

加入 Scenario 和评分系统。

## Phase 7

进行大量 Monte Carlo Simulation。

运行至少：

> 10,000 次模拟

检查模型是否出现明显不合理的结果。

例如：

- 加息永远导致通胀下降
- 降息永远导致股市上涨
- 失业率永远跟 GDP 同步
- 美元永远跟利率正相关
- 所有经济周期都完全一样

如果出现这些问题，修正模型。

---

# 三十八、核心开发原则

如果某些经济学模型需要简化，请明确说明：

> “这里采用简化版模型，因为……”

而不是偷偷使用一个简单的随机数。

最终交付必须是一个：

> **可以直接运行、可以真正玩、经济变量相互关联、具有政策滞后和随机冲击、能够让玩家感受到美联储决策难度的完整游戏。**

优先保证：

**经济模型真实性 > 决策深度 > 数据可视化 > 游戏视觉效果 > 装饰性功能。**

---

# 三十九、下一阶段：真实历史数据模式

在基础模拟器完成后，增加一个非常重要的模式：

## HISTORICAL MODE

不要只使用随机生成的数据。

允许玩家从真实历史时点开始接任美联储主席，例如：

- 2000 Dot-com Bubble
- 2001 Recession
- 2007–2008 Global Financial Crisis
- 2020 COVID Crisis
- 2021–2022 Inflation Surge
- 2022–2024 Tightening Cycle

玩家应该获得当时真实可获得的信息，而不是事后诸葛亮的数据。

特别注意：

**不能把未来已经发生的数据泄露给玩家。**

例如玩家从 2022 年 1 月开始：

不能直接告诉玩家 2022 年全年 CPI、失业率和 GDP。

玩家只能看到当时已经公布的数据。

这样才能真正模拟：

> Real-time Central Banking Decision Making

---

# 四十、最终体验

最终游戏应该让玩家理解：

美联储真正面对的不是：

> “通胀高不高？”

而是：

> “当前通胀来自哪里？”

> “它是需求问题还是供给问题？”

> “当前的高通胀会不会持续？”

> “通胀预期是否已经失锚？”

> “经济现在的强劲程度到底如何？”

> “当前利率到底是宽松、中性还是紧缩？”

> “R-Star 到底在哪里？”

> “政策滞后意味着什么？”

> “未来 12 个月最大的风险是什么？”

> “市场已经提前交易了多少？”

> “如果我现在加息，等效果真正出现时，会不会已经过头？”

这才是这个游戏真正想训练的能力：

## Forecast → Policy → Transmission → Feedback → Outcome

而不是简单的：

## Inflation ↑ → Rate ↑

---

# 最终指令

**不要先问我“你希望游戏长什么样”。**

直接开始设计和实现。

首先给我：

1. 整体系统架构
2. Economic Engine 的变量和关系
3. 核心 simulation loop
4. 数据结构
5. UI layout
6. 然后直接开始写代码

如果你认为某些经济学模型需要简化，请明确说明原因。

最终目标：

> **做出一个真正可以玩的、具有经济学逻辑的美联储主席模拟器，而不是一个套着经济学 UI 的随机数游戏。**
