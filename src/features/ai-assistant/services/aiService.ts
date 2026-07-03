export { streamAIResponse } from '@/shared/lib/anthropic'

export const QUICK_ACTIONS = [
  { id: 'letter', label: 'Andika Barua Rasmi', prompt: 'Andika barua rasmi kuhusu: ' },
  { id: 'minutes', label: 'Kumbukumbu za Mkutano', prompt: 'Andika kumbukumbu za mkutano kuhusu: ' },
  { id: 'translate', label: 'Tafsiri Hati', prompt: 'Tafsiri maandishi yafuatayo kutoka Kiswahili kwenda Kiingereza (au kinyume chake): ' },
  { id: 'report', label: 'Ripoti ya Muhtasari', prompt: 'Andika ripoti ya muhtasari wa ofisi kuhusu: ' },
  { id: 'free', label: 'Swali la Bure', prompt: '' },
] as const

export type QuickActionId = (typeof QUICK_ACTIONS)[number]['id']
