export const terms: Record<string, string> = {
  moonDirectMultiplier: '月感电 3\n月结晶 1.6\n月绽放 1',
  baseBoost: '如角色天赋14%',
  extraBoost: '如兹白天赋「太阴降」效果',
  moonReactionMultiplier: '月感电 1.8\n月结晶 0.96',
  base: '角色模板 × 技能倍率',
  baseBonus: '描述中带有「造成的伤害提高 x%」的效果',
  dmgBonus: '描述中带有「我方造成的伤害提升 x%」的效果',
  vulnBonus: '描述中带有「目标受到的伤害提升 x%」的效果',
  dmgReduction: '描述中带有「目标受到的伤害降低 x%」的效果',
  aggravate: '见「激化反应」章节',
  amplify: '见「增幅反应」章节',
  resistanceDefense: '见「抗性与防御」章节',
  amplifyBase: '水 → 火 蒸发 2.0\n火 → 水 蒸发 1.5\n火 → 冰 融化 2.0\n冰 → 火 融化 1.5',
  extraBonus: '如梦见月瑞希1命、菈乌玛元素爆发等\n不受益于精通增伤、反应增伤',
  reactionMultiplier:
    '燃烧 0.25\n扩散 0.6\n超导 1.5\n感电 2\n超载 2.75\n碎冰 3\n绽放 2\n烈绽放 3\n超绽放 3',
}

export const finalDamageLatex = String.raw`\begin{aligned}
\text{最终伤害} ={}& (\htmlData{term=base}{\text{基础值}} + \htmlData{term=aggravate}{\text{激化值}} + \htmlData{term=baseBonus}{\text{基础值加成}}) \\
&\times (1 + \htmlData{term=dmgBonus}{\text{增伤}}\% + \htmlData{term=vulnBonus}{\text{易伤}}\% - \htmlData{term=dmgReduction}{\text{减伤}}\%) \\
&\times \htmlData{term=resistanceDefense}{\text{抗性系数}} \times \htmlData{term=resistanceDefense}{\text{防御系数}} \times \text{暴击区} \times \htmlData{term=amplify}{\text{蒸发融化系数}}
\end{aligned}`

export const resistanceLatex = String.raw`\text{抗性系数} = \begin{cases}
1 - \frac{\text{抗性}}{2} & \text{抗性} \leq 0 \\
1 - \text{抗性} & 0 \leq \text{抗性} \leq 75\% \\
\frac{1}{4 \times \text{抗性} + 1} & 75\% \leq \text{抗性}
\end{cases}`

export const defenseAttackLatex = String.raw`\text{防御系数} = \frac{\text{角色等级} + 100}{(\text{角色等级} + 100) + (\text{敌方等级} + 100) \times (1 - \text{减防}) \times (1 - \text{无视防御})}`

export const defenseDefendLatex = String.raw`\text{防御系数} = \frac{5 \times \text{敌方等级} + 500}{5 \times \text{敌方等级} + 500 + \text{角色防御}}`

export const amplifyLatex = String.raw`\text{蒸发融化系数} = \htmlData{term=amplifyBase}{\text{基础系数}} \times \left(1 + \frac{2.78 \times \text{元素精通}}{\text{元素精通} + 1400} + \text{反应增伤}\%\right)`

export const transformBaseLatex = String.raw`\text{剧变基础} = 1446.85 \times \htmlData{term=reactionMultiplier}{\text{反应倍率}} \times \left(1 + \frac{16 \times \text{元素精通}}{\text{元素精通} + 2000} + \text{反应增伤}\%\right)`

export const transformFinalLatex = String.raw`\text{最终伤害} = (\text{剧变基础} + \htmlData{term=extraBonus}{\text{额外提升}}) \times \htmlData{term=resistanceDefense}{\text{抗性系数}}`

export const crystallizeLatex = String.raw`\text{结晶盾量} = 1851.06 \times \left(1 + \frac{4.44 \times \text{元素精通}}{\text{元素精通} + 1400}\right)`

export const aggravateDurationLatex = String.raw`\text{原激化元素持续时间} = (6 + 5 \times \text{元素量})\ \text{秒}`

export const aggravateValueLatex = String.raw`\text{超激化值} = 1446.85 \times 1.15 \times \left(1 + \frac{5 \times \text{元素精通}}{\text{元素精通} + 1200} + \text{超激化提高}\%\right)`

export const spreadValueLatex = String.raw`\text{蔓激化值} = 1446.85 \times 1.25 \times \left(1 + \frac{5 \times \text{元素精通}}{\text{元素精通} + 1200} + \text{蔓激化提高}\%\right)`

export const moonDirectBaseLatex = String.raw`\text{直伤基础} = \htmlData{term=moonDirectMultiplier}{\text{直伤基础倍率}} \times \text{基础值} \times (1 + \htmlData{term=baseBoost}{\text{基础提升}}\%) \times \left(1 + \frac{6 \times \text{元素精通}}{\text{元素精通} + 2000} + \text{反应增伤}\%\right)`

export const moonDirectFinalLatex = String.raw`\text{最终直伤} = (\text{直伤基础} + \htmlData{term=extraBoost}{\text{额外提升}}) \\
 \times \htmlData{term=resistanceDefense}{\text{抗性系数}} \times \text{暴击区} \times \text{擢升}`

export const moonReactionLatex = String.raw`\text{反应伤害} = 1446.85 \times \htmlData{term=moonReactionMultiplier}{\text{反应基础倍率}} \times (1 + \htmlData{term=baseBoost}{\text{基础提升}}\%) \times \left(1 + \frac{6 \times \text{元素精通}}{\text{元素精通} + 2000} + \text{反应增伤}\%\right) \times \htmlData{term=resistanceDefense}{\text{抗性系数}} \times \text{暴击区} \times \text{擢升}`

export const moonReactionFinalLatex = String.raw`\text{最终伤害} = \text{伤害最高角色} + \frac{1}{2}\text{第二高角色} + \frac{1}{12}\text{第三高角色} + \frac{1}{12}\text{第四高角色}`
