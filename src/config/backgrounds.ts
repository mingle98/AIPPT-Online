/**
 * 内置幻灯片背景预设。
 * 使用纯 CSS 渐变，无需任何外部图片服务；也可以在界面里填任意图片 URL。
 */
export interface BackgroundPreset {
  id: string
  title: string
  /** 合法的 background-image 值（http(s) 图片地址或 CSS 渐变） */
  value: string
}

export const backgroundPresets: BackgroundPreset[] = [
  { id: 'none', title: '无（跟随主题）', value: '' },
  { id: 'aurora', title: '极光蓝紫', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { id: 'sunset', title: '日落暖橙', value: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)' },
  { id: 'ocean', title: '深海青蓝', value: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)' },
  { id: 'mint', title: '清新薄荷', value: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' },
  { id: 'ink', title: '深色墨黑', value: 'linear-gradient(135deg, #232526, #414345)' },
  { id: 'paper', title: '纸张米白', value: 'linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)' },
  { id: 'flare', title: '光晕渐变', value: 'radial-gradient(circle at 30% 20%, #4facfe 0%, #00f2fe 45%, #1e3c72 100%)' },
]
